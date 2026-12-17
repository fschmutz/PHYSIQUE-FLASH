# Support

Where to take a question, in the order that gets you an answer fastest.

## 1. Read the wiki

The [wiki](../../wiki) is the source of truth for how this repository works,
written as code under [`wiki/`](wiki/Home.md).
[Getting Started](../../wiki/Getting-Started) covers setup end to end, and it is where the non-obvious steps are written down:
the two manual steps the wiki sync needs, and why a ruleset does not apply
itself.

## 2. Search the issues

Including closed ones. Most "why does this not work" questions here have been
asked once already, and the answer is in the thread that closed it.

## 3. Open an issue

| You have                                             | Use                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| Something behaves differently from the documentation | [Bug report](../../issues/new?template=bug.yml)             |
| A capability that is missing                         | [Feature request](../../issues/new?template=feature.yml)    |
| A page that is wrong, missing, or unclear            | [Documentation problem](../../issues/new?template=docs.yml) |

Blank issues are disabled. The forms ask for the things a triager would have to
ask for anyway, and a filled form is usually answered the same day.

## Not here: security

**Never report a vulnerability in an issue.** Issues are readable by everyone
with access to this repository, which defeats the point of reporting privately.

Use the Security tab → _Report a vulnerability_ on a public repository, or
contact the repository owner (`.github/CODEOWNERS`) privately.
[SECURITY.md](SECURITY.md) has the full path and what to expect.

The same goes for anything that is itself sensitive: a leaked credential, an
access grant that should not exist, a private repository that turned up
somewhere public. Contact the owner privately, do not file.

## Response expectations

This is an internal repository maintained alongside other work. There
is no SLA. A security report is acknowledged within two business days; anything
else is answered when an owner gets to it.

If something is blocking you right now, say so in the first line of the issue
rather than at the bottom.
