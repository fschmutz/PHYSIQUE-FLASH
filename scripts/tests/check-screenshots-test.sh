#!/usr/bin/env bash
#
# check-screenshots-test.sh: the cases scripts/check-screenshots.sh has to
# catch, and the ones it has to leave alone.
#
# Plain bash, on the shared harness scripts/tests/lib.sh. Each case builds a
# throwaway repository holding a copy of the checks, a README and a few
# images, runs the check there, and asserts the exit status. The case that
# matters is the mixed fence: a ``` line inside a ~~~ block does not close it,
# so prose after the block is still read (the rule is scripts/lib/prose.sh,
# shared with check-md-links.sh and check-doc-surface.sh).
#
#   scripts/tests/check-screenshots-test.sh
#
# Exit 0 when every case holds, 1 otherwise.
#
set -uo pipefail

cd "$(dirname "$0")/../.." || exit 1

readonly SCRIPT="scripts/check-screenshots.sh"

# shellcheck source=lib.sh
. scripts/tests/lib.sh

# run_case NAME WANT_STATUS PATH CONTENT [PATH CONTENT]...
run_case() { run_in_repo "${SCRIPT}" "$@"; }

readonly SHOT="docs/screenshots/home.png"
readonly README_OK=$'# Repo\n\n## Screenshots\n\n![The home page](docs/screenshots/home.png)'

# --- the README section -----------------------------------------------------------

run_case "a section with a referenced image passes" 0 \
  README.md "${README_OK}" "${SHOT}" 'png'
run_case "no Screenshots section fails" 1 \
  README.md '# Repo' "${SHOT}" 'png'
run_case "an image with empty alt text fails" 1 \
  README.md $'## Screenshots\n\n![](docs/screenshots/home.png)' "${SHOT}" 'png'
run_case "an orphan image fails" 1 \
  README.md "${README_OK}" "${SHOT}" 'png' docs/screenshots/other.png 'png'
run_case "a reference to a missing image fails" 1 \
  README.md "${README_OK}"$'\n\nSee docs/screenshots/missing.png too.' "${SHOT}" 'png'
run_case "a declared exemption passes" 0 \
  README.md '# Repo' .github/screenshots-exempt 'a pure library: nothing to show'
run_case "an exemption with no reason fails" 1 \
  README.md '# Repo' .github/screenshots-exempt '# only a comment'

# --- code is not a reference --------------------------------------------------------

run_case "a missing image inside a fence is code" 0 \
  README.md "${README_OK}"$'\n\n```\ndocs/screenshots/missing.png\n```' "${SHOT}" 'png'
run_case "a missing image in an inline code span is code" 0 \
  README.md "${README_OK}"$'\n\nName it `docs/screenshots/missing.png`.' "${SHOT}" 'png'
run_case "a backtick line inside a tilde fence does not close it" 1 \
  README.md "${README_OK}"$'\n\n~~~\n```\n~~~\nsee docs/screenshots/missing.png' "${SHOT}" 'png'
run_case "a missing image after the fence closes still fails" 1 \
  README.md "${README_OK}"$'\n\n```\ncode\n```\nsee docs/screenshots/missing.png' "${SHOT}" 'png'
run_case "a Screenshots heading inside a fence is not the section" 1 \
  README.md $'```\n## Screenshots\n\n![The home page](docs/screenshots/home.png)\n```' "${SHOT}" 'png'

summary check-screenshots-test
