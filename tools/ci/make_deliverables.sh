#!/usr/bin/env bash
# usage: bash tools/ci/make_deliverables.sh <folder-video> <CompId> [outDir=out/deliver]
#   folder-video = 02-videos/<folder-video>/  (voice.mp3, naskah.md, words.json, script.json, PLAN.md, _ledger.md, contact-sheet.png)
#   CompId       = nama file engine/src/videos/<CompId>.tsx, dan meta.id di dalamnya
# Hasil: <outDir>/github-render.zip  (SELALU)  +  <outDir>/stick3dpack.zip  (HANYA kalau ada prop/style baru atau berubah)
set -euo pipefail
V="$1"; C="$2"; O="${3:-out/deliver}"; P="02-videos/$V"; ROOT="$(pwd)"
for f in voice.mp3 words.json script.json PLAN.md _ledger.md; do [ -f "$P/$f" ] || { echo "ERROR: $P/$f belum ada"; exit 1; }; done
[ -f "engine/src/videos/$C.tsx" ] || { echo "ERROR: engine/src/videos/$C.tsx belum ada"; exit 1; }
grep -q "export const meta" "engine/src/videos/$C.tsx" && grep -q "export default" "engine/src/videos/$C.tsx" || { echo "ERROR: $C.tsx wajib mengekspor meta={id,durationInFrames} dan default (lihat <CompId>.tsx)"; exit 1; }
grep -q "id: \"$C\"" "engine/src/videos/$C.tsx" || { echo "ERROR: meta.id harus \"$C\""; exit 1; }
python3 tools/ci/check_camera.py "$C" || { echo "ERROR: kamera monoton (lihat CLAUDE.md). Perbaiki dulu; melewati: CAM_CHECK=off"; exit 1; }
# v22: pemeriksa tembus dinding/objek (karakter + kamera) — butuh engine/node_modules + Chrome; lewati: CLEAR_CHECK=off
if [ "${CLEAR_CHECK:-on}" != "off" ] && [ -d engine/node_modules ]; then
  node engine/scripts/check_clearance.mjs "$ROOT/engine" "$C" 15 || { echo "ERROR: ada karakter/kamera menembus dinding/objek (lihat daftar [CLEAR] di atas). Pakai <Person set=\"...\"> / <Cam set=\"...\"> atau geser posisi; melewati: CLEAR_CHECK=off"; exit 1; }
fi
python3 - "$P" <<'PY'
import json,sys,glob
p=sys.argv[1]; w=json.load(open(p+'/words.json')); s=json.load(open(p+'/script.json'))
assert len(w)==len(s), f"words.json {len(w)} != script.json {len(s)}"
assert all(w[i]['end']>w[i]['start'] and (i==0 or w[i]['start']>=w[i-1]['end']-1e-6) for i in range(len(w))), "urutan waktu words.json salah"
print("words/script OK:", len(w), "kata")
PY
bash tools/ci/make_manifest.sh > /tmp/_new.manifest
CH=$(python3 - <<'PY'
old={l.split()[1]:l.split()[0] for l in open('tools/ci/style.manifest')}
new={l.split()[1]:l.split()[0] for l in open('/tmp/_new.manifest')}
print(" ".join(sorted(k for k in new if k.startswith('engine/src/style/') and old.get(k)!=new[k])))
PY
)
rm -rf "$O"; mkdir -p "$O"; S="$(mktemp -d)"
# ---------- github-render.zip : overlay di atas pack yang sudah ada di repo ----------
G="$S/gr"; mkdir -p "$G"
for f in .github tools/ci tools/plan_shots.py tools/ci_render.sh engine/scripts/render_chunk.mjs engine/src/Root.tsx engine/scripts/check_clearance.mjs "engine/src/videos/$C.tsx" "$P" README-GITHUB.md .gitignore $CH; do mkdir -p "$G/$(dirname "$f")"; cp -r "$f" "$G/$(dirname "$f")/"; done
(cd "$G" && zip -r -q "$ROOT/$O/github-render.zip" .)
echo "github-render.zip: $(du -h "$O/github-render.zip" | cut -f1)"
# ---------- stick3dpack.zip : pack lengkap terbaru, hanya jika ada prop/style baru ----------
if [ -n "$CH" ]; then
  grep -q "$(basename "$(echo $CH | cut -d' ' -f1)" .tsx)" rules/ACTION-LIBRARY.md 2>/dev/null || echo "PERINGATAN: catat prop baru ($CH) di rules/ACTION-LIBRARY.md"
  K="$S/Stick3D-Pack"; mkdir -p "$K"
  tar cf - --exclude=node_modules --exclude=./out --exclude=.git --exclude=.gl-flag --exclude=ENV-REPORT.md --exclude='./02-videos/*/voice.mp3' . | tar xf - -C "$K"
  (cd "$K" && bash tools/ci/make_manifest.sh > tools/ci/style.manifest) 
  (cd "$S" && zip -r -q "$ROOT/$O/stick3dpack.zip" Stick3D-Pack)
  echo "stick3dpack.zip: $(du -h "$O/stick3dpack.zip" | cut -f1)   (style baru/berubah: $CH)"
else echo "Tidak ada prop/style baru -> stick3dpack.zip TIDAK dibuat."; fi
