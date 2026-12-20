#!/usr/bin/env bash
# Runs the Restful-Booker performance test in non-GUI mode and creates the HTML report.
# Usage: ./run-test.sh                         (settings from config/test.properties)
#        ./run-test.sh -Jthreads=5 -Jduration=60   (override any setting)
set -euo pipefail
cd "$(dirname "$0")"

JMETER="${JMETER_HOME:+$JMETER_HOME/bin/}jmeter"
command -v "$JMETER" >/dev/null 2>&1 || { echo "JMeter not found. Set JMETER_HOME or add jmeter to PATH."; exit 1; }

OUT="results/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$OUT"
echo "Running test... results will be in $OUT"

"$JMETER" -n \
  -t test-plans/restful-booker.jmx \
  -q config/test.properties \
  -l "$OUT/results.jtl" \
  -j "$OUT/jmeter.log" \
  -e -o "$OUT/html-report" "$@"

echo "Done. Report: $OUT/html-report/index.html"
