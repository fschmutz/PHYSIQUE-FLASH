#!/usr/bin/env bash
#
# check-repo-settings-test.sh: what scripts/check-repo-settings.sh prints for
# a repository, against a stub `gh` (no network, no token).
#
# Plain bash, on the shared harness scripts/tests/lib.sh. The stub serves one
# repository: settings as GitHub reports them for a private repository on
# GitHub Free, and the 403 "Upgrade to GitHub Pro" answer for its rulesets.
# The cases that matter: an undeclared gap fails, the same gap declared in the
# checkout's .github/repo-settings-exceptions.txt passes as DECLARED, and the
# argument loop and --help hold.
#
#   scripts/tests/check-repo-settings-test.sh
#
# Exit 0 when every case holds, 1 otherwise.
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

readonly SCRIPT="scripts/check-repo-settings.sh"

# shellcheck source=lib.sh
. scripts/tests/lib.sh

mkdir -p "${scratch}/bin"
cat >"${scratch}/bin/gh" <<'STUB'
#!/usr/bin/env bash
name="${STUB_NAME:-HERE}"
case "$1 $2" in
  "repo view") echo "owner/${name}" ;;
  "api repos/owner/${name}")
    echo '{"name": "'"${name}"'", "private": true, "description": "A repository", "topics": ["ops"], "homepage": "",
      "has_wiki": false, "has_issues": true, "has_projects": false, "has_discussions": false,
      "allow_squash_merge": true, "allow_merge_commit": false, "allow_rebase_merge": false,
      "delete_branch_on_merge": true, "security_and_analysis": null}' ;;
  "api repos/owner/${name}/rulesets")
    echo '{"message":"Upgrade to GitHub Pro or make this repository public to enable this feature.","status":"403"}'
    echo "gh: Upgrade to GitHub Pro or make this repository public to enable this feature. (HTTP 403)" >&2
    exit 1 ;;
  *) echo "gh stub: unexpected call: $*" >&2; exit 99 ;;
esac
STUB
chmod +x "${scratch}/bin/gh"

# run_case NAME WANT_STATUS WANT_TEXT [EXCEPTIONS] -- ARGS...
run_case() {
  local name="$1" want="$2" text="$3" exceptions="$4" dir="${scratch}/case-$((passed + failed))" out status
  shift 4
  mkdir -p "${dir}/scripts" "${dir}/.github"
  cp "${SCRIPT}" "${dir}/scripts/"
  cp -R scripts/lib "${dir}/scripts/"
  [ -z "${exceptions}" ] || printf '%s\n' "${exceptions}" >"${dir}/.github/repo-settings-exceptions.txt"
  out="$(cd "${dir}" && STUB_NAME="${STUB_NAME:-HERE}" PATH="${scratch}/bin:${PATH}" ./scripts/check-repo-settings.sh "$@" 2>&1)"
  status=$?
  if [ "${status}" -eq "${want}" ] && grep -qF -- "${text}" <<<"${out}"; then
    ok "${name}"
  else
    fail "${name} (want exit ${want} and \"${text}\", got ${status})" "${out}"
  fi
}

readonly DECLARED_ALL=$'wiki: the stub has none (a live wiki needs git ls-remote)\nruleset: private on GitHub Free, accepted\nsecret-scanning: no GHAS on GitHub Free\npush-protection: no GHAS on GitHub Free'

run_case "an undeclared ruleset gap on GitHub Free fails" 1 "private on GitHub Free: upgrade, go public, or declare it" ""
run_case "the gaps declared in the checkout pass as DECLARED" 0 "DECLARED  an active ruleset  (private on GitHub Free, accepted)" "${DECLARED_ALL}"
run_case "a declared gap still leaves the others failing" 1 "FAIL      secret scanning" "ruleset: accepted"

# Repository names are UPPERCASE; .github and .github-private are the only
# exceptions, and the rule cannot be declared away.
STUB_NAME=here run_case "a lowercase repository name fails" 1 "FAIL      name: here: repository names are UPPERCASE" "${DECLARED_ALL}"
STUB_NAME=My-Repo run_case "a mixed-case repository name fails" 1 "FAIL      name: My-Repo" "${DECLARED_ALL}"
STUB_NAME=here run_case "a declaration does not excuse the name" 1 "FAIL      name: here" "${DECLARED_ALL}"$'\nname: legacy'
STUB_NAME=.github run_case ".github is the org-level exception" 0 "ok        name: .github (org-level exception)" "${DECLARED_ALL}"
STUB_NAME=.github-private run_case ".github-private is the org-level exception" 0 "ok        name: .github-private" "${DECLARED_ALL}"
run_case "an UPPERCASE repository name passes" 0 "ok        name: HERE is UPPERCASE" "${DECLARED_ALL}"

# An option that takes a value, given last, once exited 1 with no word (`shift 2`
# under set -e).
for option in -R --description --topics --homepage; do
  run_case "${option} with no value is a usage error" 2 "${option} needs a value" "" "${option}"
done

# --help is the whole header: a fixed line range cut it short as soon as the
# header grew.
run_case "--help prints the header to its last line" 0 "Requires: gh (authenticated with admin read on the repository), jq, git." "" --help

summary check-repo-settings-test
