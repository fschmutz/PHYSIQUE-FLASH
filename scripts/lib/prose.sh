# shellcheck shell=bash
#
# prose.sh: what counts as code in markdown, decided once for every check.
#
# Sourced, never run (no shebang: CI only parses it). check-md-links.sh,
# check-doc-surface.sh and check-screenshots.sh read a markdown file through
# prose_lines, so a path or a link inside code is invisible to all three alike.
#
# prose_lines FILE prints FILE with one output line per input line, so line
# numbers still point at the source:
#   - a fenced code block is blanked, its fences included. A fence opens on a
#     line that starts (after any indentation: a fence inside a list item is
#     indented) with three or more ``` or ~~~, and closes only on a line of the
#     same character, at least as long, with nothing after it (CommonMark): a
#     ``` line inside a ~~~ block does not close it. An unclosed fence runs to
#     the end of the file;
#   - an inline code span (`...`, ``...``) is removed from a prose line.
#
# Needs: awk (POSIX: mawk, gawk and BSD awk all do).
#
# This file is generic on purpose: other repositories copy it byte for byte,
# with the three checks that source it.

prose_lines() {
  awk '
    function fence_of(s) {
      if (match(s, /^[ \t]*(```+|~~~+)/)) { s = substr(s, RSTART, RLENGTH); sub(/^[ \t]+/, "", s); return s }
      return ""
    }
    {
      f = fence_of($0)
      if (open != "") {
        if (f != "" && substr(f, 1, 1) == substr(open, 1, 1) && length(f) >= length(open) &&
            $0 ~ /^[ \t]*(`+|~+)[ \t]*$/) open = ""
        print ""
        next
      }
      if (f != "") { open = f; print ""; next }
      line = $0
      gsub(/`+[^`]*`+/, "", line)
      print line
    }' "$1"
}
