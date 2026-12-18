// world.ts (v23) — gaya dunia: "toon" (lama: MeshToon + outline tinta) atau "diorama" (PBR, bayangan nyata, tanpa outline tebal; karakter 2D diberi cahaya).
// Primitif di toon.tsx (Box/Cyl/Ball/Surface/BrickWall/Billboard) membaca konteks ini. Pembungkusnya: <Diorama> di cine.tsx. Tanpa pembungkus = toon (kompatibel).
import React from "react";

export type Mood = "warm" | "cool" | "night" | "dusk" | "tense";
export const LIGHT: Record<Mood, { key: string; ki: number; rim: string; ri: number; sky: string; gnd: string; hi: number; fill: string; shade: string; warm: string }> = {
  warm: { key: "#fff0d2", ki: 1.35, rim: "#9ec4ff", ri: 0.75, sky: "#fff4e2", gnd: "#d9b48a", hi: 1.35, fill: "#ffd9a8", shade: "#2a2f66", warm: "#ffe2b0" },
  cool: { key: "#e8f1ff", ki: 1.2, rim: "#ffd9a0", ri: 0.6, sky: "#e6efff", gnd: "#9aa8c8", hi: 1.3, fill: "#a9c4ff", shade: "#1f2c66", warm: "#fff3dc" },
  night: { key: "#aeb9ff", ki: 0.8, rim: "#6f8cff", ri: 1.0, sky: "#5a6296", gnd: "#2b2f55", hi: 0.95, fill: "#7a6aff", shade: "#0c1038", warm: "#9fb0ff" },
  dusk: { key: "#ffb36b", ki: 1.3, rim: "#7f8cff", ri: 0.9, sky: "#ffd2a0", gnd: "#7a5a6a", hi: 1.15, fill: "#ff9a6a", shade: "#3a2456", warm: "#ffc58a" },
  tense: { key: "#ffe2c0", ki: 1.45, rim: "#6fa0ff", ri: 1.05, sky: "#c9d3ea", gnd: "#4a4f6a", hi: 1.05, fill: "#8a7aa8", shade: "#1a1e48", warm: "#ffd0a0" },
};
/** arah bayangan matahari di lantai (horizontal, dinormalkan) + panjang bayangan per satuan tinggi. Dipakai bayangan siluet, CineLights/Diorama (arah key) dan pencahayaan karakter. */
export const SUN = { dx: -0.95, dz: -0.3, len: 0.7 };
export type WorldCfg = { style: "toon" | "diorama"; mood: Mood; shadows: boolean };
export const WorldCtx = React.createContext<WorldCfg>({ style: "toon", mood: "warm", shadows: false });
export const useWorld = () => React.useContext(WorldCtx);

/** PRNG deterministik (Remotion merender frame di tab terpisah: noise tekstur tidak boleh pakai Math.random) */
export const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

let _inkSrc: HTMLCanvasElement | null = null;
/** Beri cahaya pada kanvas billboard karakter (setelah digambar): sisi terang hangat, sisi bayangan dingin, rim light, oklusi di kaki. th = yaw billboard (menghadap kamera). */
export function shadeChar(g: CanvasRenderingContext2D, W: number, H: number, th: number, mood: Mood, tmp: HTMLCanvasElement, bodyHalf: number) {
  const P = LIGHT[mood], n = Math.hypot(SUN.dx, SUN.dz), kx = -SUN.dx / n, kz = -SUN.dz / n;
  const side = kx * Math.cos(th) - kz * Math.sin(th), front = kx * Math.sin(th) + kz * Math.cos(th); // side + = cahaya dari kanan layar; front + = cahaya dari arah kamera
  const sa = Math.abs(side), sg = side >= 0 ? 1 : -1, cx = W / 2, rgba = (hex: string, a: number) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a.toFixed(3)})`; };
  // v24.2: OUTLINE HITAM — simpan piksel tinta (gelap) sebelum diberi cahaya, lalu kembalikan sesudahnya (tanpa pita rim abu/biru di tepi).
  if (!_inkSrc || _inkSrc.width !== W || _inkSrc.height !== H) { _inkSrc = document.createElement("canvas"); _inkSrc.width = W; _inkSrc.height = H; }
  const ig = _inkSrc.getContext("2d")!; ig.clearRect(0, 0, W, H); ig.drawImage(g.canvas, 0, 0);
  g.save(); g.globalCompositeOperation = "source-atop";
  const gr = g.createLinearGradient(cx + sg * bodyHalf, 0, cx - sg * bodyHalf, 0);
  gr.addColorStop(0, rgba(P.warm, 0.1 + 0.2 * sa)); gr.addColorStop(0.5, rgba(P.warm, 0)); gr.addColorStop(1, rgba(P.shade, 0.12 + 0.3 * sa)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (front < 0) { g.fillStyle = rgba(P.shade, 0.22 * -front); g.fillRect(0, 0, W, H); } // kontra-cahaya: seluruh tokoh lebih gelap
  const ao = g.createLinearGradient(0, H * 0.86, 0, H); ao.addColorStop(0, "rgba(14,10,24,0)"); ao.addColorStop(1, "rgba(14,10,24,0.3)"); g.fillStyle = ao; g.fillRect(0, H * 0.86, W, H * 0.14);
  g.restore();
  // (rim light pita tipis DIHAPUS: terlihat seperti outline abu-abu; outline karakter harus hitam)
  const a = g.getImageData(0, 0, W, H), b = ig.getImageData(0, 0, W, H), da = a.data, db = b.data;
  for (let k = 0; k < da.length; k += 4) { if (db[k + 3] > 8 && db[k] + db[k + 1] + db[k + 2] < 120) { da[k] = db[k]; da[k + 1] = db[k + 1]; da[k + 2] = db[k + 2]; da[k + 3] = db[k + 3]; } }
  g.putImageData(a, 0, 0); void tmp; void rgba; void bodyHalf;
}
