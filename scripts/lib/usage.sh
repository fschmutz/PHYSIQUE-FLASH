# shellcheck shell=bash
#
# usage.sh: a script's --help is its header, all of it.
#
# Sourced, never run (no shebang: CI only parses it).
#
# print_header FILE   the comment block at the top of FILE, after the shebang,
#                     up to the first line that is not a comment, without the
#                     `# `. A fixed line range (sed -n '3,33p') cut the help
#                     short as soon as the header grew; this cannot.
#
# This file is generic on purpose: other repositories copy it byte for byte.

print_header() {
  awk 'NR == 1 && /^#!/ { next } !/^#/ { exit } { sub(/^# ?/, ""); print }' "$1"
}
