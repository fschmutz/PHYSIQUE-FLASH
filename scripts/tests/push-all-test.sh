#!/usr/bin/env bash
#
# push-all-test.sh: what scripts/push-all.sh must push, and everything it must
# refuse, in a throwaway meta: one listed repository with a local bare origin,
# a stub gitleaks, a stub `git push-confirm` (a plain push), and the typed
# confirmation fed through a real terminal by script(1). Git reads only the
# fixture's configuration, never this machine's.
#
#   scripts/tests/push-all-test.sh
#
# Exit 0 when every case holds, 1 otherwise. Needs script(1) and setsid
# (util-linux).
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

# shellcheck source=lib.sh
. scripts/tests/lib.sh

SRC="$(pwd)"
STUBS="${scratch}/stubs"
mkdir -p "${STUBS}/bin"

# gitleaks: LEAK=1 reports a secret; SNEAK=DIR commits there while the scan
# runs (another session committing between preflight and the push).
cat >"${STUBS}/gitleaks" <<'EOF'
#!/usr/bin/env bash
if [ "${1:-}" = version ]; then echo "8.30.0"; exit 0; fi
if [ -n "${SNEAK:-}" ]; then git -C "$SNEAK" commit --allow-empty -qm sneaky; fi
[ -z "${LEAK:-}" ]
EOF
# push-confirm: a plain push; NOPUSH=1 claims success and pushes nothing.
cat >"${STUBS}/push-confirm" <<'EOF'
#!/usr/bin/env bash
[ -n "${NOPUSH:-}" ] && exit 0
args=()
for a in "$@"; do [ "$a" = --no-rebase ] || args+=("$a"); done
exec git push -q "${args[@]}"
EOF
chmod +x "${STUBS}/gitleaks" "${STUBS}/push-confirm"
# Only what the script needs on PATH: no gate-slot, pre-commit or real gitleaks.
for tool in git awk sed grep cut wc sha1sum realpath mktemp date cat dirname basename \
  mkdir ln rm sort tr env flock bash setsid script sleep head tail chmod cp printf; do
  p="$(command -v "${tool}" 2>/dev/null)" && [ -x "${p}" ] && ln -sf "${p}" "${STUBS}/bin/${tool}"
done

export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="${STUBS}/gitconfig"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com
export PATH="${STUBS}/bin" PUSH_ALL_GITLEAKS="${STUBS}/gitleaks"
unset PUSH_ALL_GITLEAKS_VERSION PUSH_ALL_PRE_COMMIT_VERSION
write_gitconfig() {
  printf '[init]\n\tdefaultBranch = main\n[core]\n\thooksPath = /dev/null\n' >"${GIT_CONFIG_GLOBAL}"
  [ "${1:-alias}" = alias ] && printf '[alias]\n\tpush-confirm = "!%s"\n' "${STUBS}/push-confirm" >>"${GIT_CONFIG_GLOBAL}"
}
write_gitconfig

# world: a fresh meta in $meta (scripts copied, list file $1 with content $2),
# its repository $repo (one commit ahead of $origin, gated by scripts/ci.sh
# exiting $GATE_RC), its state under $XDG_STATE_HOME.
world() {
  local list="${1-push-all-repos.txt}" content="${2-app}"
  w="${scratch}/w$((passed + failed))"
  meta="${w}/meta" repo="${w}/meta/app" origin="${w}/app.git"
  export XDG_STATE_HOME="${w}/state"
  mkdir -p "${meta}/scripts"
  cp "${SRC}/scripts/push-all.sh" "${meta}/scripts/"
  cp -R "${SRC}/scripts/lib" "${meta}/scripts/"
  [ -n "${list}" ] && printf '%s\n' "${content}" >"${meta}/${list}"
  printf 'app/\n' >"${meta}/.gitignore"
  git init -q --bare "${w}/meta.git"
  git -C "${meta}" init -q
  git -C "${meta}" add -A
  git -C "${meta}" commit -qm meta
  git -C "${meta}" remote add origin "${w}/meta.git"
  git -C "${meta}" push -q -u origin main
  git init -q --bare "${origin}"
  git clone -q "${origin}" "${repo}" 2>/dev/null
  mkdir -p "${repo}/scripts"
  printf '#!/usr/bin/env bash\nexit %s\n' "${GATE_RC:-0}" >"${repo}/scripts/ci.sh"
  chmod +x "${repo}/scripts/ci.sh"
  git -C "${repo}" add -A
  git -C "${repo}" commit -qm base
  git -C "${repo}" push -q -u origin main
  git -C "${repo}" commit --allow-empty -qm "the change"
}

