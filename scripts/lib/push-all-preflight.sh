# shellcheck shell=bash
#
# push-all-preflight.sh: what scripts/push-all.sh checks before it asks, one
# repository at a time: catch up with a moved remote, scan the outgoing commits
# for secrets, run the repository's gate on the exact commit that will be pushed.
#
# Sourced, never run (no shebang: CI only parses it). Reads the caller's WORK,
# LOG_DIR, GATE, GITLEAKS and HOLD_REASON, and the meta-local hooks (see
# scripts/push-all.sh, Meta-local hooks).
#
# preflight I DIR      one repository, as a job. Writes WORK/I.plan (one line per
#                      branch to push: DIR, branch, ahead, scanned SHA, upstream
#                      SHA, gate), WORK/I.refused, WORK/I.log, WORK/I.say and
#                      WORK/I.time ("stage<TAB>milliseconds" lines)
# held_one J DIR       one held repository, as a job: takes in its remote, never
#                      pushes; its line in WORK/hJ.held, its time in WORK/hJ.time
# catch_up DIR ONTO BRANCH [BASE]
#                      rebases BRANCH onto ONTO in a throwaway worktree, then
#                      moves it like a checkout; prints rebased, lock or
#                      "REFUSED: why" (nothing moved)
# throttle CMD...      CMD as a background job, never more than JOBS at once
#
# This file is generic on purpose: other repositories copy it byte for byte.

