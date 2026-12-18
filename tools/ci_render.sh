#!/usr/bin/env bash
# Runner lokal sekuensial memakai tahap yang sama dengan workflow GitHub.
# usage: bash tools/ci_render.sh <folder-video> <CompId>    opsional: CHUNKS=4  FRAME_RANGE="a-b" (tes cepat)
set -euo pipefail
V="$1"; C="$2"; N="${CHUNKS:-1}"; ROOT="$(pwd)"
bash tools/ci/stage_inputs.sh "$V"; bash tools/ci/prepare_audio.sh "$V" out/audio
cd engine; [ -d node_modules ] || npm ci --no-audit --no-fund
for ((i=0;i<N;i++)); do node scripts/render_chunk.mjs "$C" "$i" "$N" "$ROOT/out/chunks/chunk-$i.mp4"; done
cd "$ROOT"; bash tools/ci/assemble.sh "$V" out/chunks out/audio/mix.wav out
