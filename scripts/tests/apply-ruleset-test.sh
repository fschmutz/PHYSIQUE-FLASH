#!/usr/bin/env bash
#
# apply-ruleset-test.sh: the required-check contexts scripts/apply-ruleset.sh
# has to accept, and the ones it has to call UNKNOWN.
#
# Plain bash, like the other tests here. Each case builds a throwaway directory
# holding a copy of the script, one workflow and a ruleset requiring one
# context, puts a stub `gh` first on PATH (no network, no token), runs the plan
# and asserts the line it prints for that context. GitHub reports a job under
# its `name:`, or under its id when it has none; anything else never reports.
#
#   scripts/tests/apply-ruleset-test.sh
#
# Exit 0 when every case holds, 1 otherwise.
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

readonly SCRIPT="scripts/apply-ruleset.sh"

# shellcheck source=lib.sh
. scripts/tests/lib.sh

# The stub answers the four calls the script makes. Workflows of a repository
# other than the checkout are served from $STUB_REMOTE; $STUB_REMOTE_FAIL makes
# that read fail, the way a 404 or a missing token does.
mkdir -p "${scratch}/bin"
cat >"${scratch}/bin/gh" <<'STUB'
#!/usr/bin/env bash
case "$1 $2" in
  "repo view") echo "owner/here" ;;
  "api repos/"*/rulesets) echo "[]" ;;
  "api repos/"*/contents/.github/workflows)
    [ -z "${STUB_REMOTE_FAIL:-}" ] || { echo "HTTP 404: Not Found" >&2; exit 1; }
    for f in "${STUB_REMOTE}"/.github/workflows/*; do echo ".github/workflows/${f##*/}"; done ;;
  "api repos/"*/contents/*)
    path="${2#repos/*/*/contents/}"
    base64 <"${STUB_REMOTE}/${path}" | tr -d '\n'; echo ;;
  *) echo "gh stub: unexpected call: $*" >&2; exit 99 ;;
esac
STUB
chmod +x "${scratch}/bin/gh"

# setup DIR CONTEXT WORKFLOW: a directory with the script, the workflow as
# .github/workflows/ci.yml and a ruleset requiring CONTEXT.
setup() {
  mkdir -p "$1/scripts" "$1/.github/workflows" "$1/.github/rulesets"
  cp "${SCRIPT}" "$1/scripts/"
  cp -R scripts/lib "$1/scripts/"
  printf '%s\n' "$3" >"$1/.github/workflows/ci.yml"
  jq -n --arg c "$2" '{name: "main", conditions: {ref_name: {include: ["~DEFAULT_BRANCH"]}},
    rules: [{type: "required_status_checks",
             parameters: {required_status_checks: [{context: $c}]}}]}' \
    >"$1/.github/rulesets/main.example.json"
}

# check NAME WANT CONTEXT OUTPUT: WANT is "ok" or "UNKNOWN".
check() {
  local name="$1" want="$2" context="$3" out="$4" line
  if [ "${want}" = ok ]; then line="  ok      ${context}"; else line="  UNKNOWN ${context}  "; fi
  if grep -qF -- "${line}" <<<"${out}" && [ "$(grep -cE '^  (ok|UNKNOWN) ' <<<"${out}")" -eq 1 ]; then
    ok "${name}"
  else
    fail "${name} (want ${want} ${context})" "${out}"
  fi
}

# run_case NAME WANT CONTEXT WORKFLOW: plan against the checkout's own workflows.
run_case() {
  local dir="${scratch}/case-$((passed + failed))" out
  setup "${dir}" "$3" "$4"
  out="$(cd "${dir}" && PATH="${scratch}/bin:${PATH}" ./scripts/apply-ruleset.sh 2>&1)"
  check "$1" "$2" "$3" "${out}"
}

readonly WF_GATE=$'name: ci\non: push\njobs:\n  ci-gate:\n    runs-on: ubuntu-latest\n    steps:\n      - name: ci\n        run: "true"'
readonly WF_NAMED=$'name: ci\non: push\njobs:\n  structure:\n    name: template structure\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'

# --- the three the old `grep "name: <context>"` got wrong or right by luck ----

