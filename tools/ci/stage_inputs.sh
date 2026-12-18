#!/usr/bin/env bash
# usage: stage_inputs.sh <folder-video>   -> salin words.json + script.json milik video itu ke engine/public/
set -euo pipefail
V="02-videos/$1"
[ -f "$V/words.json" ] && [ -f "$V/script.json" ] || { echo "ERROR: $V/words.json + script.json belum ada"; exit 1; }
cp "$V/words.json" "$V/script.json" engine/public/ && echo "inputs OK: $1"
