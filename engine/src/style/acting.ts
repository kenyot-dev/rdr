// acting.ts (v22) — perpustakaan akting: gestur tangan siap pakai + jalur mood bertopeng kedip.
// Pakai: pose={{ mood: "smile", ...gesture("wave", sec, 2.0, 1.6) }}  (sec = detik global, mulai 2.0 dtk, durasi 1.6 dtk)
// Gestur memakai IK tangan (armR/armL, satuan tinggi-puppet) yang SUDAH dipotong ke jangkauan lengan, jadi lengan tidak pernah memanjang.
// Tiap gestur punya antisipasi (turun sedikit) -> naik -> tahan -> turun halus. Gestur tak simetris: side=-1 memakai tangan kiri layar.
import type { Pose, Mood } from "./puppet";

export type GestureName = "wave" | "scratchHead" | "chin" | "clap" | "thumbsUp" | "hips" | "facepalm" | "explain" | "shush" | "pleading" | "idea" | "gasp" | "hugSelf";
export const GESTURES: GestureName[] = ["wave", "scratchHead", "chin", "clap", "thumbsUp", "hips", "facepalm", "explain", "shush", "pleading", "idea", "gasp", "hugSelf"];
type Out = Omit<Pose, "t">;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (u: number) => u * u * (3 - 2 * u);
/** amplop: antisipasi kecil (turun) -> naik cepat dengan overshoot -> tahan -> turun halus. */
const env = (u: number) => { const up = cl(u / 0.2), dn = cl((1 - u) / 0.16), over = Math.sin(up * Math.PI) * 0.06; return ss(up) * ss(dn) + over * (1 - ss(dn)) - 0.04 * Math.sin(cl(u / 0.1) * Math.PI) * (1 - ss(up)); };
const mirror = (o: Out): Out => { const m: Out = { ...o }; m.armR = o.armL ? [-o.armL[0], o.armL[1]] : undefined; m.armL = o.armR ? [-o.armR[0], o.armR[1]] : undefined; m.armRK = o.armLK; m.armLK = o.armRK; m.handR = o.handL; m.handL = o.handR; if (m.armR === undefined) delete m.armR; if (m.armL === undefined) delete m.armL; if (m.handR === undefined) delete m.handR; if (m.handL === undefined) delete m.handL; if (m.armRK === undefined) delete m.armRK; if (m.armLK === undefined) delete m.armLK; if (o.headTilt !== undefined) m.headTilt = -o.headTilt; if (o.tilt !== undefined) m.tilt = -o.tilt; return m; };

/** gesture(nama, detik-sekarang, mulai, durasi, opsi) -> potongan Pose (kosong di luar jendela waktu). hijab=true: kepala lebih rendah (kerudung). */
export function gesture(name: GestureName, sec: number, t0: number, dur: number, o: { side?: 1 | -1; hijab?: boolean } = {}): Out {
  if (sec < t0 || sec > t0 + dur) return {};
  const u = (sec - t0) / dur, k = cl(env(u), 0, 1.06), s = sec - t0, HY = o.hijab ? 0.545 : 0.60, side = o.side ?? 1;
  let r: Out, sym = false;
  switch (name) {
    case "wave": r = { armR: [0.27 + 0.035 * Math.sin(s * 14), HY - 0.02], armRK: k, headTilt: 0.05 * k }; break;
    case "scratchHead": r = { armR: [0.17 + 0.018 * Math.sin(s * 16), HY + 0.035], armRK: k, headTilt: -0.06 * k, lookX: -0.4 }; break;
    case "chin": r = { armR: [0.05, HY - 0.15], armRK: k, armL: [-0.11, 0.37], armLK: 0.8 * k, headTilt: -0.07 * k }; break;
    case "clap": { const c = (1 + Math.sin(s * 18)) / 2; r = { armR: [0.02 + 0.075 * c, 0.37], armL: [-0.02 - 0.075 * c, 0.37], armRK: k, armLK: k }; sym = true; break; }
    case "thumbsUp": r = { armR: [0.2, 0.50], armRK: k, handR: "thumb" }; break;
    case "hips": r = { armR: [0.17, 0.31], armL: [-0.17, 0.31], armRK: k, armLK: k }; sym = true; break;
    case "facepalm": r = { armR: [0.03, HY - 0.02], armRK: k, hunch: 0.25 * k, headTilt: 0.1 * k }; break;
    case "explain": r = { armR: [0.23 + 0.02 * Math.sin(s * 5), 0.44 + 0.015 * Math.sin(s * 7)], armL: [-0.23 - 0.02 * Math.sin(s * 5 + 1), 0.44 + 0.015 * Math.sin(s * 7 + 2)], armRK: k, armLK: k }; sym = true; break;
    case "shush": r = { armR: [0.03, HY - 0.1], armRK: k, handR: "point", headTilt: 0.04 * k }; break;
    case "pleading": r = { armR: [0.045, 0.47], armL: [-0.045, 0.47], armRK: k, armLK: k, headTilt: 0.09 * k }; sym = true; break;
    case "idea": r = { armR: [0.17, HY + 0.2], armRK: k, handR: "point" }; break;
    case "gasp": r = { armR: [0.04, HY - 0.1], armL: [-0.04, HY - 0.1], armRK: k, armLK: k }; sym = true; break;
    case "hugSelf": r = { armR: [-0.06, 0.37], armL: [0.06, 0.36], armRK: k, armLK: k, hunch: 0.25 * k }; sym = true; break;
  }
  return side < 0 && !sym ? mirror(r) : r;
}

/** Jalur mood: track = [[detik, mood], ...] terurut. Setiap pergantian ditutup kedipan singkat (blink) supaya perubahan ekspresi tidak "pop". Pakai: const m = moodTrack(sec, [[0,"smile"],[3.2,"think"],[5,"grin"]]); pose={{ mood: m.mood, blink: m.blink }}. */
export function moodTrack(sec: number, track: [number, Mood][], blinkLen = 0.15): { mood: Mood; blink: boolean } {
  let mood = track[0][1], blink = false;
  for (let i = 0; i < track.length; i++) { const [t, m] = track[i]; if (sec >= t) mood = m; if (i > 0 && sec >= t - 0.04 && sec < t + blinkLen) blink = true; }
  return { mood, blink };
}
