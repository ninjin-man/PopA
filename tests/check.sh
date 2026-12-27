#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p qa/automated
sha256sum index.html >qa/automated/source.sha256
: >qa/automated/status.txt
for t in render walk gameplay jars base recovery expedition abyss-rules regression; do
  MODE=trail,artisan,snares,daily,deep,abyss N=${N:-40} node tests/"$t".cjs >qa/automated/"$t".txt 2>&1 || { tail -20 qa/automated/"$t".txt; exit 1; }
  echo "$t OK" | tee -a qa/automated/status.txt
done
python3 tests/jsc.py >qa/automated/jsc.txt
echo "JavaScriptCore OK" | tee -a qa/automated/status.txt
sha256sum -c qa/automated/source.sha256
