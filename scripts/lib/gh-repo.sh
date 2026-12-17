# shellcheck shell=bash
#
# gh-repo.sh: which repository a script acts on, and what the GitHub plan
# refuses, decided once for apply-ruleset.sh and check-repo-settings.sh.
#
# Sourced, never run (no shebang: CI only parses it).
#
# gh_resolve_repo REPO   sets gh_repo to REPO, or to this checkout's repository
#                        when REPO is empty, and gh_here to this checkout's
#                        repository (empty when gh cannot tell). Returns 1 when
#                        neither names a repository.
# gh_is_here             true when gh_repo is this checkout's repository, so
#                        its files can be read from disk instead of the API.
# gh_plan_refused TEXT   true when an API answer says the plan has no such
#                        feature (a private repository on GitHub Free).
#
# This file is generic on purpose: other repositories copy it byte for byte.

gh_repo=""
gh_here=""

gh_resolve_repo() {
  gh_here="$(gh repo view --json nameWithOwner --jq '.nameWithOwner' 2>/dev/null || true)"
  gh_repo="${1:-${gh_here}}"
  [ -n "${gh_repo}" ]
}

gh_is_here() {
  [ -n "${gh_here}" ] && [ "${gh_repo}" = "${gh_here}" ]
}

gh_plan_refused() {
  grep -q 'Upgrade to GitHub Pro' <<<"$1"
}
