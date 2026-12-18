#!/usr/bin/env python3
"""usage: python3 tools/ci/check_camera.py <CompId>   (dijalankan otomatis oleh make_deliverables.sh)
Menolak video dengan kamera monoton. Tiap <Cam> wajib memakai preset `shot.*` (engine/src/style/shots.tsx) dan variasi antar adegan dicek.
Kamera manual yang disengaja: beri komentar `// cam:ok <alasan>` di baris yang sama atau baris sebelumnya.
Lewati (tidak disarankan): CAM_CHECK=off"""
import re, sys, os
if os.environ.get("CAM_CHECK") == "off": print("check_camera: DILEWATI (CAM_CHECK=off)"); sys.exit(0)
C = sys.argv[1]; path = f"engine/src/videos/{C}.tsx"; src = open(path, encoding="utf-8").read(); lines = src.split("\n")
code = "\n".join(l for l in lines if not l.strip().startswith("//"))
cams = []  # (baris, jenis) hanya untuk <Cam> dengan array literal (kamera manual)
for m in re.finditer(r"<Cam\b(.*?)/>", src, re.S):
    ln = src.count("\n", 0, m.start()); ctx = "\n".join(lines[max(0, ln - 1): ln + 1]); body = m.group(1)
    if "shot." in body: continue
    if re.search(r"keys=\{\s*\[", body): cams.append((ln + 1, "manual-ok" if "cam:ok" in ctx else "RAW"))
shots = re.findall(r"\bshot\.(\w+)\(", code)          # urutan kemunculan = urutan adegan
cams = [(0, k) for k in shots] + cams; N = len(cams); errs = []; warns = []
print(f"check_camera: {C}: {N} kamera -> " + " ".join(k for _, k in cams))
if N == 0: errs.append("tidak ada gerak kamera ditemukan (pakai shot.* dari style/shots.tsx)")
for ln, k in cams:
    if k == "RAW": errs.append(f"baris {ln}: <Cam> manual tanpa preset. Pakai shot.push/pull/pan/track/low/high/orbit/close/whip/rack/dutch/crane (atau tambah `// cam:ok alasan`)")
kinds = [k for _, k in cams if k not in ("RAW", "manual-ok")]
if N >= 4:
    need = min(6, (N + 1) // 2)
    if len(set(kinds)) < need: errs.append(f"variasi kurang: {len(set(kinds))} jenis gerak, minimal {need} untuk {N} adegan")
    for i in range(1, len(cams)):
        if cams[i][1] == cams[i - 1][1] and cams[i][1] not in ("RAW",): errs.append(f"adegan ke-{i + 1}: gerak '{cams[i][1]}' sama dengan adegan sebelumnya (beda adegan = beda gerak)")
    top = max((kinds.count(k) for k in set(kinds)), default=0)
    if top > max(2, (N + 3) // 4): errs.append(f"satu jenis gerak dipakai {top}x (maks {max(2, (N + 3) // 4)}x dari {N} adegan)")
    if kinds.count("hold") > 1: errs.append("shot.hold dipakai lebih dari 1x (hanya untuk satu jeda emosional)")
if N >= 8:
    if not set(kinds) & {"close", "insert"}: errs.append("tidak ada shot.close (close-up wajah untuk momen emosi)")
    if not set(kinds) & {"low", "high", "dutch", "orbit", "crane"}: errs.append("tidak ada sudut non-frontal (low/high/dutch/orbit/crane)")
    if not set(kinds) & {"pan", "track", "whip", "rack"}: errs.append("tidak ada gerak lateral (pan/track/whip/rack)")
if "HudTag" not in src and re.search(r"<(Tag|Txt)\b[^>]*p=\{\[[^\]]*,\s*(3\.[9]|[4-9])", src): warns.append("plat teks diletakkan di koordinat dunia; kamera bergerak bisa memotongnya -> pakai <HudTag> (shots.tsx)")
for w in warns: print("  PERINGATAN:", w)
if errs:
    print("check_camera: GAGAL"); [print("  -", e) for e in errs]; print("  Baca CLAUDE.md."); sys.exit(1)
print("check_camera: OK")
