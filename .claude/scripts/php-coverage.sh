#!/usr/bin/env bash
# Coverage of PHP files by their related tests only (src/X/Foo.php -> tests/X/FooTest.php).
# Usage: .claude/scripts/php-coverage.sh backend/src/X/Foo.php [...]
# Runs from any directory, but paths are relative to the repo root (or to backend/).
# Prints, for each file, the covered lines and the numbers of the uncovered ones, to compare
# with `git diff`. Only the related tests count: a file mostly tested elsewhere looks less
# covered than it is.
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd)
dc=(docker compose -f "$root/deployment/docker/docker-compose.yml")

[ $# -gt 0 ] || { echo "usage: $0 backend/src/X/Foo.php [...]" >&2; exit 2; }

files=() classes=()
for arg in "$@"; do
  f=${arg#backend/}
  case $f in src/*.php) ;; *) echo "skipped (not in backend/src): $arg" >&2; continue ;; esac
  t="tests/${f#src/}"; t="${t%.php}Test.php"
  if [ ! -f "$root/backend/$t" ]; then echo "no related test for $f ($t missing)" >&2; continue; fi
  files+=("$f")
  c="App\\Tests\\${t#tests/}"; c="${c%.php}"; classes+=("${c//\//\\}")
done
[ ${#files[@]} -gt 0 ] || exit 1

# the test env has no debug, so routes and services are not recompiled on their own; clear every
# time, since the script does not know what changed (the Stop hook clears only when config/ or src/ did)
"${dc[@]}" exec -T backend bin/console cache:clear -e test >/dev/null \
  || { echo "cache:clear -e test failed" >&2; exit 1; }

# also on failure, so no stale report stays in the container
trap '"${dc[@]}" exec -T backend rm -f /tmp/php-coverage.xml' EXIT

# PHPUnit only takes one path: filter by class, like the Stop hook
filter=$(IFS='|'; echo "/^(${classes[*]//\\/\\\\})::/")
# quiet when green; on failure the whole output, since PHPUnit prints the details before its summary
# (a single deprecation from project code fails the run: SYMFONY_DEPRECATIONS_HELPER=max[self]=0)
if ! out=$("${dc[@]}" exec -T backend bin/phpunit \
  --coverage-clover /tmp/php-coverage.xml --filter "$filter" 2>&1); then
  printf '%s\n' "$out" >&2
  echo "the related tests fail: no coverage computed" >&2
  exit 1
fi

"${dc[@]}" exec -T backend php -- /tmp/php-coverage.xml "${files[@]}" <<'PHP'
<?php
[, $clover] = $argv;
$xml = simplexml_load_file($clover);
foreach (array_slice($argv, 2) as $file) {
    $nodes = $xml->xpath(sprintf('//file[@name="/var/www/html/%s"]', $file));
    if (!$nodes) {
        echo "$file: not in the report\n";
        continue;
    }
    $uncovered = [];
    foreach ($nodes[0]->line as $line) {
        if ('stmt' === (string) $line['type'] && 0 === (int) $line['count']) {
            $uncovered[] = (int) $line['num'];
        }
    }
    // 76,77,78,80 -> 76-78,80
    $ranges = [];
    foreach ($uncovered as $n) {
        $last = array_key_last($ranges);
        if (null !== $last && $ranges[$last][1] === $n - 1) {
            $ranges[$last][1] = $n;
        } else {
            $ranges[] = [$n, $n];
        }
    }
    $m = $nodes[0]->metrics;
    printf("%s: %d/%d lines covered; uncovered: %s\n", $file, $m['coveredstatements'], $m['statements'],
        $ranges ? implode(',', array_map(fn ($r) => $r[0] === $r[1] ? $r[0] : "$r[0]-$r[1]", $ranges)) : 'none');
}
PHP
