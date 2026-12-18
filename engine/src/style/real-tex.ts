// real-tex.ts (v24) — tekstur prosedural REALISTIS (tanpa file gambar): aspal, rumput, tanah, beton, paving, keramik, plester, bata, genteng, kayu, kulit pohon, daun.
// Semua deterministik (PRNG seed) — Remotion merender frame di tab terpisah, JANGAN pakai Math.random. Tileable (noise berperiode). Hasil di-cache per (kind, warna, seed).
// Tiap kind menghasilkan { map (warna), bump (tinggi, abu-abu) }. Dipakai oleh real-ground/real-flora/real-build dan Surface (toon.tsx) pada gaya diorama.
import * as THREE from "three";
import { rng } from "./world";

const sm = (t: number) => t * t * (3 - 2 * t);
export const hash2 = (x: number, y: number, s: number) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** value noise 0..1; per>0 -> tileable dengan periode `per` sel */
export function vnoise(x: number, y: number, s: number, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const w = (v: number) => (per ? ((v % per) + per) % per : v);
  const a = hash2(w(xi), w(yi), s), b = hash2(w(xi + 1), w(yi), s), c = hash2(w(xi), w(yi + 1), s), d = hash2(w(xi + 1), w(yi + 1), s);
  const u = sm(xf), v = sm(yf); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, s: number, oct = 4, per = 0) {
  let a = 0, amp = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { a += amp * vnoise(x * f, y * f, s + i * 17, per ? per * f : 0); n += amp; amp *= 0.5; f *= 2; }
  return a / n;
}
const hex = (c: string): [number, number, number] => { const v = parseInt(c.replace("#", ""), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
const mixc = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const cl = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x);

export type TexKind = "grass" | "dirt" | "asphalt" | "concrete" | "paving" | "tileFloor" | "plaster" | "brickReal" | "roofTile" | "woodPlank" | "bark" | "marble" | "carpetReal" | "gravel" | "roadDecal";
export type RTex = { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
const cache = new Map<string, RTex>();

/** painter: (u,v) dalam [0,1) -> [r,g,b,h] (h 0..255 tinggi untuk bump). */
function build(size: number, seed: number, paint: (u: number, v: number, x: number, y: number) => [number, number, number, number], post?: (g: CanvasRenderingContext2D, gh: CanvasRenderingContext2D, R: () => number) => void): RTex {
  const c = document.createElement("canvas"), ch = document.createElement("canvas"); c.width = c.height = ch.width = ch.height = size;
  const g = c.getContext("2d")!, gh = ch.getContext("2d")!; const im = g.createImageData(size, size), ih = gh.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [r, gg, b, h] = paint(x / size, y / size, x, y), i = (y * size + x) * 4;
    im.data[i] = cl(r); im.data[i + 1] = cl(gg); im.data[i + 2] = cl(b); im.data[i + 3] = 255; const hh = cl(h); ih.data[i] = ih.data[i + 1] = ih.data[i + 2] = hh; ih.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); gh.putImageData(ih, 0, 0); if (post) post(g, gh, rng(seed * 7919 + 13));
  const mk = (cv: HTMLCanvasElement, srgb: boolean) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: mk(c, true), bump: mk(ch, false) };
}
const speck = (x: number, y: number, s: number, amt: number) => (hash2(x, y, s) - 0.5) * amt;

