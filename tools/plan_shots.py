#!/usr/bin/env python3
"""plan_shots.py <folder-video> [--sets toko,kios,rumah,masjidLuar,masjidDalam] [--acts 5] [--max 5]   (v22)
Memecah naskah (words.json + script.json dari pengguna) menjadi 4-5 BABAK (lokasi/set berbeda) dan SHOT ≤ --max detik (default 5; aturan CLAUDE.md).
Tiap shot dapat preset kamera `shot.*` yang lolos tools/ci/check_camera.py (variasi, tidak berurutan sama, 1 hold, ada close-up, sudut non-frontal, gerak lateral).
Keluaran di 02-videos/<nama>/: PLAN-shots.md (tabel untuk disalin ke PLAN.md), shots.json.
Ini rencana irama & kamera saja: ide visual per adegan tetap dibuat per CREATIVE-FREEDOM.md (3 ide -> pilih satu)."""
import sys, json, math, os, argparse, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--sets", default="toko,kios,rumah,masjidLuar,masjidDalam"); ap.add_argument("--acts", type=int, default=5); ap.add_argument("--max", type=float, default=5.0)
a = ap.parse_args(); V = f"02-videos/{a.video}"
words = json.load(open(f"{V}/words.json")); sp = f"{V}/script.json"; tok = json.load(open(sp)) if os.path.exists(sp) else [w["word"] for w in words]
if len(tok) != len(words): print(f"PERINGATAN: script.json {len(tok)} token != words.json {len(words)} kata; pakai kata dari words.json"); tok = [w["word"] for w in words]
dur = words[-1]["end"] + 0.4
vp = f"{V}/voice.mp3"
if os.path.exists(vp):
    try: dur = max(dur, float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vp])))
    except Exception: pass
n = len(words); END = re.compile(r"[.!?…]$"); CLA = re.compile(r"[,;:]$")
# --- kalimat ---
sents = []; i0 = 0
for i in range(n):
    if END.search(str(tok[i])) or i == n - 1: sents.append((i0, i)); i0 = i + 1
nact = max(2, min(a.acts, len(sents))); FR = {5: [0, .10, .36, .64, .86, 1], 4: [0, .12, .50, .82, 1], 3: [0, .15, .75, 1], 2: [0, .8, 1]}[nact if nact in (2, 3, 4, 5) else 5]
bounds = [0]
for f in FR[1:-1]:
    tg = f * dur; k = min(range(len(sents)), key=lambda s: abs(words[sents[s][0]]["start"] - tg))
    bounds.append(max(k, bounds[-1] + 1))
bounds.append(len(sents)); bounds = [min(b, len(sents)) for b in bounds]
ROLE = {5: ["hook", "setup", "escalate", "twist", "close"], 4: ["hook", "escalate", "twist", "close"], 3: ["hook", "escalate", "close"], 2: ["hook", "close"]}[nact if nact in (2, 3, 4, 5) else 5]
LIGHT = {"hook": "cool", "setup": "warm", "escalate": "tense", "twist": "dusk", "close": "warm"}   # color script: mood cahaya <Diorama mood=...> per babak
MOOD = {"hook": "mystery", "setup": "warm", "escalate": "tense", "twist": "tense", "close": "resolve"}
CAMS = {"hook": ["push", "close", "low", "dutch"], "setup": ["pan", "track", "orbit", "ots", "pull", "rack"], "escalate": ["dutch", "low", "rack", "push", "whip", "orbit360", "high", "insert"], "twist": ["insert", "whip", "plunge", "close", "dutch", "push", "low"], "close": ["pull", "crane", "orbit", "follow", "drone", "hold"]}
sets = [s for s in a.sets.split(",") if s]
acts = []; shots = []
for ai in range(len(ROLE)):
    ss = sents[bounds[ai]:bounds[ai + 1]]
    if not ss: continue
    t0 = 0.0 if not acts else words[ss[0][0]]["start"]
    acts.append({"name": ROLE[ai], "set": sets[ai % len(sets)], "mood": MOOD[ROLE[ai]], "light": LIGHT[ROLE[ai]], "t0": round(t0, 3), "sent": ss})
for ai, ac in enumerate(acts): ac["t1"] = round(acts[ai + 1]["t0"] if ai + 1 < len(acts) else dur, 3)
for ai, ac in enumerate(acts):
    for (s0, s1) in ac["sent"]:
        ts = (0.0 if (not shots and s0 == 0) else words[s0]["start"]); te = words[s1 + 1]["start"] if s1 + 1 < n else dur
        if s1 + 1 < n and ai + 1 < len(acts) and s1 + 1 == acts[ai + 1]["sent"][0][0]: te = acts[ai + 1]["t0"]
        L = te - ts; k = max(1, math.ceil(L / a.max - 1e-6)); cuts = [ts]
        for j in range(1, k):
            tg = ts + L * j / k; best = min(range(s0, s1 + 1), key=lambda w: abs(words[w]["start"] - tg) - (0.35 if w > 0 and CLA.search(str(tok[w - 1])) else 0))
            c = words[best]["start"]
            if c - cuts[-1] >= 0.8 and te - c >= 0.8: cuts.append(c)
            elif tg - cuts[-1] >= 0.8 and te - tg >= 0.8: cuts.append(tg)   # tidak ada batas kata yang cocok (mis. jeda/ekor panjang) -> potong di waktu rata
        cuts.append(te)
        for j in range(len(cuts) - 1):
            w0 = next((w for w in range(s0, s1 + 1) if words[w]["start"] >= cuts[j] - 1e-6), s0); w1 = max([w for w in range(s0, s1 + 1) if words[w]["start"] < cuts[j + 1] - 1e-6] or [w0])
            shots.append({"t0": round(cuts[j], 3), "t1": round(cuts[j + 1], 3), "act": ai, "text": " ".join(str(x) for x in tok[w0:w1 + 1])})
