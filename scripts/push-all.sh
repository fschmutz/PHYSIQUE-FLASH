#!/usr/bin/env bash
# push-all.sh: push every repository of a meta that is ahead, after ONE typed
# confirmation.
#
# A meta is a repository that holds other repositories under it and lists them
# at its root (repos.toml or push-all-repos.txt: scripts/lib/push-all-repos.sh
# says the format). This script pushes the meta and those repositories, and
# nothing else: a named PATH outside the meta, or a listed DIR that resolves
# outside it, is refused. Another project's repositories go with that project's
# own meta, never this one.
#
# Usage:   scripts/push-all.sh                 the meta and every listed repository
#          scripts/push-all.sh PATH...         only these (each the meta or one of
#                                              its repositories, any path inside it)
#          scripts/push-all.sh --dry-run       preflight and the table, push nothing
#                                              (a branch behind its remote is still
#                                              rebased locally)
#          scripts/push-all.sh --no-gate       skip each gate (the secrets scan
#                                              always runs)
#          scripts/push-all.sh --jobs N        repositories preflighted at once
#                                              (default 4; 1 = one at a time)
#          scripts/push-all.sh --help          this text
#
# For every local branch ahead of its upstream, the preflight
#   - refuses a repository mid-rebase or mid-merge, a branch with no upstream
#     or whose upstream is gone, and never force-pushes;
#   - rebases the checked-out branch onto a remote that moved (never a merge),
#     in a throwaway worktree; a non-checked-out branch that is behind is refused;
#   - runs gitleaks on exactly the outgoing commits; no gitleaks, no push;
#   - runs the repository's gate on the exact commit to push, in a throwaway
#     worktree: a meta-local push_all_gate, else scripts/ci.sh, else
#     .pre-commit-config.yaml through pre-commit, else none (the table's GATE
#     column says which, so an ungated push is seen before the count is typed).
#     A gate that passed today on the same commit is not run again.
# Then it prints one table and asks once, on the terminal, for "push N", N
# being the number of branches shown. No terminal, no push: an agent cannot run
# this. Each push is `git push-confirm` of the exact commit preflight scanned:
# a branch that moved since is pushed only up to that commit, and the remote
# SHA is read back ("pushed" means it moved there). A remote that moved during
# the prompt goes through push-confirm's own rebase and is scanned again.
# One run at a time per machine (flock, waits up to PUSH_ALL_LOCK_WAIT seconds,
# default 1800).
#
# Exit: 0 only when every branch shown was pushed (or, with --dry-run, would
# be) and none was refused or held back by its gate; 1 when any branch was
# refused, failed to push, or the count was not typed, even if others were
# pushed; 2 on a usage error. A block that runs it stops on that 1.
#
# Meta-local hooks: a meta may keep its own steps in push-all.local.sh at its
# root, sourced before the house libraries, so it can define only these names
# (a house function it redefines is defined again over it):
#   push_all_gate DIR SHA WORKTREE   replaces the built-in gates; exit 0 = pass
#   push_all_gitleaks                prints the gitleaks binary to use (a pinned
#                                    one), else PUSH_ALL_GITLEAKS, else PATH
#   push_all_waits TEXT              called before the prompt (a handed block's
#   push_all_answered                waiting marker), and after the answer
#   push_all_after_push FILE         after the pushes: FILE holds one
#                                    "DIR<TAB>branch<TAB>landed SHA" per push
#   push_all_on_exit RC              last, from the EXIT trap: WORK still holds
#                                    the per-stage *.time files (timings)
# None of them can skip the terminal, the secrets scan, the scanned-SHA check,
# the SHA read-back or the outside-the-meta refusal: those are not hooks.
#
# Environment: PUSH_ALL_GITLEAKS (a binary), PUSH_ALL_GITLEAKS_VERSION (refuse
# any other version), PUSH_ALL_PRE_COMMIT_VERSION (run pre-commit through uvx
# when it is not on PATH), PUSH_ALL_LOCK_WAIT, XDG_STATE_HOME (logs and the
# gate cache, under push-all/).
#
# Needs:   bash 4.3+ (wait -n, associative arrays), git with a push-confirm
#          alias, gitleaks, realpath, sha1sum; flock when present.
#
# This file is generic on purpose: other repositories copy it byte for byte.
# Change it here, then copy it again; do not fork it in place.
set -uo pipefail

