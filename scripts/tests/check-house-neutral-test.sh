#!/usr/bin/env bash
#
# check-house-neutral-test.sh: the cases scripts/check-house-neutral.sh has to
# catch, and the ones it has to leave alone.
#
#   scripts/tests/check-house-neutral-test.sh
#
# Exit 0 when every case holds, 1 otherwise.
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

# shellcheck source=lib.sh
. scripts/tests/lib.sh

readonly CHECK="scripts/check-house-neutral.sh"
readonly LIST=".github/per-repo-files.txt"
dash=$'\xe2\x80\x94'

# --- what passes --------------------------------------------------------------

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a neutral house file passes" 0 \
  NOTES.md "Ask the repository owner: owner@example.com."

HOUSE_OWNER=acme run_in_repo "${CHECK}" "reserved and platform addresses pass" 0 \
  NOTES.md "a@example.org b@team.example c@x.test noreply@github.com 1+u@users.noreply.github.com cursoragent@cursor.com"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a declared file may name the owner and a real address" 0 \
  "${LIST}" "LICENSE: the owner header" \
  LICENSE "Owner: ACME SAS, legal@acme"".io"

# --- what fails ---------------------------------------------------------------

HOUSE_OWNER=acme run_in_repo "${CHECK}" "an em-dash in a house file fails" 1 \
  NOTES.md "one ${dash} two"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "an em-dash in a declared file fails too" 1 \
  "${LIST}" "LICENSE: the owner header" \
  LICENSE "Owner ${dash} ACME"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "the owner in a house file fails, whatever the case" 1 \
  NOTES.md "Built for Acme customers."
case "${last_output}" in
  *"names the owner, acme"*) ok "the finding names the owner" ;;
  *) fail "the finding names the owner" "${last_output}" ;;
esac

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a real address in a house file fails" 1 \
  scripts/tool.sh "# questions: someone@company"".io"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a declaration without a reason fails" 1 \
  "${LIST}" "LICENSE" \
  LICENSE "Owner: someone"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a declaration with an empty reason fails" 1 \
  "${LIST}" "LICENSE:   " \
  LICENSE "Owner: someone"

HOUSE_OWNER=acme run_in_repo "${CHECK}" "a declaration of no tracked file fails" 1 \
  "${LIST}" "GONE.md: was the owner's page" \
  NOTES.md "neutral"

# --- where the owner comes from -----------------------------------------------

HOUSE_OWNER= run_in_repo "${CHECK}" "no GitHub remote and no HOUSE_OWNER is an error" 2 \
  NOTES.md "neutral"

# The owner is the origin remote's: the same file runs in every repository.
repo="${scratch}/remote"
mkdir -p "${repo}/scripts"
cp scripts/*.sh "${repo}/scripts/"
cp -R scripts/lib "${repo}/scripts/"
printf '%s\n' "Made by the Acme-Works team." >"${repo}/NOTES.md"
git -C "${repo}" init -q
git -C "${repo}" remote add origin "git@github.com:Acme-Works/tools.git"
git -C "${repo}" add -A
out="$(cd "${repo}" && env -u HOUSE_OWNER "./${CHECK}" 2>&1)"
status=$?
if [ "${status}" -eq 1 ] && grep -qF "names the owner, Acme-Works" <<<"${out}"; then
  ok "the owner is read from the origin remote"
else
  fail "the owner is read from the origin remote (exit ${status})" "${out}"
fi

summary check-house-neutral-test
