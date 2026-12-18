#!/usr/bin/env bash
# usage: doctor.sh <folder-video> <CompId>   -> cek repo ini lengkap (dunia 3D, karakter, input video) SEBELUM render. Gagal = berhenti.
set -uo pipefail
V="02-videos/$1"; C="$2"; ERR=0
bad() { echo "GAGAL: $*"; ERR=1; }
ok() { echo "ok: $*"; }
# 1) dunia 3D + mesin karakter harus ada (kalau repo masih pack lama, latar jatuh ke 2D / build gagal)
for f in real-env real-build real-flora real-ground real-interior cine shots kit toon props extra minimarket toko world colliders; do
  { [ -f engine/src/style/$f.ts ] || [ -f engine/src/style/$f.tsx ]; } || bad "engine/src/style/$f.ts(x) tidak ada -> pack di repo ini lama/tidak lengkap"
done
for f in puppet.ts acting.ts characters.ts; do [ -f engine/src/style/$f ] || bad "engine/src/style/$f tidak ada"; done
grep -q "faceTurn" engine/src/style/puppet.ts && ok "puppet.ts punya faceTurn" || bad "puppet.ts versi lama (tanpa faceTurn)"
grep -q "KARAKTER_VERSI" engine/src/style/characters.ts && ok "characters.ts $(grep -m1 KARAKTER_VERSI engine/src/style/characters.ts | sed 's/.*\"\(.*\)\".*/v\1/')" || bad "characters.ts tanpa KARAKTER_VERSI"
grep -q "export const CHAR" engine/src/style/characters.ts && ok "library karakter CHAR ada" || bad "characters.ts tanpa CHAR"
# 2) input video
for f in voice.mp3 words.json script.json; do [ -f "$V/$f" ] || bad "$V/$f tidak ada"; done
if [ -f "$V/words.json" ] && [ -f "$V/script.json" ]; then
  python3 - "$V" <<'PY' || ERR=1
import json, sys
v = sys.argv[1]; w = json.load(open(f"{v}/words.json")); s = json.load(open(f"{v}/script.json"))
if len(w) != len(s): print(f"GAGAL: words.json {len(w)} != script.json {len(s)}"); sys.exit(1)
print(f"ok: {len(w)} kata, akhir {w[-1]['end']}s")
PY
fi
# 3) composition terdaftar
F=$(grep -l "id: \"$C\"" engine/src/videos/*.tsx 2>/dev/null | head -1)
[ -n "$F" ] && ok "composition $C = $F" || bad "composition $C tidak ditemukan di engine/src/videos/"
# 4) three.js
node -e "const v=require('./engine/node_modules/three/package.json').version; if(v!=='0.187.0'){console.log('GAGAL: three '+v+' (harus 0.187.0)');process.exit(1)} console.log('ok: three '+v)" 2>/dev/null || { [ -d engine/node_modules/three ] && bad "three.js bukan 0.187.0"; }
[ "$ERR" = 0 ] && echo "DOCTOR OK" || { echo "DOCTOR GAGAL"; exit 1; }