if ((BASH_VERSINFO[0] < 4 || (BASH_VERSINFO[0] == 4 && BASH_VERSINFO[1] < 3))); then
  echo "push-all: needs bash 4.3 or later (this is ${BASH_VERSION})" >&2
  exit 2
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
META="$(git -C "$HERE" rev-parse --show-toplevel 2>/dev/null)" || {
  echo "push-all: $HERE is not inside a git repository" >&2
  exit 2
}

# GATE, HOLD_REASON, LIST_FILE and the *_MS timings are read by the sourced
# libraries and the meta-local hooks.
# shellcheck disable=SC2034
DRY=0 GATE=1 JOBS=4 PATHS=()
while (($#)); do
  case "$1" in
    --dry-run) DRY=1 ;;
    --no-gate) GATE=0 ;;
    --jobs)
      JOBS="${2:-}"
      shift
      ;;
    --jobs=*) JOBS="${1#--jobs=}" ;;
    -h | --help)
      # shellcheck source=lib/usage.sh
      . "$HERE/lib/usage.sh"
      print_header "$0"
      exit 0
      ;;
    -*)
      echo "push-all: unknown option $1 (see --help)" >&2
      exit 2
      ;;
    *) PATHS+=("$1") ;;
  esac
  shift
done
[[ $JOBS =~ ^[1-9][0-9]*$ ]] || {
  echo "push-all: --jobs takes a positive integer" >&2
  exit 2
}

# The meta's own steps first, so the house definitions below always win.
if [[ -f "$META/push-all.local.sh" ]]; then
  # shellcheck source=/dev/null
  . "$META/push-all.local.sh"
fi
# shellcheck source=lib/push-all-repos.sh
. "$HERE/lib/push-all-repos.sh"
# shellcheck source=lib/push-all-preflight.sh
. "$HERE/lib/push-all-preflight.sh"

hook() { if declare -F "$1" >/dev/null; then "$@"; fi; }

LIST_FILE="$(pa_list_file "$META")" || {
  echo "push-all: $(short "$META") lists no repositories (repos.toml or push-all-repos.txt): it is not a meta. Push it with git push-confirm." >&2
  exit 1
}

# The meta, then its listed repositories, each strictly inside it.
DIRS=("$META")
declare -A HOLD_REASON=()
while IFS=$'\t' read -r rel held why; do
  [[ -n $rel ]] || continue
  if ! pa_inside "$META" "$META/$rel"; then
    echo "push-all: $(short "$LIST_FILE") lists $rel, which resolves outside $(short "$META"): refused" >&2
    exit 1
  fi
  d="$(realpath -m -- "$META/$rel")"
  if [[ $held == 1 ]]; then
    if [[ -z $why ]]; then
      echo "push-all: $(short "$LIST_FILE"): the hold on $rel has no reason; write why it is held" >&2
      exit 1
    fi
    HOLD_REASON[$d]="$why"
  fi
  DIRS+=("$d")
done < <(pa_list "$META")

