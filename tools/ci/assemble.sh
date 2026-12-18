#!/usr/bin/env bash
# usage: assemble.sh <nama> <chunksDir> <mix.wav> <outDir>
# Sambung chunk-*.mp4 (urut index) lalu tempel audio. Kalau jumlah frame tidak cocok, encode ulang (crf 18).
set -euo pipefail
N="$1"; D="$2"; MIX="$3"; O="$4"; mkdir -p "$O"; L="$(mktemp)"
for f in $(ls "$D"/chunk-*.mp4 | sort -V); do echo "file '$(realpath "$f")'" >> "$L"; done
EXP=$(python3 -c "import json,glob; print(sum(json.load(open(f))['frames'] for f in glob.glob('$D/chunk-*.json')))")
ffmpeg -y -v error -f concat -safe 0 -i "$L" -c copy "$O/_joined.mp4"
GOT=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$O/_joined.mp4")
if [ "$GOT" != "$EXP" ]; then echo "frame $GOT != $EXP -> encode ulang"; ffmpeg -y -v error -f concat -safe 0 -i "$L" -c:v libx264 -crf 18 -pix_fmt yuv420p "$O/_joined.mp4"; fi
ffmpeg -y -v error -i "$O/_joined.mp4" -i "$MIX" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$O/$N.mp4"
rm -f "$O/_joined.mp4"; cp "$MIX" "$O/$N-mix.wav"; echo "SELESAI: $O/$N.mp4 ($EXP frame)"
