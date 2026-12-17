# shellcheck shell=bash
#
# push-all-repos.sh: which repositories a meta's push-all may push. The meta is
# the repository holding scripts/push-all.sh; its repositories are listed in a
# file at its root, and nothing outside the meta is ever pushed by it.
#
# Sourced, never run (no shebang: CI only parses it).
#
# The list, the first of these that exists at the meta's root:
#   repos.toml          every [[repo]] table: `name = "DIR"` (a directory under
#                       the meta) and, optionally, `push_hold = "why"`
#   push-all-repos.txt  one DIR per line, `DIR: why` for a hold; blank lines
#                       and lines starting with # are skipped. A DIR holding a
#                       colon cannot be listed here: use repos.toml
# A held repository is never pushed; its remote's new commits are still taken
# in, and its reason is printed on every run. Delete the hold the day it clears.
#
# pa_list_file META          the list's path, or nothing (exit 1): not a meta
# pa_list META               "DIR<TAB>HELD<TAB>reason" per listed repository,
#                            in file order: HELD is 1 for a hold (its reason
#                            may be empty, which the caller refuses), else 0
# pa_inside META PATH        exit 0 when PATH resolves strictly under META
#                            (symbolic links and `..` followed first)
# pa_resolve_dir PATH        the toplevel of the git repository holding PATH,
#                            or nothing (exit 1)
#
# This file is generic on purpose: other repositories copy it byte for byte.

pa_list_file() {
  local f
  for f in "$1/repos.toml" "$1/push-all-repos.txt"; do
    if [[ -f $f ]]; then
      printf '%s' "$f"
      return 0
    fi
  done
  return 1
}

pa_list() {
  local file
  file="$(pa_list_file "$1")" || return 1
  if [[ $file == *.toml ]]; then
    awk '
      function value(line) { sub(/^[^=]*= *"/, "", line); sub(/"[[:space:]]*(#.*)?$/, "", line); return line }
      function flush() { if (n != "") print n "\t" (held + 0) "\t" h; n = ""; h = ""; held = 0 }
      /^[[:space:]]*\[/ { flush(); r = ($0 ~ /^[[:space:]]*\[\[repo\]\]/); next }
      r && /^[[:space:]]*name[[:space:]]*=/ { n = value($0) }
      r && /^[[:space:]]*push_hold[[:space:]]*=/ { h = value($0); held = 1 }
      END { flush() }
    ' "$file"
  else
    awk '
      /^[[:space:]]*(#|$)/ { next }
      {
        line = $0; sub(/[[:space:]]+$/, "", line)
        i = index(line, ":")
        if (i == 0) { print line "\t0\t"; next }
        d = substr(line, 1, i - 1); h = substr(line, i + 1)
        sub(/[[:space:]]+$/, "", d); sub(/^[[:space:]]+/, "", h)
        print d "\t1\t" h
      }
    ' "$file"
  fi
}

pa_inside() {
  local meta path
  meta="$(realpath -- "$1" 2>/dev/null)" || return 1
  path="$(realpath -m -- "$2" 2>/dev/null)" || return 1
  [[ $path == "$meta"/* ]]
}

pa_resolve_dir() {
  local d="$1"
  [[ -d $d ]] || d="$(dirname -- "$d")"
  git -C "$d" rev-parse --show-toplevel 2>/dev/null
}
