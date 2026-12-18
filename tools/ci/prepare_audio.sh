#!/usr/bin/env bash
# usage: prepare_audio.sh <folder-video> [outDir=out] -> outDir/mix.wav
# AUDIO = VO SAJA. Tanpa BGM, tanpa SFX (keputusan pengguna 17 Des 2026).
# VO dinormalisasi loudnorm -14 LUFS, true peak <= -2,1 dBTP.
set -euo pipefail
V="02-videos/$1"; O="${2:-out}"; mkdir -p "$O"
[ -f "$V/voice.mp3" ] || { echo "ERROR: taruh voice.mp3 di $V/"; exit 1; }
ffmpeg -y -v error -i "$V/voice.mp3" -af loudnorm=I=-14:TP=-2.1:LRA=11 -ar 48000 -ac 1 "$O/mix.wav"
