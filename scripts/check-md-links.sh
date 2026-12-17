#!/usr/bin/env bash
# Relative links in the repository's markdown outside wiki/ must point at a file.
#
# wiki/ is left out: wiki pages link by page name, which only the wiki resolves.
# Left alone as well:
#   - a link that climbs out of the repository (../../issues/new from the root):
#     a GitHub route, not a file;
#   - a missing target under a gitignored path: in a multi-repository workspace
#     the sub-repositories are ignored by the meta repository, present on the
#     owner's disk and absent in CI, and a link into one is not a broken link;
#   - a placeholder path holding <...> (processes/<folder>/<id>.md), which a
#     template fills in when it is used;
#   - anything inside a fenced code block or an inline code span: code such as
#     `factories[name](getLayer)` reads like a link and is not one (the rule is
#     scripts/lib/prose.sh, shared with check-doc-surface.sh and
#     check-screenshots.sh).
# A destination is read as GitHub reads it: a title after it is dropped, an
# angle-bracket destination unwrapped, %XX escapes decoded, and a leading slash
# resolved from the repository root.
# Prints one ::error line per broken link, then exits 1. Exit 0 prints one line.
#
# Usage: scripts/check-md-links.sh   (from anywhere in the repository; reads git ls-files)
set -euo pipefail

# Resolved before the cd: the shared code filter sits next to this script.
# shellcheck source=lib/prose.sh
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib/prose.sh"

cd "$(git rev-parse --show-toplevel)"

# links FILE: "LINE:TARGET" for each relative link target outside code
# (scripts/lib/prose.sh decides what code is, for every check alike).
links() {
  prose_lines "$1" | awk '
    {
      line = $0
      while (match(line, /\]\([^)#:][^):]*\)/)) {
        print NR ":" substr(line, RSTART + 2, RLENGTH - 3)
        line = substr(line, RSTART + RLENGTH)
      }
    }'
}

# link_path TARGET: the file path a link destination names, as GitHub reads it.
# A title ([x](a.md "t") or 'a.md 't'') is dropped, an angle-bracket destination
# (<My File.md>) unwrapped, the fragment cut and %XX escapes decoded.
link_path() {
  local t="$1"
  case "${t}" in
    '<'*'>'*) t="${t#<}" && t="${t%%>*}" ;;
    *) t="${t%% *}" ;;
  esac
  t="${t%%#*}"
  t="${t//\\/\\\\}"
  printf '%b' "${t//%/\\x}"
}

bad=0
checked=0
while IFS= read -r file; do
  while IFS=: read -r line target; do
    target="$(link_path "${target}")"
    [ -n "${target}" ] || continue
    # A path still holding <...> once an angle-bracket destination is unwrapped
    # is a template placeholder (processes/<folder>/<id>.md), filled in later.
    case "${target}" in *'<'*'>'*) continue ;; esac
    # A leading slash is the repository root on GitHub, not the file's directory.
    case "${target}" in
      /*) resolved="$(realpath -m --relative-to=. "./${target}")" ;;
      *) resolved="$(realpath -m --relative-to=. "$(dirname "${file}")/${target}")" ;;
    esac
    case "${resolved}" in .. | ../*) continue ;; esac
    checked=$((checked + 1))
    [ -e "${resolved}" ] && continue
    # A directory pattern (sub/) matches a bare sub only with the slash.
    if git check-ignore -q --no-index -- "${resolved}" ||
      git check-ignore -q --no-index -- "${resolved}/"; then
      continue
    fi
    echo "::error file=${file},line=${line}::broken link: ${target}"
    bad=1
  done < <(links "${file}")
done < <(git ls-files -- '*.md' ':!:wiki/**')

if [ "${bad}" -ne 0 ]; then
  exit 1
fi
echo "md-links: ok (${checked} relative link(s) outside wiki/ resolve or sit under a gitignored path)"
