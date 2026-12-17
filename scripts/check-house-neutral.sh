#!/usr/bin/env bash
# House files name nobody, so other repositories copy them byte for byte.
#
# Every tracked file is a house file except the per-repository files declared
# in .github/per-repo-files.txt, one per line with its reason:
#   LICENSE: the Owner, Licensee and Contact header
#   .github/CODEOWNERS: this repository's reviewers
# Only those may name an owner, a company, a person or this repository.
#
# Fails when
#   - any tracked text file, house or per-repository, holds an em-dash
#     (U+2014): French client-facing copy never carries one, and the customer
#     repositories that copy these files refuse it;
#   - a house file names the repository owner: the OWNER of the origin remote
#     (github.com/OWNER/REPO), matched without regard to case, or $HOUSE_OWNER
#     when it is set (a checkout with no GitHub remote must set it);
#   - a house file holds an email address outside the reserved example domains
#     (example.com, example.org, example.net, *.example, *.test, *.invalid) and
#     the platform addresses named in PLATFORM_DOMAINS;
#   - a declaration has no reason or matches no tracked file: an entry that
#     outlives its file is drift too.
# The check carries no name of its own: the owner comes from the remote, so the
# same file runs unchanged in every repository that copies it. CI runs it in
# the template only (`is_template`): a repository made from the template adds
# files of its own that are its to write, and its own guards cover them.
#
# Usage:   scripts/check-house-neutral.sh   (from anywhere in the repository)
# Output:  one line per finding, then exit 1. Exit 0 prints one summary line.
#          Exit 2 when the owner cannot be resolved.
# Needs:   bash 3.2+, git, grep, sed.
#
# This file is generic on purpose: other repositories copy it byte for byte.
# Change it here, then copy it again; do not fork it in place.
set -euo pipefail

# Addresses a house file may hold besides the reserved example domains: the
# platform's own (a web merge commits as noreply@github.com) and the assistant
# products the attribution guard's fixtures must name to test against.
readonly PLATFORM_DOMAINS="github.com users.noreply.github.com cursor.com"
readonly DECLARED=".github/per-repo-files.txt"
readonly EM_DASH=$'\xe2\x80\x94'
readonly EMAIL_RE='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'

cd "$(git rev-parse --show-toplevel)"

owner="${HOUSE_OWNER:-}"
if [ -z "${owner}" ]; then
  url="$(git remote get-url origin 2>/dev/null || true)"
  owner="$(printf '%s' "${url}" | sed -nE 's#^.*github\.com[:/]+([^/]+)/[^/]+$#\1#p')"
fi
if [ -z "${owner}" ]; then
  echo "house-neutral: no owner: the origin remote is not github.com/OWNER/REPO; set HOUSE_OWNER" >&2
  exit 2
fi

fail=0
declared=$'\n'

if [ -f "${DECLARED}" ]; then
  while IFS= read -r line || [ -n "${line}" ]; do
    case "${line}" in '' | '#'*) continue ;; esac
    path="${line%%:*}"
    reason="${line#*:}"
    reason="${reason#"${reason%%[![:space:]]*}"}"
    if [ "${path}" = "${line}" ] || [ -z "${reason}" ]; then
      printf 'house-neutral: %s: "%s" has no reason (write "path: why it is this repository'"'"'s own")\n' "${DECLARED}" "${line}"
      fail=1
      continue
    fi
    if ! git ls-files --error-unmatch -- "${path}" >/dev/null 2>&1; then
      printf 'house-neutral: %s: %s matches no tracked file (delete the stale entry)\n' "${DECLARED}" "${path}"
      fail=1
      continue
    fi
    declared="${declared}${path}"$'\n'
  done <"${DECLARED}"
fi

# reserved ADDRESS: true for an example or platform domain.
reserved() {
  local domain="${1##*@}" d
  domain="$(printf '%s' "${domain}" | tr '[:upper:]' '[:lower:]')"
  case "${domain}" in
    example.com | example.org | example.net | *.example | *.test | *.invalid) return 0 ;;
  esac
  for d in ${PLATFORM_DOMAINS}; do
    [ "${domain}" = "${d}" ] && return 0
  done
  return 1
}

house=0
while IFS= read -r -d '' file; do
  [ -f "${file}" ] || continue
  # Binary files (screenshots) hold no prose.
  grep -Iq . "${file}" 2>/dev/null || continue
  if grep -qF -- "${EM_DASH}" "${file}"; then
    grep -nF -- "${EM_DASH}" "${file}" | sed "s|^|house-neutral: ${file}:|; s|$|  (em-dash)|"
    fail=1
  fi
  case "${declared}" in *$'\n'"${file}"$'\n'*) continue ;; esac
  house=$((house + 1))
  if grep -qiF -- "${owner}" "${file}"; then
    grep -niF -- "${owner}" "${file}" | sed "s|^|house-neutral: ${file}:|; s|$|  (names the owner, ${owner})|"
    fail=1
  fi
  while IFS=: read -r n address; do
    reserved "${address}" && continue
    printf 'house-neutral: %s:%s: %s is a real address (use example.com, or declare the file in %s)\n' \
      "${file}" "${n}" "${address}" "${DECLARED}"
    fail=1
  done < <(grep -noE -- "${EMAIL_RE}" "${file}" || true)
done < <(git ls-files -z)

if [ "${fail}" -ne 0 ]; then
  exit 1
fi
echo "house-neutral: ok (owner ${owner}; no em-dash; ${house} house file(s) name no owner and hold example addresses only)"