if ((${#PATHS[@]})); then
  declare -A LISTED=()
  for d in "${DIRS[@]}"; do LISTED[$d]=1; done
  PICK=()
  for p in "${PATHS[@]}"; do
    top="$(pa_resolve_dir "$p")" || {
      echo "push-all: $p is not in a git repository" >&2
      exit 1
    }
    top="$(realpath -- "$top")"
    if [[ -z ${LISTED[$top]+x} ]]; then
      echo "push-all: $(short "$top") is not the meta nor one of its listed repositories: refused. Push it with its own meta's push-all, else git push-confirm." >&2
      exit 1
    fi
    PICK+=("$top")
  done
  DIRS=("${PICK[@]}")
fi
mapfile -t DIRS < <(printf '%s\n' "${DIRS[@]}" | awk '!seen[$0]++')

KEEP=() HELD_DIRS=() HELD=()
for d in "${DIRS[@]}"; do
  if [[ ! -e "$d/.git" ]]; then
    echo "  $(short "$d"): not cloned, skipped"
  elif [[ -n ${HOLD_REASON[$d]+x} ]]; then
    HELD_DIRS+=("$d")
  else
    KEEP+=("$d")
  fi
done
DIRS=("${KEEP[@]}")

if ((!DRY)) && ! git -C "$META" config --get alias.push-confirm >/dev/null; then
  echo "push-all: no git push-confirm alias on this machine; it is the only push verb this script uses. Nothing pushed." >&2
  exit 1
fi

# The secrets scan fails closed: no binary (or not the pinned version), no push.
GITLEAKS="$(hook push_all_gitleaks)"
[[ -n $GITLEAKS ]] || GITLEAKS="${PUSH_ALL_GITLEAKS:-$(command -v gitleaks || true)}"
if [[ -n $GITLEAKS && -n ${PUSH_ALL_GITLEAKS_VERSION:-} ]]; then
  "$GITLEAKS" version 2>/dev/null | grep -qF -- "${PUSH_ALL_GITLEAKS_VERSION#v}" || GITLEAKS=""
fi
[[ -n $GITLEAKS && -x $GITLEAKS ]] || GITLEAKS=""

LOG_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/push-all"
mkdir -p "$LOG_DIR"
LOG="$LOG_DIR/$(date +%Y-%m-%d_%H%M%S).log"
RUN="$(basename "$LOG" .log)"
WORK="$(mktemp -d)"
idx=() hidx=() PLAN=() REFUSED=() PREFLIGHT_MS="" PROMPT_MS="" PUSH_MS=""
trap 'rc=$?; hook push_all_on_exit "$rc"; rm -rf "$WORK"; exit "$rc"' EXIT
trap 'kill $(jobs -p) 2>/dev/null; exit 130' INT TERM
T0=$SECONDS

if ((!DRY)) && command -v flock >/dev/null; then
  LOCK="$LOG_DIR/push-all.lock"
  exec 9>>"$LOCK"
  if ! flock -n 9; then
    echo "push-all: another run holds the lock ($(cat "$LOCK.holder" 2>/dev/null || echo unknown)); waiting up to ${PUSH_ALL_LOCK_WAIT:-1800}s."
    flock -w "${PUSH_ALL_LOCK_WAIT:-1800}" 9 || {
      echo "push-all: still locked; nothing pushed." >&2
      exit 1
    }
  fi
  echo "pid $$ since $(date +%H:%M) in $(short "$PWD")" >"$LOCK.holder"
fi

echo "preflight of ${#DIRS[@]} repositories, $JOBS at a time (log: $(short "$LOG"))"
MPF="$(now_ms)"
for i in "${!DIRS[@]}"; do
  idx+=("$i")
  throttle preflight "$i" "${DIRS[$i]}"
done
for j in "${!HELD_DIRS[@]}"; do
  hidx+=("$j")
  throttle held_one "$j" "${HELD_DIRS[$j]}"
done
wait
for i in "${idx[@]}"; do
  cat "$WORK/$i.log" >>"$LOG"
  mapfile -t -O "${#PLAN[@]}" PLAN <"$WORK/$i.plan"
  mapfile -t -O "${#REFUSED[@]}" REFUSED <"$WORK/$i.refused"
done
for j in "${hidx[@]}"; do
  [[ -s "$WORK/h$j.held" ]] && HELD+=("$(cat "$WORK/h$j.held")")
done
# shellcheck disable=SC2034 # for push_all_on_exit
PREFLIGHT_MS=$(($(now_ms) - MPF))
echo "preflight done in $(dur $((SECONDS - T0)))"

echo
if ((${#PLAN[@]} == 0)); then
  echo "nothing to push."
else
  printf '%-48s %-12s %5s %-8s %-14s %s\n' REPOSITORY BRANCH AHEAD SHA GATE "LAST COMMIT"
  for p in "${PLAN[@]}"; do
    IFS=$'\t' read -r d b n sha _ g <<<"$p"
    printf '%-48s %-12s %5s %-8s %-14s %s\n' "$(short "$d")" "$b" "$n" "${sha:0:7}" "$g" \
      "$(git -C "$d" log -1 --format=%s "$sha" | cut -c1-50)"
  done
  ungated="$(printf '%s\n' "${PLAN[@]}" | awk -F'\t' '$6 !~ / ok$/' | wc -l)"
  ((ungated)) && echo "($ungated of ${#PLAN[@]} branch(es) above go out with no gate: see GATE)"
fi
if ((${#HELD[@]})); then
  echo
  echo "HELD (declared in $(short "$LIST_FILE"), not pushed):"
  printf '  %s\n' "${HELD[@]}"
fi
if ((${#REFUSED[@]})); then
  echo
  echo "REFUSED (not pushed):"
  printf '  %s\n' "${REFUSED[@]}"
fi
((${#PLAN[@]})) || exit $((${#REFUSED[@]} > 0))
if ((DRY)); then
  echo
  echo "dry run: nothing pushed. total $(dur $((SECONDS - T0)))"
  exit $((${#REFUSED[@]} > 0))
fi

N=${#PLAN[@]}
if ! { exec 3<>/dev/tty; } 2>/dev/null; then
  echo "push-all: REFUSED, no terminal to confirm on. A human runs this." >&2
  exit 1
fi
# The prompt rides stdout behind the table; only the answer is read from the
# terminal. An empty line (a newline left by a pasted block) is skipped; a
# mistyped answer is asked again, three tries; "no" aborts at once.
hook push_all_waits "push-all: type \"push $N\""
printf '\nType "push %s" to push these %s branch(es), "no" aborts: ' "$N" "$N"
MP="$(now_ms)"
answer="" tries=0
while ((tries < 3)); do
  read -r answer <&3 || break
  [[ -z $answer ]] && continue
  [[ $answer == "push $N" ]] && break
  case "$answer" in no | n | NO | N | abort) break ;; esac
  tries=$((tries + 1))
  ((tries < 3)) && printf 'Got "%s". Type "push %s", or "no" to abort (%s tries left): ' "$answer" "$N" "$((3 - tries))"
done
exec 3>&-
# shellcheck disable=SC2034 # for push_all_on_exit
PROMPT_MS=$(($(now_ms) - MP))
hook push_all_answered
if [[ $answer != "push $N" ]]; then
  echo "push-all: aborted, nothing pushed (got \"$answer\", expected \"push $N\")."
  exit 1
fi
echo "$(date -Is) confirmed: push $N" >>"$LOG"

# push_one K DIR BRANCH SHA UPSHA: one push, as a job.
# shellcheck disable=SC2329 # run through throttle
push_one() {
  local k="$1" d="$2" b="$3" sha="$4" upsha="$5" log="$WORK/push.$1.log" say="$WORK/push.$1.say"
  local t=$SECONDS remote rbranch rc now tip moved="" local_sha remote_sha want note="" m
  m="$(now_ms)"
  echo "== push $(short "$d") $b ${sha:0:7}" >"$log"
  remote="$(git -C "$d" config "branch.$b.remote" || echo origin)"
  rbranch="$(git -C "$d" config "branch.$b.merge" | sed 's#^refs/heads/##')"
  rbranch="${rbranch:-$b}"
  now="$(git -C "$d" rev-parse "refs/heads/$b")"
  tip="$(git -C "$d" ls-remote "$remote" "refs/heads/$rbranch" | cut -f1)"
  if [[ $now != "$sha" ]]; then
    # A commit landed on the branch while the prompt waited: it was never
    # scanned. The scanned commit still goes when it is an ancestor and the
    # remote did not move; the newer ones wait for the next run.
    if [[ $tip == "$upsha" ]] && git -C "$d" merge-base --is-ancestor "$sha" "$now"; then
      moved=" ($(git -C "$d" rev-list --count "$sha..$now") newer commit(s) stay local: run push-all again)"
    else
      printf '%-48s %-12s FAILED (moved since preflight: %s -> %s; run push-all again)\n' \
        "$(short "$d")" "$b" "${sha:0:7}" "${now:0:7}" >"$say"
      printf 'push\t%s\n' $(($(now_ms) - m)) >"$WORK/push.$k.time"
      cat "$say"
      return
    fi
  fi
  if [[ -n $moved || $tip == "$upsha" || $b != "$(git -C "$d" rev-parse --abbrev-ref HEAD)" ]]; then
    # The scanned object itself, never the branch name: a remote that moved
    # makes this a non-fast-forward, which the server refuses.
    (cd "$d" && GIT_PUSH_CONFIRM=yes git push-confirm --no-rebase "$remote" "$sha:refs/heads/$rbranch") >>"$log" 2>&1
  else
    # The remote moved during the prompt: push-confirm rebases onto it, so the
    # pushed commits are new objects, scanned again below.
    (cd "$d" && GIT_PUSH_CONFIRM=yes git push-confirm "$remote" "$b") >>"$log" 2>&1
  fi
  rc=$?
  local_sha="$(git -C "$d" rev-parse "refs/heads/$b")"
  remote_sha="$(git -C "$d" ls-remote "$remote" "refs/heads/$rbranch" | cut -f1)"
  want="$sha"
  if [[ -z $moved && $local_sha != "$sha" && -n $tip && $tip != "$upsha" ]]; then
    want="$local_sha"
    if secrets_clean "$d" "$tip..$local_sha"; then
      note=" (rebased onto ${tip:0:7}, scanned again: clean)"
    else
      rc=99
      note=" (rebased onto ${tip:0:7}: gitleaks FOUND a secret in what was pushed; rotate it)"
    fi
  fi
  if ((rc == 0)) && [[ $remote_sha == "$want" ]]; then
    printf '%-48s %-12s pushed %s%s%s  %s\n' "$(short "$d")" "$b" "${remote_sha:0:7}" "$note" "$moved" "$(dur $((SECONDS - t)))" >"$say"
  else
    printf '%-48s %-12s FAILED (rc=%s, remote %s, scanned %s%s; see log)\n' "$(short "$d")" "$b" "$rc" \
      "${remote_sha:0:7}" "${want:0:7}" "$note" >"$say"
  fi
  printf 'push\t%s\n' $(($(now_ms) - m)) >"$WORK/push.$k.time"
  cat "$say"
}

echo
echo "pushing ${#PLAN[@]} branch(es), 3 at a time"
JOBS=3
MPU="$(now_ms)"
for k in "${!PLAN[@]}"; do
  IFS=$'\t' read -r d b _ sha upsha _ <<<"${PLAN[$k]}"
  throttle push_one "$k" "$d" "$b" "$sha" "$upsha"
done
wait
# shellcheck disable=SC2034 # for push_all_on_exit
PUSH_MS=$(($(now_ms) - MPU))
FAILED=0
PUSHED="$LOG_DIR/$RUN.pushed"
: >"$PUSHED"
for k in "${!PLAN[@]}"; do
  cat "$WORK/push.$k.log" >>"$LOG"
  if grep -q ' FAILED ' "$WORK/push.$k.say"; then
    FAILED=1
  else
    IFS=$'\t' read -r d b _ <<<"${PLAN[$k]}"
    printf '%s\t%s\t%s\n' "$d" "$b" "$(git -C "$d" rev-parse "$b@{upstream}")" >>"$PUSHED"
  fi
done
echo
echo "pushes done, total $(dur $((SECONDS - T0))); log: $(short "$LOG")"
[[ -s $PUSHED ]] && hook push_all_after_push "$PUSHED"
if ((${#REFUSED[@]})); then
  echo "push-all: ${#REFUSED[@]} branch(es) REFUSED above were not pushed: exit 1." >&2
  FAILED=1
fi
exit "$FAILED"
