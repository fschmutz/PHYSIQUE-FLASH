#!/usr/bin/env bash
#
# check-md-links-test.sh: the cases scripts/check-md-links.sh has to catch,
# and the ones it has to leave alone.
#
# Plain bash, on the shared harness scripts/tests/lib.sh. Each case builds a throwaway git
# repository holding a copy of the script and a few files, runs the script
# there, and asserts the exit status. The cases that matter are the two a
# multi-repository workspace hits: a link into a gitignored sub-repository
# absent in CI, and link-shaped code inside a fence.
#
#   scripts/tests/check-md-links-test.sh
#
# Exit 0 when every case holds, 1 otherwise.
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

readonly SCRIPT="scripts/check-md-links.sh"

# shellcheck source=lib.sh
. scripts/tests/lib.sh

# run_case NAME WANT_STATUS PATH CONTENT [PATH CONTENT]...
run_case() { run_in_repo "${SCRIPT}" "$@"; }

run_case "a link to a tracked file passes" 0 \
  README.md 'See [guide](GUIDE.md#setup).' GUIDE.md '# Guide'
run_case "a broken link fails" 1 \
  README.md 'See [guide](GUIDE.md).'
run_case "an anchor-only link passes" 0 \
  README.md 'See [below](#below).'
run_case "a link climbing out of the repository passes" 0 \
  README.md 'Open [an issue](../../issues/new).'
run_case "a wiki page is not checked" 0 \
  wiki/Home.md 'See [missing](Missing.md).'
run_case "a placeholder path passes" 0 \
  README.md 'Copy [<Name>](processes/<folder>/<id>.md) per process.'
run_case "a broken link beside a placeholder still fails" 1 \
  README.md 'Copy [<Name>](processes/<id>.md), see [guide](GONE.md).'

# --- CommonMark link forms GitHub renders ------------------------------------

run_case "a link with a title passes" 0 \
  README.md 'See [guide](GUIDE.md "The guide").' GUIDE.md '# Guide'
run_case "a link with a single-quoted title passes" 0 \
  README.md "See [guide](GUIDE.md 'The guide')." GUIDE.md '# Guide'
run_case "a broken link with a title still fails" 1 \
  README.md 'See [gone](GONE.md "Gone").'
run_case "an angle-bracket target passes" 0 \
  README.md 'See [notes](<My Notes.md>).' 'My Notes.md' '# Notes'
run_case "a percent-encoded target passes" 0 \
  README.md 'See [notes](My%20Notes.md).' 'My Notes.md' '# Notes'
run_case "a repository-root link from a subdirectory passes" 0 \
  sub/README.md 'See [guide](/GUIDE.md).' GUIDE.md '# Guide'
run_case "a broken repository-root link fails" 1 \
  sub/README.md 'See [gone](/GONE.md).' sub/GONE.md '# not the root one'

# --- gitignored targets (sub-repositories of a workspace, absent in CI) --------

run_case "a link into a gitignored directory passes" 0 \
  .gitignore 'sub-repo/' README.md 'See [api](sub-repo/docs/API.md).'
run_case "a link to the gitignored directory itself passes" 0 \
  .gitignore 'sub-repo/' README.md 'See [the repo](./sub-repo).'
run_case "a link to a gitignored file passes" 0 \
  .gitignore 'local-notes.md' README.md 'See [notes](local-notes.md).'
run_case "a broken link beside an ignored one still fails" 1 \
  .gitignore 'sub-repo/' README.md 'See [api](sub-repo/API.md) and [gone](GONE.md).'
run_case "a link into a directory only named like the ignored one fails" 1 \
  .gitignore '/sub-repo/' docs-src/README.md 'See [api](sub-repo/API.md).'

# --- code is not a link ---------------------------------------------------------

run_case "link-shaped code in a backtick fence passes" 0 \
  README.md $'```js\nconst x = factories[name](getLayer, opts);\n```'
run_case "link-shaped code in a tilde fence passes" 0 \
  README.md $'~~~\nfactories[name](getLayer)\n~~~'
run_case "an indented fence inside a list item passes" 0 \
  README.md $'- step\n   ```\n   a[i](b)\n   ```'
run_case "a backtick line inside a tilde fence does not close it" 0 \
  README.md $'~~~\n```\na[i](b)\n~~~'
run_case "a broken link after the fence closes still fails" 1 \
  README.md $'```\na[i](b)\n```\nSee [gone](GONE.md).'
run_case "an unclosed fence runs to the end of the file" 0 \
  README.md $'```\na[i](b)'
# shellcheck disable=SC2016  # literal backticks are the test input, not an expansion
run_case "link-shaped code in an inline span passes" 0 \
  README.md 'Call `factories[name](getLayer)` once.'
# shellcheck disable=SC2016  # literal backticks are the test input, not an expansion
run_case "a broken link beside an inline span still fails" 1 \
  README.md 'Call `f[a](b)` then read [gone](GONE.md).'

summary check-md-links-test
