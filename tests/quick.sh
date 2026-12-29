#!/bin/bash
# The quick checks: syntax of every script, then the unit tests. The Checks
# workflow runs this same file. Every check runs; exit 1 when any failed.
set -u
cd "$(dirname "$0")/.." || exit 1
failed=0

check() { # check <name> <command...>
  local name=$1 start=$SECONDS result=PASS out
  shift
  out=$("$@" 2>&1) || { result=FAIL; failed=1; }
  printf '%s  %s  %ss\n' "$result" "$name" "$((SECONDS - start))"
  [ "$result" = PASS ] || printf '%s\n' "$out"
}

# node --check reads only the first file it is given, so call it once per file.
syntax() {
  local file bad=0
  for file in js/*.js; do node --check "$file" || bad=1; done
  return $bad
}

check "syntax" syntax
check "unit tests" npm test
exit $failed