remote_sha() { git -C "${origin}" rev-parse main; }
local_sha() { git -C "${repo}" rev-parse main; }

# run WANT NAME [ARGS...]: push-all with no terminal at all.
run() {
  local want="$1" name="$2" status
  shift 2
  out="$(cd "${meta}" && setsid -w bash scripts/push-all.sh "$@" </dev/null 2>&1)"
  status=$?
  check "${want}" "${status}" "${name}"
}

# typed ANSWER WANT NAME [ARGS...]: push-all on a terminal, ANSWER typed in.
typed() {
  local answer="$1" want="$2" name="$3" status
  shift 3
  out="$(cd "${meta}" && printf '%b' "${answer}" | script -qec "bash scripts/push-all.sh $*" /dev/null 2>&1)"
  status=$?
  check "${want}" "${status}" "${name}"
}

check() {
  if [ "$2" -eq "$1" ]; then ok "$3"; else fail "$3 (want exit $1, got $2)" "${out}"; fi
}

# has TEXT NAME / hasnt TEXT NAME: the last run's output.
has() { case "${out}" in *"$1"*) ok "$2" ;; *) fail "$2" "${out}" ;; esac; }
hasnt() { case "${out}" in *"$1"*) fail "$2" "${out}" ;; *) ok "$2" ;; esac; }
same() { if [ "$1" = "$2" ]; then ok "$3"; else fail "$3 ($1 != $2)" "${out}"; fi; }

# --- which repositories --------------------------------------------------------

world "" ""
run 1 "a repository with no list is not a meta"
has "it is not a meta" "  and says so"

world push-all-repos.txt "../elsewhere"
run 1 "a listed DIR outside the meta is refused"
has "resolves outside" "  and says why"

world push-all-repos.txt "app"
ln -s "${w}" "${meta}/escape"
printf 'app\nescape/app.git\n' >"${meta}/push-all-repos.txt"
run 1 "a listed DIR that leaves the meta through a symbolic link is refused"
has "escape/app.git, which resolves outside" "  and says why"

world
mkdir -p "${w}/other"
git -C "${w}/other" init -q
run 1 "a named PATH outside the meta is refused" --dry-run "${w}/other"
has "is not the meta nor one of its listed repositories" "  and says so"

world
run 0 "a named PATH inside a listed repository is taken" --dry-run "${repo}/scripts"
has "the change" "  and its branch is in the table"

world repos.toml $'[meta]\nname = "x"\n[[repo]]\nname = "app"\npush_hold = "waits on the vendor"'
run 0 "a held repository (repos.toml) is listed with its reason" --dry-run
has "app: waits on the vendor" "  under HELD"
hasnt "the change" "  and is not in the table"

world push-all-repos.txt "app: waits on the vendor"
run 0 "a held repository (plain list) is listed with its reason" --dry-run
has "waits on the vendor" "  under HELD"

world push-all-repos.txt "app:"
run 1 "a hold without a reason is refused"

world repos.toml $'[[repo]]\nname = "app"\npush_hold = ""'
run 1 "an empty push_hold is refused"

# --- preflight -----------------------------------------------------------------

world
before="$(remote_sha)"
run 0 "a dry run shows the scanned commit and its gate" --dry-run
has "$(git -C "${repo}" rev-parse --short=7 main)" "  the scanned SHA"
has "ci ok" "  the gate that ran"
same "$(remote_sha)" "${before}" "  and pushes nothing"

GATE_RC=1 world
run 1 "a failing gate refuses the branch" --dry-run
has "the ci gate failed" "  and says which"

world
run 0 "--no-gate says the gate was skipped" --dry-run --no-gate
has "skipped" "  in the GATE column"

world
rm "${repo}/scripts/ci.sh"
git -C "${repo}" commit -qam "no gate"
run 0 "a repository with no gate is shown as such" --dry-run
has "NONE" "  in the GATE column"

world
LEAK=1 run 1 "a secret in the outgoing commits refuses the branch" --dry-run
has "gitleaks found a secret" "  and says so"

world
PUSH_ALL_GITLEAKS=/nonexistent run 1 "no gitleaks binary refuses the branch" --dry-run
has "no gitleaks binary" "  and says so"

world
PUSH_ALL_GITLEAKS_VERSION=8.99.0 run 1 "a gitleaks of another version than the pin is refused" --dry-run
PUSH_ALL_GITLEAKS_VERSION=8.30.0 run 0 "the pinned gitleaks version is taken" --dry-run