# gabung shot < 1.0 dtk ke tetangga bila total masih ≤ max + 0.4
i = 0
while i < len(shots):
    s = shots[i]
    if s["t1"] - s["t0"] < 1.0 and len(shots) > 1:
        j = i - 1 if i > 0 and shots[i - 1]["act"] == s["act"] else (i + 1 if i + 1 < len(shots) and shots[i + 1]["act"] == s["act"] else None)
        if j is not None and abs(shots[j]["t1"] - shots[j]["t0"]) + (s["t1"] - s["t0"]) <= a.max + 0.4:
            lo, hi = (j, i) if j < i else (i, j); shots[lo]["t1"] = shots[hi]["t1"]; shots[lo]["text"] += " " + shots[hi]["text"]; del shots[hi]; i = max(0, lo - 1); continue
    i += 1
N = len(shots); cap = max(2, (N + 3) // 4); use = {}; prev = None
for k, s in enumerate(shots):
    role = acts[s["act"]]["name"]; opts = [c for c in CAMS[role] if c != prev and use.get(c, 0) < cap and (c != "hold" or (k == N - 1 and not use.get("hold")))]
    if not opts: opts = [c for c in sum(CAMS.values(), []) if c != prev and use.get(c, 0) < cap and c != "hold"]
    c = min(opts, key=lambda c: (use.get(c, 0), CAMS[role].index(c) if c in CAMS[role] else 99)); s["cam"] = c; s["set"] = acts[s["act"]]["set"]; use[c] = use.get(c, 0) + 1; prev = c
kinds = [s["cam"] for s in shots]; errs = []
def swap(want):
    for k, s in enumerate(shots):
        if s["cam"] not in ("hold",) and use.get(s["cam"], 0) > 1 and (k == 0 or shots[k - 1]["cam"] != want) and (k + 1 >= N or shots[k + 1]["cam"] != want):
            use[s["cam"]] -= 1; s["cam"] = want; use[want] = use.get(want, 0) + 1; return True
    return False
if N >= 8:
    if not set(kinds) & {"close", "insert"}: swap("close")
    if not set(kinds) & {"low", "high", "dutch", "orbit", "crane"}: swap("low")
    if not set(kinds) & {"pan", "track", "whip", "rack"}: swap("rack")
kinds = [s["cam"] for s in shots]
if N >= 4:
    need = min(6, (N + 1) // 2)
    if len(set(kinds)) < need: errs.append(f"variasi {len(set(kinds))} < {need}")
    if any(kinds[i] == kinds[i - 1] for i in range(1, N)): errs.append("ada dua shot berurutan dengan gerak sama")
    if max(kinds.count(x) for x in set(kinds)) > cap: errs.append("satu jenis gerak terlalu sering")
    if kinds.count("hold") > 1: errs.append("hold > 1")
if N >= 8:
    if not set(kinds) & {"close", "insert"}: errs.append("tanpa close")
    if not set(kinds) & {"low", "high", "dutch", "orbit", "crane"}: errs.append("tanpa sudut non-frontal")
    if not set(kinds) & {"pan", "track", "whip", "rack"}: errs.append("tanpa gerak lateral")
for k, s in enumerate(shots, 1): s["n"] = k
out = {"duration": round(dur, 3), "acts": [{k: v for k, v in ac.items() if k != "sent"} for ac in acts], "shots": shots}
json.dump(out, open(f"{V}/shots.json", "w"), indent=1, ensure_ascii=False)
L = [f"# PLAN-shots — {a.video}", f"Durasi VO {dur:.1f} dtk · {len(acts)} babak · {N} shot · rata-rata {sum(s['t1']-s['t0'] for s in shots)/N:.2f} dtk · terpanjang {max(s['t1']-s['t0'] for s in shots):.2f} dtk (batas {a.max})", "", "## Babak", "| # | Peran | Set (lokasi) | Waktu | Mood | Cahaya <Diorama mood> |", "|---|---|---|---|---|---|"]
for ai, ac in enumerate(acts): L.append(f"| {ai+1} | {ac['name']} | {ac['set']} | {ac['t0']:.1f}–{ac['t1']:.1f} | {ac['mood']} | {ac['light']} |")
L += ["", "## Shot", "| # | Waktu | Dtk | Babak | Set | Kamera | Kata |", "|---|---|---|---|---|---|---|"]
for s in shots: L.append(f"| {s['n']} | {s['t0']:.2f}–{s['t1']:.2f} | {s['t1']-s['t0']:.1f} | {acts[s['act']]['name']} | {s['set']} | `shot.{s['cam']}({s['t0']:.2f}, {s['t1']:.2f}{", {x,y,z}" if s['cam']=="insert" else ""})` | {s['text'][:60]} |")
L += ["", "Pakai: `<Cam t={t} set=\"<set>\" keys={shot.<cam>(a, b, {...})} />` (set = penjaga tabrakan kamera, style/colliders.ts). Cahaya per babak (color script): `<Diorama mood=\"<cahaya>\">`; `shot.insert` = close-up makro benda bukti (isi {x,y,z} benda, pasang `<Dof focus=…>`)."]
open(f"{V}/PLAN-shots.md", "w").write("\n".join(L) + "\n")
print(f"plan_shots: {N} shot, {len(acts)} babak, rata-rata {sum(s['t1']-s['t0'] for s in shots)/N:.2f} dtk, maks {max(s['t1']-s['t0'] for s in shots):.2f} dtk; jenis kamera: " + " ".join(f"{k}x{kinds.count(k)}" for k in sorted(set(kinds))))
print("check_camera-setara:", "OK" if not errs else "GAGAL " + "; ".join(errs))