export function realTex(kind: TexKind, a = "#888888", b = "#aaaaaa", seed = 1): RTex {
  const key = `${kind}|${a}|${b}|${seed}`, hit = cache.get(key); if (hit) return hit;
  const A = hex(a), B = hex(b); const N = (u: number, v: number, k: number, s = seed, o = 4) => fbm(u * k, v * k, s, o, k);
  let t: RTex;
  switch (kind) {
    case "grass": {
      t = build(512, seed, (u, v, x, y) => {
        const n1 = N(u, v, 5), n2 = N(u, v, 22, seed + 3, 3), dry = N(u, v, 3, seed + 9, 3);
        let c = mixc(A, B, n1 * 0.55 + n2 * 0.45); c = mixc(c, [150, 138, 70], Math.max(0, dry - 0.58) * 2.2);
        const sp = speck(x, y, seed, 20); return [c[0] + sp, c[1] + sp, c[2] + sp * 0.6, 120 + n2 * 90];
      }, (g, gh, R) => {
        for (let i = 0; i < 9000; i++) { const x = R() * 512, y = R() * 512, l = 4 + R() * 9, an = -Math.PI / 2 + (R() - 0.5) * 1.0, lite = R() < 0.5; g.strokeStyle = lite ? `rgba(${B[0] + 30},${B[1] + 40},${B[2] + 10},0.5)` : `rgba(${A[0] * 0.55},${A[1] * 0.6},${A[2] * 0.5},0.5)`; g.lineWidth = 1 + R() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); gh.strokeStyle = lite ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.3)"; gh.lineWidth = 1.2; gh.beginPath(); gh.moveTo(x, y); gh.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); gh.stroke(); }
      }); break;
    }
    case "dirt": {
      t = build(512, seed, (u, v, x, y) => { const n1 = N(u, v, 4), n2 = N(u, v, 18, seed + 5, 3); const c = mixc(A, B, n1 * 0.7 + n2 * 0.3); const sp = speck(x, y, seed, 26); return [c[0] + sp, c[1] + sp * 0.9, c[2] + sp * 0.8, 100 + n2 * 120]; },
        (g, gh, R) => { for (let i = 0; i < 700; i++) { const x = R() * 512, y = R() * 512, r = 0.8 + R() * 2.4, l = 110 + R() * 90; g.fillStyle = `rgba(${l},${l * 0.92},${l * 0.82},0.55)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); gh.fillStyle = "rgba(255,255,255,0.5)"; gh.beginPath(); gh.arc(x, y, r, 0, 7); gh.fill(); } }); break;
    }
    case "gravel": {
      t = build(512, seed, (u, v, x, y) => { const n = N(u, v, 6); const c = mixc(A, B, n); const sp = speck(x, y, seed, 40); return [c[0] + sp, c[1] + sp, c[2] + sp, 120 + sp * 2]; },
        (g, gh, R) => { for (let i = 0; i < 2600; i++) { const x = R() * 512, y = R() * 512, r = 1.2 + R() * 3.2, l = 90 + R() * 120; g.fillStyle = `rgba(${l},${l * 0.97},${l * 0.92},0.9)`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + R() * 0.4), R() * 3, 0, 7); g.fill(); gh.fillStyle = `rgba(255,255,255,0.7)`; gh.beginPath(); gh.ellipse(x, y, r, r * 0.8, 0, 0, 7); gh.fill(); } }); break;
    }
    case "asphalt": {
      t = build(512, seed, (u, v, x, y) => {
        const n = N(u, v, 5), worn = N(u, v, 2, seed + 4, 3), base = 62 + n * 26 + Math.max(0, worn - 0.5) * 30;
        let sp = speck(x, y, seed, 26); if (hash2(x, y, seed + 7) > 0.987) sp += 46; if (hash2(x, y, seed + 9) < 0.01) sp -= 26;
        const c = mixc(A, B, (base - 62) / 60); return [c[0] * 0.7 + base * 0.3 + sp, c[1] * 0.7 + base * 0.3 + sp, c[2] * 0.72 + base * 0.32 + sp, 110 + sp * 3];
      }, (g, gh, R) => {
        for (let i = 0; i < 5; i++) { let x = R() * 512, y = R() * 512, an = R() * 6.28; g.strokeStyle = "rgba(14,14,16,0.7)"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 24; k++) { an += (R() - 0.5) * 1.3; x += Math.cos(an) * 9; y += Math.sin(an) * 9; g.lineTo(x, y); } g.stroke(); gh.strokeStyle = "rgba(0,0,0,0.8)"; gh.lineWidth = 2; gh.beginPath(); gh.moveTo(x, y); gh.lineTo(x + 1, y + 1); gh.stroke(); }
      }); break;
    }
    case "concrete": {
      t = build(512, seed, (u, v, x, y) => { const n = N(u, v, 6), st = N(u, v, 14, seed + 2, 3); const c = mixc(A, B, n * 0.75 + st * 0.25); const sp = speck(x, y, seed, 12); const j = (Math.abs(u - 0.0) < 0.006 || Math.abs(u - 1) < 0.006 || Math.abs(v - 0.0) < 0.006 || Math.abs(v - 1) < 0.006 || Math.abs(u - 0.5) < 0.004 || Math.abs(v - 0.5) < 0.004) ? 0.55 : 1; return [c[0] * j + sp, c[1] * j + sp, c[2] * j + sp, 130 * (j < 1 ? 0.2 : 1) + sp * 3]; }); break;
    }
    case "paving": {
      const bw = 64, bh = 32; t = build(512, seed, (u, v, x, y) => {
        const row = Math.floor(y / bh), off = (row % 2) * (bw / 2), xx = (x + off) % 512, col = Math.floor(xx / bw), lx = xx - col * bw, ly = y - row * bh;
        const gap = lx < 2 || ly < 2; const jit = hash2(col, row, seed), c = mixc(A, B, jit * 0.9); const sp = speck(x, y, seed + 3, 16); const edge = (lx < 5 || ly < 5) ? 0.9 : 1;
        if (gap) return [60 + sp, 56 + sp, 50 + sp, 0]; return [c[0] * edge + sp - 8 * (1 - jit), c[1] * edge + sp - 8 * (1 - jit), c[2] * edge + sp - 8 * (1 - jit), 190 + jit * 40 - (1 - edge) * 80];
      }); break;
    }
    case "tileFloor": {
      const n = 4, ts = 512 / n; t = build(512, seed, (u, v, x, y) => {
        const cx = Math.floor(x / ts), cy = Math.floor(y / ts), lx = x - cx * ts, ly = y - cy * ts, gr = lx < 2.5 || ly < 2.5 || lx > ts - 1.5 || ly > ts - 1.5;
        const jit = hash2(cx, cy, seed), base = mixc(A, B, ((cx + cy) % 2) * 0.35 + jit * 0.15); const sp = speck(x, y, seed + 1, 6); const grad = (lx + ly) / (2 * ts) * 10 - 5;
        if (gr) return [150 + sp, 146 + sp, 138 + sp, 0]; return [base[0] + sp + grad - jit * 6, base[1] + sp + grad - jit * 6, base[2] + sp + grad - jit * 6, 220];
      }); break;
    }
    case "plaster": {
      t = build(512, seed, (u, v, x, y) => {
        const m = N(u, v, 4), g2 = fbm(u * 3, v * 44, seed + 8, 2, 0), fine = speck(x, y, seed, 9);
        const c = mixc(A, B, m * 0.8); const s = (g2 - 0.5) * 10; return [c[0] + fine + s, c[1] + fine + s, c[2] + fine + s, 128 + fine * 6 + s * 2];
      }); break;
    }
    case "brickReal": {
      const bw = 128, bh = 64; t = build(512, seed, (u, v, x, y) => {
        const row = Math.floor(y / bh), off = (row % 2) * (bw / 2), xx = (x + off) % 512, col = Math.floor(xx / bw), lx = xx - col * bw, ly = y - row * bh, mort = lx < 6 || ly < 6;
        const j = hash2(col, row, seed), c = mixc(A, B, j), sp = speck(x, y, seed + 1, 20), wear = N(u, v, 9, seed + 2, 3);
        if (mort) return [168 + sp, 162 + sp, 150 + sp, 20]; const k = 0.88 + wear * 0.22; return [c[0] * k + sp, c[1] * k + sp, c[2] * k + sp, 170 + sp * 3 + wear * 30];
      }); break;
    }
    case "roofTile": {
      const cols = 8, rows = 8, cw = 512 / cols, rh = 512 / rows; t = build(512, seed, (u, v, x, y) => {
        const col = Math.floor(x / cw), row = Math.floor(y / rh), lx = (x - col * cw) / cw, ly = (y - row * rh) / rh;
        const prof = Math.sin(lx * Math.PI), jit = hash2(col, row, seed), moss = Math.max(0, N(u, v, 5, seed + 6, 3) - 0.56) * 2.4;
        let c = mixc(A, B, jit * 0.85); c = mixc(c, [70, 84, 50], Math.min(0.6, moss)); const shade = 0.55 + prof * 0.45 - Math.pow(ly, 3) * 0.1 - (ly < 0.1 ? 0.25 : 0); const sp = speck(x, y, seed + 2, 12);
        return [c[0] * shade + sp, c[1] * shade + sp, c[2] * shade + sp, 70 + prof * 130 + ly * 40];
      }); break;
    }
    case "woodPlank": {
      const pn = 6, ph = 512 / pn; t = build(512, seed, (u, v, x, y) => {
        const p = Math.floor(y / ph), ly = y - p * ph, jit = hash2(p, 0, seed), gr = fbm(u * 2 + p * 3.1, v * 26, seed + p, 3, 0), ring = Math.sin((ly / ph) * 9 + gr * 7 + jit * 6) * 0.5 + 0.5;
        const c = mixc(A, B, jit * 0.5 + ring * 0.35 + gr * 0.2), gap = ly < 2.5 ? 0.35 : 1; const sp = speck(x, y, seed + 4, 7);
        return [c[0] * gap + sp - ring * 10, c[1] * gap + sp - ring * 10, c[2] * gap + sp - ring * 8, ly < 2.5 ? 10 : 130 + ring * 70];
      }); break;
    }
    case "bark": {
      t = build(256, seed, (u, v, x, y) => {
        const r = fbm(u * 9, v * 2.2, seed, 4, 0), cr = Math.abs(fbm(u * 7 + 3, v * 1.6, seed + 5, 3, 0) - 0.5) * 2, fis = Math.pow(1 - cr, 3), c = mixc(A, B, r); const sp = speck(x, y, seed, 10);
        return [c[0] * (0.55 + 0.45 * (1 - fis)) + sp, c[1] * (0.55 + 0.45 * (1 - fis)) + sp, c[2] * (0.55 + 0.45 * (1 - fis)) + sp, 255 * (1 - fis) * (0.6 + r * 0.4)];
      }); break;
    }
    case "marble": {
      t = build(512, seed, (u, v, x, y) => { const w = N(u, v, 3, seed, 4), vein = Math.pow(1 - Math.abs(Math.sin((u * 3 + v * 2 + w * 2.6) * Math.PI)), 6); const c = mixc(A, B, vein * 0.8 + w * 0.15); const sp = speck(x, y, seed, 5); return [c[0] + sp, c[1] + sp, c[2] + sp, 128]; }); break;
    }
    case "carpetReal": {
      t = build(256, seed, (u, v, x, y) => { const f = hash2(x >> 0, y >> 0, seed), wv = (Math.sin(x * 1.9) * Math.sin(y * 1.9) * 0.5 + 0.5), c = mixc(A, B, N(u, v, 4, seed, 2) * 0.35); const s = (f - 0.5) * 26 + (wv - 0.5) * 12; return [c[0] + s, c[1] + s, c[2] + s, 100 + wv * 90 + f * 40]; }); break;
    }
    case "roadDecal": { // overlay transparan: bekas ban, tambalan, noda oli (dipakai sebagai alphaMap lewat map alpha di canvas)
      t = build(512, seed, () => [0, 0, 0, 128]); break;
    }
  }
  cache.set(key, t!); return t!;
}

/** Tekstur marka jalan (garis putus-putus tengah, garis tepi) sebagai kanvas transparan; panjang `len` satuan dunia / lebar `wid`. */
const decalCache = new Map<string, THREE.CanvasTexture>();
export function roadMarkTex(kind: "center" | "edge" | "zebra" | "stop", color = "#f1ede0") {
  const key = kind + color, hit = decalCache.get(key); if (hit) return hit;
  const W = 256, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; const R = rng(5);
  g.fillStyle = color;
  if (kind === "center") g.fillRect(W * 0.46, 0, W * 0.08, H * 0.55);
  if (kind === "edge") g.fillRect(W * 0.46, 0, W * 0.08, H);
  if (kind === "zebra") for (let i = 0; i < 5; i++) g.fillRect(W * 0.04 + i * W * 0.2, 0, W * 0.12, H);
  if (kind === "stop") g.fillRect(0, H * 0.4, W, H * 0.2);
  // keausan cat: lubang kecil acak
  g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.35 + R() * 0.5})`; g.beginPath(); g.arc(R() * W, R() * H, 0.6 + R() * 2.6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; decalCache.set(key, t); return t;
}

/** Daun / pelepah / rumput sebagai kartu RGBA (alpha = bentuk daun). Dipakai InstancedMesh di real-flora.tsx. */
export type LeafKind = "broad" | "small" | "needle" | "frond" | "banana" | "tuft" | "bamboo" | "flower" | "mango";
const leafCache = new Map<string, THREE.CanvasTexture>();
export function leafTex(kind: LeafKind, base = "#3d8a3a", seed = 1): THREE.CanvasTexture {
  const key = `${kind}|${base}|${seed}`, hit = leafCache.get(key); if (hit) return hit;
  const W = kind === "frond" ? 512 : 256, H = kind === "frond" ? 192 : 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; const R = rng(seed * 131 + kind.length * 17);
  const col = new THREE.Color(base); const hsl = { h: 0, s: 0, l: 0 }; col.getHSL(hsl);
  const tone = (dl: number, dh = 0, ds = 0) => { const q = new THREE.Color().setHSL((hsl.h + dh + 1) % 1, Math.min(1, Math.max(0, hsl.s + ds)), Math.min(0.9, Math.max(0.05, hsl.l + dl))); return `#${q.getHexString()}`; }; // getHexString() di working space -> sRGB, cocok untuk canvas
  const leaf = (x: number, y: number, len: number, wid: number, an: number, dl: number, vein = true) => {
    g.save(); g.translate(x, y); g.rotate(an);
    const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, tone(dl - 0.08, 0, 0.02)); gr.addColorStop(1, tone(dl + 0.06, 0.012));
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, -wid, len * 0.7, -wid * 0.8, len, 0); g.bezierCurveTo(len * 0.7, wid * 0.8, len * 0.25, wid, 0, 0); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 0.8; g.stroke();
    if (vein) { g.strokeStyle = tone(dl + 0.16, 0.01, -0.12); g.lineWidth = Math.max(0.6, wid * 0.08); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.92, 0); g.stroke(); }
    g.restore();
  };
  if (kind === "broad" || kind === "mango") { // gugus daun lebar: lapisan gelap di bawah, makin terang ke atas (kedalaman)
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 26; i++) { const an = R() * 6.28, rr = 20 + R() * 96, x = W / 2 + Math.cos(an) * rr * 0.9, y = H / 2 + Math.sin(an) * rr * 0.9; leaf(x, y, 40 + R() * 26, 12 + R() * 8, an + (R() - 0.5) * 1.2, -0.07 + layer * 0.05 + (R() - 0.5) * 0.06); }
  } else if (kind === "small") { // daun kecil rapat (rain tree / semak)
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 70; i++) { const an = R() * 6.28, rr = 12 + R() * 108; leaf(W / 2 + Math.cos(an) * rr, H / 2 + Math.sin(an) * rr, 24 + R() * 14, 7 + R() * 5, an + (R() - 0.5) * 1.8, -0.08 + layer * 0.05 + (R() - 0.5) * 0.06, false); }
  } else if (kind === "needle") { // cemara / pinus: jarum halus
    for (let i = 0; i < 260; i++) { const an = R() * 6.28, rr = R() * 110, x = W / 2 + Math.cos(an) * rr, y = H / 2 + Math.sin(an) * rr, l = 22 + R() * 30, a2 = an + (R() - 0.5) * 1.5; g.strokeStyle = tone(-0.1 + R() * 0.14, 0, 0); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * l, y + Math.sin(a2) * l); g.stroke(); }
  } else if (kind === "frond") { // pelepah kelapa: tulang tengah + anak daun lonjong terisi, makin pendek ke ujung
    const mid = H / 2; g.strokeStyle = tone(-0.12, 0.03, -0.1); g.lineWidth = 5; g.beginPath(); g.moveTo(0, mid); g.lineTo(W - 6, mid); g.stroke();
    for (let i = 0; i < 34; i++) { const k = i / 34, x = 12 + k * (W - 34), l = (1 - Math.abs(k - 0.3) * 0.85) * 80 + 14; for (const s of [-1, 1]) { const dl = -0.04 + R() * 0.12; const gr = g.createLinearGradient(x, mid, x + 22, mid + s * l); gr.addColorStop(0, tone(dl - 0.06)); gr.addColorStop(1, tone(dl + 0.06, 0.01)); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 3, mid); g.quadraticCurveTo(x + 6 + k * 6, mid + s * l * 0.5, x + 26 + k * 14, mid + s * l); g.quadraticCurveTo(x + 14 + k * 8, mid + s * l * 0.45, x + 7, mid); g.fill(); } }
  } else if (kind === "banana") { // daun pisang: lonjong besar, tulang tengah + urat sejajar, tepi sobek
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, tone(-0.08)); gr.addColorStop(1, tone(0.08, 0.01)); g.fillStyle = gr; g.beginPath(); g.moveTo(4, H / 2); g.bezierCurveTo(W * 0.2, H * 0.02, W * 0.8, H * 0.0, W - 4, H / 2); g.bezierCurveTo(W * 0.8, H, W * 0.2, H * 0.98, 4, H / 2); g.fill();
    g.strokeStyle = tone(0.14, 0.01, -0.1); g.lineWidth = 3; g.beginPath(); g.moveTo(4, H / 2); g.lineTo(W - 6, H / 2); g.stroke(); g.lineWidth = 0.9; g.strokeStyle = "rgba(255,255,255,0.12)"; for (let i = 1; i < 28; i++) { const x = 10 + i * (W - 30) / 28; g.beginPath(); g.moveTo(x, H / 2); g.lineTo(x + 18, 4); g.moveTo(x, H / 2); g.lineTo(x + 18, H - 4); g.stroke(); }
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 9; i++) { const x = 40 + R() * (W - 80), s = R() < 0.5 ? 0 : H; g.lineWidth = 2.6; g.strokeStyle = "#000"; g.beginPath(); g.moveTo(x, s); g.lineTo(x + 8, H / 2 + (s ? 30 : -30)); g.stroke(); }
  } else if (kind === "tuft") { // rumpung rumput: bilah menyatu di pangkal
    for (let i = 0; i < 26; i++) { const x0 = W / 2 + (R() - 0.5) * 36, an = -Math.PI / 2 + (R() - 0.5) * 1.15, l = 70 + R() * 150, cx = x0 + Math.cos(an) * l * 0.5 + (R() - 0.5) * 30, cy = H - 4 + Math.sin(an) * l * 0.5; const ex = x0 + Math.cos(an) * l + (R() - 0.5) * 40, ey = H - 4 + Math.sin(an) * l; const gr = g.createLinearGradient(x0, H, ex, ey); gr.addColorStop(0, tone(-0.14)); gr.addColorStop(1, tone(0.1 + R() * 0.06, 0.02)); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 3.5, H); g.quadraticCurveTo(cx, cy, ex, ey); g.quadraticCurveTo(cx + 5, cy + 10, x0 + 3.5, H); g.fill(); }
  } else if (kind === "bamboo") { // daun bambu: ramping, bergerombol
    for (let i = 0; i < 90; i++) { const an = R() * 6.28, rr = R() * 100; leaf(W / 2 + Math.cos(an) * rr, H / 2 + Math.sin(an) * rr, 40 + R() * 22, 4.2 + R() * 2, an + (R() - 0.5) * 1.1, -0.06 + (R() - 0.5) * 0.12, true); }
  } else if (kind === "flower") { // bunga kertas (bougainvillea): kelopak bulat-lonjong di atas daun
    for (let i = 0; i < 40; i++) { const an = R() * 6.28, rr = R() * 108; leaf(W / 2 + Math.cos(an) * rr, H / 2 + Math.sin(an) * rr, 30 + R() * 16, 9 + R() * 4, an + (R() - 0.5) * 1.4, -0.12 + (R() - 0.5) * 0.06, false); }
    const fl = [base, "#ff4d94", "#ff6fb0", "#ffd0e4"]; for (let i = 0; i < 70; i++) { const an = R() * 6.28, rr = R() * 104, x = W / 2 + Math.cos(an) * rr, y = H / 2 + Math.sin(an) * rr; g.fillStyle = i % 3 ? "#ff3c8a" : "#ff77ac"; g.beginPath(); g.ellipse(x, y, 7 + R() * 5, 5 + R() * 4, R() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(120,0,50,0.35)"; g.lineWidth = 0.7; g.stroke(); void fl; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; leafCache.set(key, t); return t;
}

/** Cat noda hujan / debu vertikal untuk dinding rumah (RGBA): gradasi gelap di kaki dinding + jejak air di bawah jendela/atap. */
export function wallStainTex(seed = 1): THREE.CanvasTexture {
  const key = `stain|${seed}`, hit = leafCache.get(key); if (hit) return hit;
  const W = 256, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; const R = rng(seed * 53 + 3);
  const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, "rgba(40,34,24,0.55)"); gr.addColorStop(0.18, "rgba(40,34,24,0.2)"); gr.addColorStop(0.4, "rgba(40,34,24,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const x = R() * W, l = 40 + R() * 150, w = 2 + R() * 6; const sg = g.createLinearGradient(0, 0, 0, l); sg.addColorStop(0, "rgba(50,44,34,0.18)"); sg.addColorStop(1, "rgba(50,44,34,0)"); g.fillStyle = sg; g.fillRect(x, 0, w, l); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; leafCache.set(key, t); return t;
}

/** Patch shader: variasi warna skala besar di ruang dunia (menghilangkan kesan ubin berulang), kotoran di kaki dinding, kilau basah. Dipanggil sekali per material. */
export function withMacro(m: THREE.MeshStandardMaterial, o: { scale?: number; amp?: number; grime?: number; tint?: string } = {}) {
  const scale = o.scale ?? 0.07, amp = o.amp ?? 0.28, grime = o.grime ?? 0, tint = new THREE.Color(o.tint ?? "#ffffff");
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMac = { value: new THREE.Vector3(scale, amp, grime) }; sh.uniforms.uMacTint = { value: tint };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;").replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vWP; varying vec3 vWN; uniform vec3 uMac; uniform vec3 uMacTint;
float mh(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float mn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh(i), mh(i + vec2(1,0)), f.x), mix(mh(i + vec2(0,1)), mh(i + vec2(1,1)), f.x), f.y); }
float mf(vec2 p){ return 0.5 * mn(p) + 0.3 * mn(p * 2.03 + 7.1) + 0.2 * mn(p * 4.1 + 3.7); }`).replace("#include <map_fragment>", `#include <map_fragment>
{ float up = abs(normalize(vWN).y); vec2 q = mix(vec2(dot(vWP.xz, vec2(0.7071)), vWP.y), vWP.xz, up) * uMac.x; float n = mf(q) , n2 = mf(q * 3.7 + 11.0);
  diffuseColor.rgb *= (1.0 + (n - 0.5) * uMac.y * 2.0) * (1.0 + (n2 - 0.5) * uMac.y * 0.8) * uMacTint;
  float wallk = 1.0 - up; diffuseColor.rgb *= 1.0 - uMac.z * wallk * (0.5 * (1.0 - smoothstep(0.0, 1.6, vWP.y)) + 0.22 * mf(vec2(vWP.x * 3.0 + vWP.z * 3.0, vWP.y * 0.35))); }`);
  };
  m.customProgramCacheKey = () => `mac${scale}|${amp}|${grime}`;
  return m;
}