world
git clone -q "${origin}" "${w}/peer" 2>/dev/null
git -C "${w}/peer" commit --allow-empty -qm "pushed first by a peer"
git -C "${w}/peer" push -q
run 0 "a remote that moved first is rebased onto" --dry-run
has "behind origin/main by 1: rebased" "  and says so"
git -C "${repo}" merge-base --is-ancestor origin/main main && ok "  the branch now holds the remote" ||
  fail "  the branch now holds the remote"

world
printf 'x\n' >"${repo}/f"
git -C "${repo}" add f
git -C "${repo}" commit -qm "local f"
git clone -q "${origin}" "${w}/peer" 2>/dev/null
printf 'y\n' >"${w}/peer/f"
git -C "${w}/peer" add f
git -C "${w}/peer" commit -qm "peer f"
git -C "${w}/peer" push -q
head_before="$(local_sha)"
run 1 "a conflicting remote refuses the branch" --dry-run
has "conflicts in f" "  and names the file"
same "$(local_sha)" "${head_before}" "  and moves nothing"

# --- the confirmation ----------------------------------------------------------

world
before="$(remote_sha)"
run 1 "no terminal, no push"
has "no terminal to confirm on" "  and says so"
same "$(remote_sha)" "${before}" "  and pushes nothing"

world
write_gitconfig none
run 1 "no push-confirm alias, no push"
has "no git push-confirm alias" "  and says so"
write_gitconfig

world
before="$(remote_sha)"
typed 'push 2\npush 3\nyes\n' 1 "three wrong counts abort"
same "$(remote_sha)" "${before}" "  and push nothing"

world
typed 'push 2\npush 1\n' 0 "a mistyped count is asked again"
has 'Got "push 2"' "  and says what it got"
same "$(remote_sha)" "$(local_sha)" "  then the right count pushes"

world
before="$(remote_sha)"
typed 'no\npush 1\n' 1 '"no" aborts at once'
same "$(remote_sha)" "${before}" "  and pushes nothing"

world
typed '\n\npush 1\n' 0 "an empty line is skipped"
same "$(grep -o 'Type "push 1"' <<<"${out}" | wc -l | tr -d ' ')" 1 "  the prompt prints once"
same "$(remote_sha)" "$(local_sha)" "  and the branch is pushed"

# --- the push ------------------------------------------------------------------

world
scanned="$(local_sha)"
typed 'push 1\n' 0 "the typed count pushes the scanned commit"
same "$(remote_sha)" "${scanned}" "  the remote holds it"
has "pushed ${scanned:0:7}" "  and the line says so"

world
scanned="$(local_sha)"
SNEAK="${repo}" typed 'push 1\n' 0 "a commit made after the scan stays local"
same "$(remote_sha)" "${scanned}" "  only the scanned commit is pushed"
has "newer commit(s) stay local" "  and the line says so"

world
NOPUSH=1 typed 'push 1\n' 1 "a push whose remote did not move is FAILED"
has "FAILED" "  and says so"

world
printf 'push_all_gate() { echo LOCAL-GATE; return 1; }\npush_one() { :; }\n' >"${meta}/push-all.local.sh"
git -C "${meta}" add push-all.local.sh
git -C "${meta}" commit -qm local
git -C "${meta}" push -q
run 1 "a meta-local push_all_gate replaces the built-in gate" --dry-run
has "the local gate failed" "  and its failure refuses the branch"
printf 'secrets_clean() { return 0; }\n' >"${meta}/push-all.local.sh"
git -C "${meta}" commit -qam "local secrets_clean"
LEAK=1 run 1 "a meta-local file cannot replace a house function (the secrets scan)" --dry-run
has "gitleaks found a secret" "  the house scan still refuses"

# One repository refused, another pushed: the run says it failed (exit 1), so a
# block that runs it never prints its success line over a branch left behind.
world
# shellcheck disable=SC2016 # the local file's text, expanded when it runs
printf 'push_all_gate() { case "$1" in */app) return 1 ;; esac; return 0; }\n' >"${meta}/push-all.local.sh"
git -C "${meta}" add push-all.local.sh
git -C "${meta}" commit -qm "local gate: the app fails"
meta_scanned="$(git -C "${meta}" rev-parse main)"
run 1 "a dry run with a refused branch exits 1 too" --dry-run
typed 'push 1\n' 1 "a run that pushes one branch and refuses another exits 1"
has "REFUSED" "  it names the refused branch"
same "$(git -C "${w}/meta.git" rev-parse main)" "${meta_scanned}" "  the branch that passed is pushed"

world
run 0 "--help prints the whole header" --help
has "Meta-local hooks" "  including its last section"
has "Needs:" "  and what it needs"

summary push-all-test
