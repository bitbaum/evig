#!/usr/bin/env bash
# True when a commit subject carries GitHub's squash-merge marker `(#N)`.
#
# The merge-to-live fast gate keys off the SUBJECT, not the full message: a
# revert body or a follow-up note can mention `(#123)` without being the squash
# of a pull request that already ran the full suite.
set -euo pipefail
subject=${1:-}
if [ -z "$subject" ]; then
  subject=$(git log -1 --format=%s)
fi
printf '%s\n' "$subject" | grep -Eq '\(#[0-9]+\)'