# Milliseconds since the epoch.
now_ms() {
  local t="${EPOCHREALTIME:-}"
  if [[ -n $t ]]; then
    t="${t//[.,]/}"
    printf '%s' $((10#$t / 1000))
  else
    printf '%s' $(($(date +%s) * 1000))
  fi
}
short() { printf '%s' "${1/#"$HOME"/\~}"; }
dur() { printf '%dm%02ds' $(($1 / 60)) $(($1 % 60)); }

throttle() {
  while (($(jobs -rp | wc -l) >= JOBS)); do wait -n 2>/dev/null || true; done
  "$@" &
}

# The rebase runs in a throwaway worktree, so the shared tree never sits
# mid-rebase while other sessions work in it. The branch then moves like a
# checkout (read-tree -m -u): their uncommitted changes are kept, and a change
# on a path the rebase touches refuses the move. A conflict in uv.lock alone
# takes the lock of the side rebased onto and re-locks it with uv; any other
# conflict refuses. With BASE, only the upstream commits after BASE are
# replayed on top of the branch (a held branch that already holds a replayed
# copy of the upstream up to BASE).
catch_up() {
  local d="$1" onto="$2" b="$3" base="${4:-}" wt files f relocked="" old new gd why="" rb
  old="$(git -C "$d" rev-parse "refs/heads/$b")"
  rb=("$onto")
  [[ -n $base ]] && rb=(--onto "$old" "$base" "$onto")
  wt="$WORK/wt.${d##*/}.$BASHPID"
  git -C "$d" worktree add -q --detach "$wt" "$old" >/dev/null 2>&1 || {
    echo "REFUSED: could not create a worktree to rebase in"
    return
  }
  gd="$(git -C "$wt" rev-parse --absolute-git-dir)"
  if ! git -C "$wt" -c core.hooksPath=/dev/null rebase -q "${rb[@]}" >/dev/null 2>&1; then
    while [[ -d "$gd/rebase-merge" ]]; do
      files="$(git -C "$wt" diff --name-only --diff-filter=U)"
      if [[ $files != uv.lock ]] || ! command -v uv >/dev/null; then
        why="rebase onto ${onto:0:7} conflicts in ${files//$'\n'/, }; nothing moved; rebase by hand"
        break
      fi
      git -C "$wt" checkout -q --ours -- uv.lock
      if ! (cd "$wt" && uv lock -q) >/dev/null 2>&1; then
        why="uv lock failed while rebasing onto ${onto:0:7}; nothing moved"
        break
      fi
      git -C "$wt" add uv.lock
      relocked=1
      if git -C "$wt" diff --cached --quiet; then f=--skip; else f=--continue; fi
      GIT_EDITOR=true git -C "$wt" -c core.hooksPath=/dev/null rebase "$f" >/dev/null 2>&1
    done
  fi
  if [[ -n $why ]]; then
    git -C "$wt" rebase --abort >/dev/null 2>&1
    git -C "$d" worktree remove "$wt"
    echo "REFUSED: $why"
    return
  fi
  new="$(git -C "$wt" rev-parse HEAD)"
  git -C "$d" worktree remove "$wt"
  if ! git -C "$d" update-ref -m "push-all: rebase onto ${onto:0:7}" "refs/heads/$b" "$new" "$old" 2>/dev/null; then
    echo "REFUSED: $b moved while it was being rebased; run push-all again"
    return
  fi
  if ! git -C "$d" read-tree -m -u "$old" "$new" 2>/dev/null; then
    git -C "$d" update-ref -m "push-all: rebase undone" "refs/heads/$b" "$old" "$new"
    echo "REFUSED: uncommitted changes on a path the rebase changes; commit them, or let their session finish"
    return
  fi
  if [[ -n $relocked ]]; then echo lock; else echo rebased; fi
}

# A held repository's remote still moves (a bot, another contributor), so its
# new commits come into the checked-out branch, with no gate and no push.
# refs/push-all/absorbed/<branch> names the last upstream commit taken in, so
# a branch holding a replayed copy of the upstream replays only what is newer.
absorb_held() {
  local d="$1" b up sha base n caught
  git -C "$d" fetch -q origin 2>/dev/null || {
    echo "fetch failed, remote not synced"
    return
  }
  b="$(git -C "$d" symbolic-ref -q --short HEAD)" || {
    echo "detached HEAD, remote not synced"
    return
  }
  up="$(git -C "$d" rev-parse -q --verify "$b@{upstream}")" || {
    echo "$b has no upstream"
    return
  }
  sha="$(git -C "$d" rev-parse "refs/heads/$b")"
  base="$(git -C "$d" rev-parse -q --verify "refs/push-all/absorbed/$b" || true)"
  if git -C "$d" merge-base --is-ancestor "$up" "$sha" || [[ $base == "$up" ]]; then
    echo "remote in sync"
    return
  fi
  if [[ -n $base ]] && git -C "$d" merge-base --is-ancestor "$base" "$up"; then
    n="$(git -C "$d" rev-list --count "$base..$up")"
    caught="$(catch_up "$d" "$up" "$b" "$base")"
  else
    n="$(git -C "$d" rev-list --count "$sha..$up")"
    caught="$(catch_up "$d" "$up" "$b")"
  fi
  if [[ $caught == REFUSED:* ]]; then
    echo "remote has $n new commit(s), NOT synced: ${caught#REFUSED: }"
    return
  fi
  git -C "$d" update-ref -m "push-all: absorbed ${up:0:7}" "refs/push-all/absorbed/$b" "$up"
  echo "synced $n remote commit(s)"
}

held_one() {
  local j="$1" d="$2" sync m
  m="$(now_ms)"
  sync="$(absorb_held "$d")"
  printf 'absorb\t%s\n' $(($(now_ms) - m)) >"$WORK/h$j.time"
  if [[ -n "$(git -C "$d" log --branches --not --remotes --format=%h -1 2>/dev/null)" ]]; then
    printf '%s\n' "$(short "$d"): ${HOLD_REASON[$d]} [$sync]" >"$WORK/h$j.held"
  else
    printf '%s\n' "$(short "$d"): STALE hold, nothing ahead: delete its hold in $(short "$LIST_FILE")" >"$WORK/h$j.held"
  fi
}

# gate_kind DIR: the gate this repository has. A meta-local push_all_gate
# replaces the built-in ones; scripts/ci.sh comes before the pre-commit hooks.
gate_kind() {
  if declare -F push_all_gate >/dev/null; then
    echo local
  elif [[ -x "$1/scripts/ci.sh" ]]; then
    echo ci
  elif [[ -f "$1/.pre-commit-config.yaml" ]]; then
    echo pre-commit
  else
    echo none
  fi
}

# gate_sha DIR SHA KIND: the gate on SHA, in a throwaway worktree of exactly
# that commit, so what other sessions have in progress neither fails it nor
# changes its result; or today's pass of the same gate on the same commit,
# reused. Appends to the calling preflight's $say, $log and $tm. Exit 0 = pass.
gate_sha() {
  local d="$1" sha="$2" kind="$3" key wt rc=0 m cmd=() run=()
  key="$(printf '%s %s %s\n' "$sha" "$kind" "$(date +%F)" | sha1sum | cut -c1-24)"
  if [[ -e "$LOG_DIR/gate-ok/$key" ]]; then
    printf 'gate\t0\ngate_mode\tcached\n' >>"$tm"
    printf '  gate cached (passed today on this commit)' >>"$say"
    return 0
  fi
  wt="$WORK/gate.${d##*/}.$BASHPID"
  if ! git -C "$d" worktree add -q --detach "$wt" "$sha" >>"$log" 2>&1; then
    printf '  gate FAILED (no worktree for %s)' "${sha:0:7}" >>"$say"
    return 1
  fi
  case "$kind" in
    local) cmd=(push_all_gate "$d" "$sha" "$wt") ;;
    ci) cmd=(scripts/ci.sh) ;;
    pre-commit)
      if command -v pre-commit >/dev/null; then
        cmd=(pre-commit run --all-files --show-diff-on-failure)
      elif [[ -n ${PUSH_ALL_PRE_COMMIT_VERSION:-} ]] && command -v uvx >/dev/null; then
        cmd=(uvx --from "pre-commit==$PUSH_ALL_PRE_COMMIT_VERSION" pre-commit run --all-files --show-diff-on-failure)
      else
        echo "no pre-commit on PATH (or uvx with PUSH_ALL_PRE_COMMIT_VERSION)" >>"$log"
        cmd=(false)
      fi
      ;;
  esac
  # The machine's gate slot, when it has one: a heavy gate waits its turn.
  run=("${cmd[@]}")
  if [[ $kind != local ]] && command -v gate-slot >/dev/null; then
    run=(gate-slot "push-all:${d##*/}" -- "${cmd[@]}")
  fi
  m="$(now_ms)"
  (cd "$wt" && GATE_SLOT_PRIORITY=1 "${run[@]}") >>"$log" 2>&1 || rc=$?
  printf 'gate\t%s\ngate_mode\t%s\n' $(($(now_ms) - m)) "$kind" >>"$tm"
  git -C "$d" worktree remove --force "$wt" >/dev/null 2>&1
  if ((rc == 0)); then
    mkdir -p "$LOG_DIR/gate-ok" && : >"$LOG_DIR/gate-ok/$key"
    printf '  gate %s ok %s' "$kind" "$(dur $((($(now_ms) - m) / 1000)))" >>"$say"
    return 0
  fi
  printf '  gate %s FAILED (rc %s)' "$kind" "$rc" >>"$say"
  return 1
}