run_case "a job with no name reports under its id" ok ci-gate "${WF_GATE}"
run_case "a job with a name reports under its name" ok "template structure" "${WF_NAMED}"
run_case "a name that is a prefix of another job's id is unknown" UNKNOWN ci "${WF_GATE}"

# --- what else a substring grep for "name:" matched ---------------------------

run_case "the id of a named job is unknown" UNKNOWN structure "${WF_NAMED}"
run_case "a step's name is not a job context" UNKNOWN ci \
  $'on: push\njobs:\n  build:\n    name: build\n    runs-on: ubuntu-latest\n    steps:\n      - name: ci\n        run: "true"'
run_case "the workflow's own name is not a job context" UNKNOWN ci "${WF_NAMED}"
run_case "a prefix of a job name is unknown" UNKNOWN template "${WF_NAMED}"
run_case "a quoted name with a trailing comment is read as its value" ok "lint all" \
  $'on: push\njobs:\n  lint:\n    name: "lint all"  # the gate\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'
run_case "a later job after a named one keeps its own id" ok second \
  $'on: push\njobs:\n  first:\n    name: one\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"\n  second:\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'

run_case "a job id with a trailing comment still opens its job" ok build \
  $'on: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"\n  lint: # the fast one\n    name: Lint\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'
run_case "a commented job id keeps its own name" ok Lint \
  $'on: push\njobs:\n  lint: # the fast one\n    name: Lint\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'
run_case "a quoted job id reports under its unquoted id" ok deploy \
  $'on: push\njobs:\n  "deploy":\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"'

# --- -R reads the target repository's workflows, never this checkout's --------

remote="${scratch}/remote"
mkdir -p "${remote}/.github/workflows"
printf '%s\n' "${WF_NAMED}" >"${remote}/.github/workflows/ci.yml"
dir="${scratch}/case-remote"
setup "${dir}" "template structure" "${WF_GATE}"
out="$(cd "${dir}" && STUB_REMOTE="${remote}" PATH="${scratch}/bin:${PATH}" \
  ./scripts/apply-ruleset.sh -R owner/other 2>&1)"
check "-R checks the target repository's jobs" ok "template structure" "${out}"

out="$(cd "${dir}" && STUB_REMOTE="${remote}" STUB_REMOTE_FAIL=1 PATH="${scratch}/bin:${PATH}" \
  ./scripts/apply-ruleset.sh -R owner/other 2>&1)"
check "a failed read of the target's workflows is unknown" UNKNOWN "template structure" "${out}"

# --- --apply refuses on an UNKNOWN, before any write --------------------------

dir="${scratch}/case-apply"
setup "${dir}" ci "${WF_GATE}"
out="$(cd "${dir}" && PATH="${scratch}/bin:${PATH}" ./scripts/apply-ruleset.sh --apply 2>&1)"
status=$?
if [ "${status}" -eq 1 ] && grep -qF "UNKNOWN on owner/here: not applied" <<<"${out}"; then
  ok "--apply refuses an unknown required check"
else
  fail "--apply refuses an unknown required check (want exit 1, got ${status})" "${out}"
fi

# --- usage ----------------------------------------------------------------------

# An option that takes a value, given last, once exited 1 with no word (`shift 2`
# under set -e).
for option in -R -f; do
  out="$(cd "${dir}" && PATH="${scratch}/bin:${PATH}" ./scripts/apply-ruleset.sh "${option}" 2>&1)"
  status=$?
  if [ "${status}" -eq 2 ] && grep -qF -- "${option} needs a value" <<<"${out}"; then
    ok "${option} with no value is a usage error"
  else
    fail "${option} with no value is a usage error (want exit 2, got ${status})" "${out}"
  fi
done

# --help is the whole header, read up to its end: a fixed line range cut it
# short as soon as the header grew.
out="$(cd "${dir}" && ./scripts/apply-ruleset.sh --help 2>&1)"
if grep -qF "Exit 3: the repository cannot have rulesets" <<<"${out}"; then
  ok "--help prints the header to its last line"
else
  fail "--help prints the header to its last line" "${out}"
fi

summary apply-ruleset-test
