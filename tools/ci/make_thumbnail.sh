#!/usr/bin/env bash
# usage: bash tools/ci/make_thumbnail.sh <folder-video> <CompId> <frame> ["Judul maks 6 kata"] [out=out/deliver/thumbnail.png]
#   <folder-video> = 02-videos/<nama>  (berisi naskah.md berformat "Judul: ..." lalu "Naskah: ...").
#   Judul: argumen ke-4 (bila diisi) > baris "Judul:" di naskah.md > TIDAK ADA -> skrip berhenti (rc 3); buat judul maks 6 kata sendiri lalu jalankan ulang.
#   Posisi judul: THUMB_POS=top (default) | bottom (pilih sisi yang tidak menutupi wajah karakter).
set -euo pipefail
D="$1"; C="$2"; F="$3"; T="${4:-}"; O="${5:-out/deliver/thumbnail.png}"
[ -f "engine/src/videos/$C.tsx" ] || { echo "ERROR: engine/src/videos/$C.tsx belum ada"; exit 1; }
if [ -z "$T" ] && [ -f "$D/naskah.md" ]; then
  T="$(sed -n -E 's/^[[:space:]]*[Jj][Uu][Dd][Uu][Ll][[:space:]]*:[[:space:]]*//p' "$D/naskah.md" | head -1 | tr -d '\r' | sed -E 's/[[:space:]]+$//')"
fi
if [ -z "$T" ]; then echo "ERROR: tidak ada judul (naskah.md tanpa 'Judul:'). Buat judul maks 6 kata lalu: bash tools/ci/make_thumbnail.sh $D $C $F \"Judul Anda\"" >&2; exit 3; fi
N=$(echo "$T" | wc -w); [ "$N" -le 6 ] || echo "PERINGATAN: judul $N kata, hanya 6 kata pertama dipakai ('$T')" >&2
[ -f .gl-flag ] || echo swangle > .gl-flag
node engine/scripts/thumbnail.mjs engine "$C" "$F" "$O" "$T" "${THUMB_POS:-top}"