# secrets_clean DIR RANGE: gitleaks on exactly RANGE's commits. No binary, no pass.
secrets_clean() {
  [[ -n $GITLEAKS ]] || return 1
  "$GITLEAKS" git --no-banner --redact --log-opts="$2" "$1" >>"$log" 2>&1
}

preflight() {
  local d="$2" plan="$WORK/$1.plan" refused="$WORK/$1.refused" log="$WORK/$1.log" say="$WORK/$1.say"
  local tm="$WORK/$1.time" name m gd current kind ahead behind up b sha upsha gate_col caught how
  : >"$plan"
  : >"$refused"
  : >"$log"
  : >"$say"
  : >"$tm"
  name="$(short "$d")"
  echo "== $name" >>"$log"
  m="$(now_ms)"
  if ! git -C "$d" fetch -q --all --prune 2>>"$log"; then
    echo "$name: fetch failed" >>"$refused"
    sed 's/^/  REFUSED /' "$refused"
    return
  fi
  printf 'fetch\t%s\n' $(($(now_ms) - m)) >>"$tm"
  gd="$(git -C "$d" rev-parse --absolute-git-dir)"
  if [[ -d "$gd/rebase-merge" || -d "$gd/rebase-apply" || -f "$gd/MERGE_HEAD" ]]; then
    echo "$name: rebase or merge in progress" >>"$refused"
    sed 's/^/  REFUSED /' "$refused"
    return
  fi
  current="$(git -C "$d" rev-parse --abbrev-ref HEAD)"
  kind="$(gate_kind "$d")"
  while IFS=$'\t' read -r b up; do
    [[ -n $up ]] || continue
    if ! git -C "$d" rev-parse --verify -q "$up" >/dev/null; then
      echo "$name $b: upstream $up is gone on the remote" >>"$refused"
      continue
    fi
    # Pin what is scanned: every check below reads $sha, never the moving branch.
    sha="$(git -C "$d" rev-parse "refs/heads/$b")"
    upsha="$(git -C "$d" rev-parse "$up")"
    ahead="$(git -C "$d" rev-list --count "$upsha..$sha")"
    ((ahead > 0)) || continue
    behind="$(git -C "$d" rev-list --count "$sha..$upsha")"
    if ((behind > 0)) && [[ $b != "$current" ]]; then
      echo "$name $b: behind $up by $behind and not checked out; rebase it first" >>"$refused"
      continue
    fi
    if ((behind > 0)); then
      m="$(now_ms)"
      caught="$(catch_up "$d" "$upsha" "$b")"
      printf 'rebase\t%s\n' $(($(now_ms) - m)) >>"$tm"
      if [[ $caught == REFUSED:* ]]; then
        echo "$name $b: ${caught#REFUSED: }" >>"$refused"
        continue
      fi
      sha="$(git -C "$d" rev-parse "refs/heads/$b")"
      ahead="$(git -C "$d" rev-list --count "$upsha..$sha")"
      how="rebased"
      [[ $caught == lock ]] && how="rebased (uv.lock re-locked)"
      printf '  %-44s behind %s by %s: %s, %s commit(s) left\n' "$name $b" "$up" "$behind" "$how" "$ahead" >>"$say"
      ((ahead > 0)) || continue
    fi
    if [[ -z $GITLEAKS ]]; then
      echo "$name $b: no gitleaks binary (PATH, PUSH_ALL_GITLEAKS or push_all_gitleaks); nothing is pushed unscanned" >>"$refused"
      continue
    fi
    m="$(now_ms)"
    if ! secrets_clean "$d" "$upsha..$sha"; then
      printf 'secrets\t%s\n' $(($(now_ms) - m)) >>"$tm"
      echo "$name $b: gitleaks found a secret in the outgoing commits (see log)" >>"$refused"
      continue
    fi
    printf 'secrets\t%s\n' $(($(now_ms) - m)) >>"$tm"
    printf '  %-44s secrets clean' "$name $b" >>"$say"
    if ((!GATE)); then
      gate_col="skipped"
    elif [[ $kind == none ]]; then
      gate_col="NONE"
      printf '  gate NONE (no push_all_gate, scripts/ci.sh or .pre-commit-config.yaml)' >>"$say"
    elif gate_sha "$d" "$sha" "$kind"; then
      gate_col="$kind ok"
    else
      echo >>"$say"
      echo "$name $b: the $kind gate failed (see log)" >>"$refused"
      continue
    fi
    echo >>"$say"
    printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$d" "$b" "$ahead" "$sha" "$upsha" "$gate_col" >>"$plan"
  done < <(git -C "$d" for-each-ref --format='%(refname:short)%09%(upstream:short)' refs/heads)
  [[ -s $say ]] && cat "$say"
  [[ -s $refused ]] && sed 's/^/  REFUSED /' "$refused"
  [[ -s $say || -s $refused ]] || printf '  %-44s nothing ahead\n' "$name"
}
