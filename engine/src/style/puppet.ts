// 2D puppet v4 "chibi toon" — meniru character sheet referensi: kepala bulat besar, outline tebal, mata bulat putih + pupil,
// pipi merona, lengan = lengan baju (sleeve) berujung tangan bulat hitam, badan lonceng pendek, celana kulot/jeans/cargo.
// HIJAB MODERN (bukan kerudung lama): pashmina berlapis (layer depan pendek + layer belakang), ciput terlihat di dahi,
// membungkus rapat di bawah dagu, lipatan halus, dan bros/pin. Pakai Look.hijab (+ hijabInner / pin) — tidak ada API baru yang wajib.
// v6 OUTFIT RULE (tetap): setiap karakter harus berpakaian — atasan, celana (atau gamis), sepatu terlihat. Default celana #232946.
export type Look = {
  skin: string; body: string;
  outfit?: "suit" | "leather" | "blazer" | "hoodie" | "shirt" | "tunic" | "jacket" | "safari" | "gamis" | "jubah"; cloak?: string; // jubah = baju pria panjang lurus + jubah luar terbuka (cloak) + sabuk kain
  tie?: string; shirt?: string; pants?: string;
  bottom?: "jeans" | "kulot" | "cargo" | "slacks" | "skirt" | "sarung"; // default: gamis -> skirt, berhijab -> kulot, suit/blazer -> slacks, lainnya jeans
  sleeve?: string; trim?: string; // warna lengan baju & list/ban pinggir bawah baju
  hijab?: string; hijabInner?: string; pin?: string; // hijab modern: warna pashmina, warna ciput (dahi), warna bros
  hair?: "none" | "short" | "bob" | "swept" | "grey" | "pony"; hairColor?: string; badge?: string;
  // v11 aksesori wajah: kacamata (true|"round" = bulat modern; "old" = kacamata orang tua bingkai tipis oval besar; "half" = kacamata baca setengah bulan di ujung hidung),
  // kumis ("thin"|"thick"|"handlebar"|true=thick), jenggot ("goatee"|"full"). Warna default = warna rambut (abu bila hair "grey").
  glasses?: boolean | "round" | "old" | "half"; glassesColor?: string; mustache?: boolean | "thin" | "thick" | "handlebar"; mustacheColor?: string; beard?: "goatee" | "full" | "dagu"; beardColor?: string;
  hat?: string; headwear?: "beanie" | "peci" | "cap" | "sorban"; // hat = warna; bentuk default beanie
  shoe?: string;
  hijabStyle?: "pashmina" | "segi" | "bergo" | "sport"; // default pashmina (berlapis + lipatan menyilang); segi = segi empat rapi; bergo = instan panjang; sport = pendek
  age?: "kid" | "elder"; bag?: string; headset?: string; cane?: boolean; // aksesori / usia (warna untuk bag & headset)
  build?: "slim" | "normal" | "stocky"; // v20 postur badan: slim = kurus (badan 12% lebih sempit), stocky = gempal. Default normal.
  pattern?: "flower"; patternColor?: string; // v20 motif kain baju/gamis (bunga kecil berulang)
  apron?: string; apronKind?: "bib" | "waist"; apronStripe?: string; towel?: string; // v1.3 celemek (bib = dada sampai bawah, waist = pinggang) + garis kain, handuk di bahu
  wrinkles?: boolean; // v20 keriput halus di sudut mata TANPA membungkuk (age:"elder" = keriput + bungkuk)
};
export type Hand = "fist" | "thumb" | "point";
export type Arms = "down" | "up" | "hold" | "point" | "head" | "chest" | "box" | "shrug";
export type Pose = {
  t: number; walk?: number /* phase radians */; speed?: number /* 0..1 stride amplitude */; mood?: "grin" | "smile" | "shock" | "deadpan" | "worry" | "angry" | "laugh" | "gulp" | "sad" | "cry" | "shy" | "suspicious" | "relief" | "regret" | "smirk" | "think";
  arms?: Arms; armK?: number; armR?: [number, number]; armL?: [number, number]; armRK?: number; armLK?: number; /* IK hand targets in puppet-height units: x from body centre (screen right +), y from feet up */ nerv?: number; idle?: number; /* 0 = matikan goyang diam; default 1 */ sweat?: number; squash?: number; tilt?: number; lookX?: number; lookY?: number; talk?: number /* 0..1 mulut bicara: nyalakan HANYA saat adegan menampilkan karakter ini berbicara */; rim?: string /* rim-glow tipis, mis. "#9ec5ff" untuk adegan gelap */; flip?: boolean; hunch?: number; air?: number;
  /** v20 sudut pandang: back = tampak belakang (tanpa wajah; rambut/hijab/peci), turn -1..1 = putar tiga-perempat/profil (+ = wajah menghadap kanan layar). Diisi otomatis oleh <Person yaw=...>. */
  back?: boolean; turn?: number;
  /** v21 sudut kamera relatif arah hadap tokoh (radian): 0 = dari depan, ±π/2 = profil samping, π = dari belakang. Diisi otomatis oleh <Person yaw=...>. Bila ada, view menggantikan back/turn dan SELURUH tubuh (badan, kaki, lengan, kepala, rambut, hijab, kumis, jenggot) ikut berputar. */
  view?: number;
  /** v22 pipihan horizontal (0.5..1) saat pergantian pandangan; diisi otomatis oleh <Person yaw=...>. */
  sqx?: number;
  /** v22 paksa kedip (menutupi pergantian ekspresi; dipakai moodTrack di acting.ts). */
  blink?: boolean;
  /** v22 kepala miring TERPISAH dari badan (radian, + = searah jarum jam), berputar di leher. Untuk mikir / bingung / ragu. */
  headTilt?: number;
  /** v23 kepala menoleh tiga-perempat TANPA ganti ke profil (hanya saat badan tampak depan): -1..1, + = wajah menghadap kanan layar (maks ±0.8 rad). Wajah/hijab/rambut/peci ikut bergeser. */
  faceTurn?: number;
  /** v22 bentuk tangan: fist (bola hitam, default) | thumb (jempol) | point (telunjuk). */
  handR?: Hand; handL?: Hand;
};
export type Mood = NonNullable<Pose["mood"]>;
export const INK = "#0b0d1a";
/** Jendela bicara dari words.json: talkWin(words, i0, i1) = [mulai, selesai] detik dari kata ke-i0 sampai ke-i1 (kata yang menyebut ucapan karakter). */
export const talkWin = (words: { start: number; end: number }[], i0: number, i1: number): [number, number] => [words[i0].start, words[i1].end];
/** talking(detik, jendela[]) -> 1 hanya saat detik berada di dalam salah satu jendela bicara, selain itu 0 (mulut diam). Pakai: pose={{ talk: talking(f / 30, [talkWin(words, 12, 20)]) }} */
export const talking = (sec: number, wins: [number, number][]): number => (wins.some(([a, b]) => sec >= a && sec <= b) ? 1 : 0);
let _rimTmp: HTMLCanvasElement | null = null;
const rimGlow = (c: CanvasRenderingContext2D, _W: number, _H: number, col: string, S: number) => { // halo tipis di luar siluet supaya karakter terpisah dari latar gelap
  const W = c.canvas.width, H = c.canvas.height;
  if (!_rimTmp || _rimTmp.width !== W || _rimTmp.height !== H) { _rimTmp = document.createElement("canvas"); _rimTmp.width = W; _rimTmp.height = H; }
  const g = _rimTmp.getContext("2d")!; g.clearRect(0, 0, W, H); g.drawImage(c.canvas, 0, 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-over"; c.shadowColor = col; c.shadowBlur = 14 * S; c.drawImage(_rimTmp, 0, 0); c.shadowBlur = 5 * S; c.drawImage(_rimTmp, 0, 0); c.restore();
};

/* ---------- colour helpers ---------- */
const rgb = (h: string): [number, number, number] => {
  let s = h.trim().replace("#", ""); if (s.length === 3) s = s.split("").map((x) => x + x).join("");
  const n = parseInt(s.slice(0, 6), 16); return Number.isNaN(n) ? [128, 128, 128] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return toHex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); };
const lite = (c: string, k: number) => mix(c, "#ffffff", k);
const dark = (c: string, k: number) => mix(c, "#0a0f24", k);

/** Kanvas billboard = badan 512x768 + margin PUP_PX kiri/kanan dan PUP_PT atas, supaya tangan yang diangkat/direntangkan tidak terpotong. Badan tetap di tengah-bawah, skala piksel tidak berubah. */
export const PUP_W = 512, PUP_H = 768, PUP_PX = 220, PUP_PT = 170;
/** v22 LENGAN 2 RUAS (bahu -> siku -> tangan) dengan PANJANG TETAP. ARM_UPPER + ARM_FORE = jangkauan maksimum (satuan S, ≈136 px). Lengan menggantung ≈128 px (hampir lurus); target yang lebih jauh DIPOTONG di jangkauan ini, target yang lebih dekat membuat siku menekuk (tidak pernah memanjang). Sebelumnya jangkauan 275 px (2,1x panjang lengan diam) = bug "lengan terlalu panjang". */
export const ARM_UPPER = 55, ARM_FORE = 51, ARM_REACH = ARM_UPPER + ARM_FORE;
/** v22 Memotong target tangan IK (satuan tinggi-puppet seperti Pose.armR: x dari tengah badan, y dari kaki) ke jangkauan lengan sebenarnya (tampak depan, badan normal). Dipakai hand() agar benda yang dipegang menempel pada tangan yang SUDAH dipotong, bukan melayang di target mentah. */
export const clampHandTarget = (tgt: [number, number], side: 1 | -1 = tgt[0] >= 0 ? 1 : -1): [number, number] => {
  const S = PUP_W / 400, sh = PUP_W * 0.47 * 0.43, sx = side * (sh + 8 * S) / PUP_H, sy = 0.983 - (PUP_H * 0.495 + PUP_H * 0.27 * 0.24) / PUP_H;
  const dx = tgt[0] - sx, dy = tgt[1] - sy, d = Math.hypot(dx, dy) || 1e-6, lo = 24 * S / PUP_H, hi = ARM_REACH * S / PUP_H * 0.997, k = Math.min(hi, Math.max(lo, d)) / d;
  return [sx + dx * k, sy + dy * k];
};
/** v22 EMPAT PANDANGAN: depan (0), samping (±π/2), belakang (π). Sudut perantara (tiga-perempat) DIHAPUS karena bentuk wajah/badan di sudut itu rusak. Fungsi MURNI (tanpa state antar frame, aman untuk render paralel): sqx = pipihan horizontal singkat saat kamera melewati batas dua pandangan (efek "balik" boneka kertas) supaya pergantian tidak terasa loncat. */
export const snapView = (rel: number): { view: number; sqx: number } => {
  let r = Math.atan2(Math.sin(rel), Math.cos(rel)); const a = Math.abs(r), Q = Math.PI / 4;
  const view = a < Q ? 0 : a > 3 * Q ? Math.PI : Math.sign(r) * Math.PI / 2;
  const d = Math.min(Math.abs(a - Q), Math.abs(a - 3 * Q)), sqx = 1 - 0.42 * Math.exp(-((d / 0.1) ** 2));
  return { view, sqx };
};
export function drawPuppet(c: CanvasRenderingContext2D, Wc: number, Hc: number, look: Look, p: Pose) {
  c.clearRect(0, 0, Wc, Hc); c.save(); if (p.sqx !== undefined && p.sqx < 1) { c.translate(Wc / 2, 0); c.scale(p.sqx, 1); c.translate(-Wc / 2, 0); } c.translate((Wc - PUP_W) / 2, Hc - PUP_H); if (!(p.speed && p.walk !== undefined) && (p.idle ?? 1) > 0) { const iw = p.idle ?? 1; c.translate(PUP_W / 2, PUP_H); c.rotate(Math.sin(p.t * 0.037) * 0.0065 * iw); c.translate(Math.sin(p.t * 0.037 + 1.1) * 1.8 * iw, 0); c.translate(-PUP_W / 2, -PUP_H); } /* diam: pindah berat badan halus (kaki tetap di lantai, +-2 px) */
  drawPuppetCore(c, PUP_W, PUP_H, look, p); c.restore();
}
function drawPuppetCore(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  c.clearRect(0, 0, W, H); c.save();
  const S = W / 400, cx = W / 2, feetY = H * 0.983, nerv = p.nerv ?? 0;
  const sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  // shiver: whole-body jitter
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 1.6 * S * (nerv - 0.5) * 2 : 0;
  c.translate(cx + jx, feetY); c.rotate(tilt); c.scale(1 - sq * 0.55, 1 + sq); c.translate(-cx, -feetY);
  // v22 sudut pandang HANYA 4: depan (view 0), samping kanan/kiri (±π/2), belakang (π). view/turn/back kontinu dibulatkan ke yang terdekat.
  // vs = arah hadap di layar (+ kanan, - kiri), vc = cos (+ depan, - belakang). Depan: vs=0, vc=1 (tampilan lama, tidak berubah).
  const v4 = snapView(p.view !== undefined ? p.view : p.back ? Math.PI : -Math.asin(Math.max(-1, Math.min(1, p.turn ?? 0)))).view;
  const vs = Math.round(-Math.sin(v4)) || 0, vc = Math.round(Math.cos(v4)) || 0;
  const sa = Math.abs(vs), dir = vs < 0 ? -1 : 1, avc = Math.abs(vc);
  const kx = 0.6 + 0.4 * avc, latF = 0.12 + 0.88 * avc, prof = sa > 0.55; // kx = lebar badan (profil 60%), latF = jarak lateral bahu/tangan/kaki, prof = tampak samping
  const kid = look.age === "kid", elder = look.age === "elder";
  if (kid) { c.translate(cx, feetY); c.scale(0.8, 0.8); c.translate(-cx, -feetY); }
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.012, hunch = p.hunch ?? (elder ? 0.35 : 0);
  const hr = W * 0.275 * (kid ? 1.12 : 1);
  const outfit = look.outfit ?? "shirt", hij = !!look.hijab;
  const bottom = look.bottom ?? (outfit === "gamis" ? "skirt" : hij ? "kulot" : outfit === "suit" || outfit === "blazer" || outfit === "jubah" ? "slacks" : "jeans");
  const pants = look.pants ?? "#232946", shoe = look.shoe ?? INK;
  const bodyH = H * 0.27 * (1 + breath), bodyW = W * 0.47 * (look.build === "slim" ? 0.88 : look.build === "stocky" ? 1.1 : 1) * kx;
  const sh = bodyW * 0.43, hw = bodyW * 0.5; // half-width shoulder / hem
  const bob = moving ? Math.abs(Math.sin(w!)) * 9 * S * amp : 0;
  const bodyTop = H * 0.495 - bob + hunch * 8 * S, hem = bodyTop + bodyH;
  const sleeveC = look.sleeve ?? look.cloak ?? (outfit === "shirt" || outfit === "tunic" ? lite(look.body, 0.16) : look.body);
  const trimC = look.trim ?? dark(look.body, 0.2);
  const hxBase = cx + hunch * 14 * S * (1 - sa) + dir * hunch * 22 * S * sa, hyBase = bodyTop - hr * (hij ? 0.30 : 0.62);
  const vg = (y0: number, y1: number, a: string, b: string) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const ol = (wd: number) => { c.strokeStyle = INK; c.lineWidth = wd * S; };

  /* ---------- legs / skirt ---------- */
  const skirtBot = feetY - 15 * S, sway = outfit === "gamis" ? (moving ? Math.sin(w!) * 11 * S * amp : Math.sin(p.t * 0.06) * 2 * S) : 0;
  const legSep = 0.22 + 0.78 * avc, legOrder = prof ? [dir, -dir] : [-1, 1]; // samping: kaki jauh digambar dulu, kaki dekat menutupi
  for (const s of legOrder) {
    const ph = moving ? Math.sin(w! + (s > 0 ? Math.PI : 0)) : 0, lift = moving ? Math.max(0, Math.cos(w! + (s > 0 ? Math.PI : 0))) : 0;
    const spread = bottom === "kulot" ? 7 : bottom === "skirt" ? 9 : 10;
    const sw = moving ? ph * (bottom === "kulot" ? 38 : 44) * (1 + 0.35 * sa) * S * amp : s * spread * S * avc + dir * s * 7 * S * sa + (p.air ? s * 14 * S * avc : 0);
    const x0 = cx + s * 29 * S * legSep, y0 = hem - 12 * S, fy = feetY - 12 * S - (moving ? lift * 14 * S * amp : 0) - (p.air ?? 0) * 18 * S;
    // shoe (drawn first so the hem overlaps it); tampak samping: sepatu memanjang ke arah hadap
    const shx = x0 + sw + s * 6 * S * avc + dir * sa * 12 * S, shy = fy + 5 * S;
    c.fillStyle = vg(shy - 12 * S, shy + 12 * S, lite(shoe, 0.18), dark(shoe, 0.14)); ol(5); c.beginPath(); c.ellipse(shx, shy, 24 * S * (1 + 0.32 * sa), 11.5 * S, 0, 0, 7); c.fill(); c.stroke();
    if (bottom === "skirt" || bottom === "sarung") { if (outfit !== "gamis") { c.fillStyle = look.skin; ol(5); c.beginPath(); c.roundRect(x0 + sw - 8 * S, feetY - 32 * S, 16 * S, 24 * S, 4 * S); c.fill(); c.stroke(); } continue; }
    const tw = bottom === "kulot" ? 56 : bottom === "cargo" ? 56 : bottom === "slacks" ? 50 : 54, bw = bottom === "kulot" ? 80 : bottom === "cargo" ? 62 : bottom === "slacks" ? 54 : 58;
    const leg = () => { c.beginPath(); c.moveTo(x0 - tw / 2 * S, y0); c.lineTo(x0 + tw / 2 * S, y0); c.lineTo(x0 + sw + bw / 2 * S, fy); c.lineTo(x0 + sw - bw / 2 * S, fy); c.closePath(); };
    c.fillStyle = vg(y0, fy, lite(pants, 0.12), dark(pants, 0.26)); leg(); c.fill();
    c.save(); leg(); c.clip();
    c.strokeStyle = "rgba(255,255,255,.20)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(x0 - tw * 0.12 * S, y0 + 10 * S); c.quadraticCurveTo(x0 + sw * 0.4, (y0 + fy) / 2, x0 + sw - bw * 0.1 * S, fy - 6 * S); c.stroke();
    c.strokeStyle = "rgba(0,0,30,.22)"; c.lineWidth = 3 * S; c.beginPath(); c.moveTo(x0 + tw * 0.22 * S, y0 + 30 * S); c.quadraticCurveTo(x0 + sw * 0.7 + 4 * S, (y0 + fy) / 2 + 10 * S, x0 + sw + bw * 0.22 * S, fy - 4 * S); c.stroke();
    if (bottom === "jeans" || bottom === "cargo") { c.beginPath(); c.moveTo(x0 + sw - bw / 2 * S, fy - 15 * S); c.lineTo(x0 + sw + bw / 2 * S, fy - 15 * S); c.strokeStyle = "rgba(0,0,30,.2)"; c.lineWidth = 3 * S; c.stroke(); }
    if (vc < -0.25) { // tampak belakang: kantong belakang + lipatan lutut
      c.strokeStyle = "rgba(0,0,30,.34)"; c.lineWidth = 3.2 * S; c.beginPath(); c.moveTo(x0 - 15 * S, y0 + 20 * S); c.lineTo(x0 + 15 * S, y0 + 20 * S); c.lineTo(x0 + 13 * S, y0 + 44 * S); c.quadraticCurveTo(x0, y0 + 54 * S, x0 - 13 * S, y0 + 44 * S); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(x0 - 15 * S, y0 + 28 * S); c.lineTo(x0 + 15 * S, y0 + 28 * S); c.stroke();
      c.strokeStyle = "rgba(0,0,30,.16)"; c.lineWidth = 3 * S; c.beginPath(); c.moveTo(x0 + sw * 0.5 - 18 * S, (y0 + fy) / 2 + 18 * S); c.quadraticCurveTo(x0 + sw * 0.5, (y0 + fy) / 2 + 28 * S, x0 + sw * 0.5 + 18 * S, (y0 + fy) / 2 + 18 * S); c.stroke();
    }
    c.restore();
    ol(8); leg(); c.stroke();
    if (bottom === "cargo") { // kantong cargo di paha bagian luar
      const px = x0 + s * 7 * S * avc + sw * 0.18, py = y0 + 36 * S; c.fillStyle = dark(pants, 0.16); ol(5); c.beginPath(); c.roundRect(px - 11 * S, py, 22 * S, 22 * S, 3 * S); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(px - 11 * S, py + 7 * S); c.lineTo(px + 11 * S, py + 7 * S); c.lineWidth = 3 * S; c.stroke();
    }
  }
  if ((bottom === "sarung" || bottom === "skirt") && outfit !== "gamis") { // sarung / rok sekolah menutupi kaki
    const topY = hem - 14 * S, botY = feetY - 24 * S - (p.air ?? 0) * 14 * S, sw2 = moving ? Math.sin(w!) * 9 * S * amp * (1 + 0.8 * sa) : 0, kt = 0.7 + 0.3 * avc;
    const wT = (bottom === "sarung" ? 78 : 84) * S * kt, wB = (bottom === "sarung" ? 92 : 128) * S * kt;
    const tube = () => { c.beginPath(); c.moveTo(cx - wT / 2, topY); c.lineTo(cx + wT / 2, topY); c.lineTo(cx + wB / 2 + sw2, botY); c.quadraticCurveTo(cx + sw2 * 0.4, botY + 9 * S, cx - wB / 2 + sw2, botY); c.closePath(); };
    c.fillStyle = vg(topY, botY, lite(pants, 0.12), dark(pants, 0.24)); tube(); c.fill();
    c.save(); tube(); c.clip(); c.lineWidth = 3 * S;
    if (bottom === "sarung") { c.strokeStyle = "rgba(255,255,255,.28)"; for (let x = -60; x <= 60; x += 20) { c.beginPath(); c.moveTo(cx + x * S * kt, topY); c.lineTo(cx + x * S * 1.15 * kt + sw2, botY); c.stroke(); } c.strokeStyle = "rgba(0,0,30,.28)"; for (let y = topY + 12 * S; y < botY; y += 20 * S) { c.beginPath(); c.moveTo(cx - 80 * S, y); c.lineTo(cx + 80 * S, y); c.stroke(); } c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(cx - 80 * S, botY - 14 * S, 170 * S, 12 * S);
      if (vc < -0.25 || sa > 0.5) { c.strokeStyle = "rgba(0,0,30,.3)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - dir * wT * 0.1, topY + 4 * S); c.quadraticCurveTo(cx - dir * wT * 0.05 + sw2 * 0.4, (topY + botY) / 2, cx - dir * wB * 0.06 + sw2, botY); c.stroke(); } } // lipatan lilitan sarung di belakang / samping
    else { c.strokeStyle = "rgba(0,0,30,.22)"; for (let x = -3; x <= 3; x++) { c.beginPath(); c.moveTo(cx + x * 11 * S * kt, topY + 4 * S); c.lineTo(cx + x * 19 * S * kt + sw2, botY); c.stroke(); } }
    c.restore(); ol(8); tube(); c.stroke();
  }
  c.strokeStyle = INK;

  /* ---------- arm solver ---------- */
  const mode = p.arms ?? "down", ak = p.armK ?? 1, nearS = -dir, pointS = sa > 0.7 ? nearS : 1, pointDX = sa > 0.7 ? dir : 1; // nearS = lengan yang menghadap kamera saat tampak samping
  type Arm = { s: number; sx: number; sy: number; elx: number; ely: number; ex: number; ey: number; layer: 0 | 1 | 2 | 3; point: boolean; far: boolean; hand: Hand };
  const arms: Arm[] = [-1, 1].map((s) => {
    const sph = moving ? Math.sin(w! + (s > 0 ? 0 : Math.PI)) : 0, swing = sph * 30 * S * amp, fw = dir * sa;
    const sx = cx + s * (sh + 8 * S) * latF, sy = bodyTop + bodyH * 0.24;
    let ex = cx + s * (hw + 8 * S) * latF + fw * sph * 58 * S * amp, ey = bodyTop + bodyH * 0.86 + swing * 0.3 * (1 - sa) - Math.abs(sph) * 12 * S * amp * sa;
    const tremble = nerv ? Math.sin(p.t * 3.1 + s) * 5 * S * nerv : 0;
    const target = (tx: number, ty: number) => { ex = ex + (tx - ex) * ak; ey = ey + (ty - ey) * ak; };
    if (mode === "up") target(sx + s * 26 * S * latF + fw * 60 * S, sy - 124 * S); /* samping: tangan terangkat ke depan-atas (tidak menutupi wajah) */
    if (mode === "head") { target(hxBase + s * hr * 1.1 * latF - fw * hr * 0.5, hyBase - hr * 0.12); /* samping: tangan memegang belakang kepala (bukan menutupi wajah) */ }
    if (mode === "chest") target(cx + s * 18 * S * latF + fw * 34 * S, bodyTop + bodyH * 0.5);
    if (mode === "hold") target(cx + s * 34 * S * latF + fw * 44 * S, bodyTop + bodyH * 0.56);
    if (mode === "box") target(cx + s * 56 * S * latF + fw * 52 * S, bodyTop + bodyH * 0.64);
    if (mode === "shrug") target(sx + s * 58 * S * latF + fw * 12 * S, sy + 26 * S);
    if (mode === "point" && s === pointS) target(sx + pointDX * 130 * S, sy - 14 * S);
    const ik = s > 0 ? p.armR : p.armL, ikK = s > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    if (ik) { const tx = cx + ik[0] * H, ty = (0.983 - ik[1]) * H; ex = ex + (tx - ex) * ikK; ey = ey + (ty - ey) * ikK; }
    ex += tremble; ey += tremble * 0.6;
    // v22 IK 2 ruas: panjang ruas TETAP. Jarak dipotong ke [min, ARM_REACH]; siku menekuk ke luar/bawah (gravitasi) dan tidak pernah memanjangkan lengan.
    const L1 = ARM_UPPER * S, L2 = ARM_FORE * S, dmin = 24 * S, dmax = (L1 + L2) * 0.997;
    let dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy);
    if (d < 1e-3) { dx = 0; dy = 1; d = 1; }
    const dc = Math.min(dmax, Math.max(dmin, d)); ex = sx + dx / d * dc; ey = sy + dy / d * dc; dx = ex - sx; dy = ey - sy; d = dc;
    const ua = (L1 * L1 - L2 * L2 + d * d) / (2 * d), uh = Math.sqrt(Math.max(0, L1 * L1 - ua * ua)), ux = dx / d, uy = dy / d, nx0 = -uy, ny0 = ux;
    const sg = (s * nx0 + 0.8 * ny0 * Math.abs(ux)) >= 0 ? 1 : -1; // pilih sisi siku: ke luar badan, dan ke bawah bila lengan mendatar
    const elx = sx + ux * ua + nx0 * uh * sg, ely = sy + uy * ua + ny0 * uh * sg;
    let layer: 0 | 1 | 2 | 3 = 0;
    if (ey < sy - 18 * S) layer = prof && s !== nearS ? 0 : 2; else if (prof) layer = s === nearS ? (hij ? 3 : 1) : 0; else if (Math.abs(ex - cx) < bodyW * 0.4 && ey > sy) layer = 1;
    return { s, sx, sy, elx, ely, ex, ey, layer, far: prof && s !== nearS, hand: (s > 0 ? p.handR : p.handL) ?? "fist", point: (s > 0 ? p.handR : p.handL) === "point" || (mode === "point" && s === pointS) || (!!ik && ikK > 0.5 && Math.abs(ex - sx) > 78 * S && Math.abs(ey - sy) < 40 * S) };
  });
  const drawArm = (a: Arm) => {
    const q = (dx = 0, dy = 0) => { const m1x = (a.sx + a.elx) / 2, m1y = (a.sy + a.ely) / 2, m2x = (a.elx + a.ex) / 2, m2y = (a.ely + a.ey) / 2; c.beginPath(); c.moveTo(a.sx + dx, a.sy + dy); c.lineTo(m1x + dx, m1y + dy); c.quadraticCurveTo(a.elx + dx, a.ely + dy, m2x + dx, m2y + dy); c.lineTo(a.ex + dx, a.ey + dy); };
    const aw = 25 * S, slv = a.far ? dark(sleeveC, 0.2) : sleeveC;
    c.strokeStyle = INK; c.lineWidth = aw + 15 * S; q(); c.stroke();
    c.strokeStyle = slv; c.lineWidth = aw; q(); c.stroke();
    c.strokeStyle = lite(slv, 0.35); c.globalAlpha = 0.55; c.lineWidth = 5 * S; q(-5 * S, -4 * S); c.stroke(); c.globalAlpha = 1;
    if (look.cane && a.s > 0 && a.layer === 0 && a.ey > bodyTop + bodyH * 0.6) { c.strokeStyle = INK; c.lineWidth = 13 * S; c.beginPath(); c.moveTo(a.ex, a.ey - 6 * S); c.lineTo(a.ex + 3 * S, feetY - 4 * S); c.stroke(); c.strokeStyle = "#a8743c"; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(a.ex, a.ey - 6 * S); c.lineTo(a.ex + 3 * S, feetY - 5 * S); c.stroke(); }
    if (a.point) { // tangan menunjuk: telapak kulit + jari telunjuk
      const dx = a.ex - a.elx, dy = a.ey - a.ely, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      c.strokeStyle = INK; c.lineWidth = 17 * S; c.beginPath(); c.moveTo(a.ex, a.ey); c.lineTo(a.ex + ux * 22 * S, a.ey + uy * 22 * S); c.stroke();
      c.strokeStyle = look.skin; c.lineWidth = 8 * S; c.beginPath(); c.moveTo(a.ex, a.ey); c.lineTo(a.ex + ux * 22 * S, a.ey + uy * 22 * S); c.stroke();
      c.fillStyle = look.skin; ol(5); c.beginPath(); c.arc(a.ex, a.ey, 12 * S, 0, 7); c.fill(); c.stroke();
    } else { c.fillStyle = INK; c.beginPath(); c.arc(a.ex, a.ey, 13.5 * S, 0, 7); c.fill(); if (a.hand === "thumb") { c.beginPath(); c.roundRect(a.ex - 5.5 * S, a.ey - 31 * S, 11 * S, 22 * S, 5.5 * S); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2.4 * S; c.beginPath(); c.moveTo(a.ex - 2 * S, a.ey - 26 * S); c.lineTo(a.ex - 2 * S, a.ey - 16 * S); c.stroke(); } }
  };
  for (const a of arms) if (a.layer === 0) drawArm(a);

  /* ---------- torso (baju) ---------- */
  const gW = W * 0.34 * (0.7 + 0.3 * avc);
  const torso = () => {
    c.beginPath();
    if (outfit === "hoodie") { c.roundRect(cx - hw * 1.03, bodyTop + 4 * S, hw * 2.06, bodyH + 2 * S, 52 * S); return; }
    if (outfit === "gamis") {
      c.moveTo(cx - sh, bodyTop + 22 * S);
      c.quadraticCurveTo(cx - hw * 1.12, bodyTop + bodyH * 0.85, cx - gW + sway, skirtBot);
      c.quadraticCurveTo(cx + sway * 0.4, skirtBot + 12 * S, cx + gW + sway, skirtBot);
      c.quadraticCurveTo(cx + hw * 1.12, bodyTop + bodyH * 0.85, cx + sh, bodyTop + 22 * S);
      c.quadraticCurveTo(cx, bodyTop - 14 * S, cx - sh, bodyTop + 22 * S); return;
    }
    if (outfit === "jubah") { // potongan pria: bahu lebar, sisi lurus, sebatas betis
      const yb = hem + (feetY - hem) * 0.62;
      c.moveTo(cx - sh * 1.12, bodyTop + 16 * S); c.lineTo(cx - hw * 0.98, yb); c.lineTo(cx + hw * 0.98, yb); c.lineTo(cx + sh * 1.12, bodyTop + 16 * S);
      c.quadraticCurveTo(cx, bodyTop - 14 * S, cx - sh * 1.12, bodyTop + 16 * S); return;
    }
    c.moveTo(cx - sh, bodyTop + 22 * S);
    c.quadraticCurveTo(cx - hw - 6 * S, bodyTop + bodyH * 0.55, cx - hw, hem);
    c.quadraticCurveTo(cx, hem + 12 * S, cx + hw, hem);
    c.quadraticCurveTo(cx + hw + 6 * S, bodyTop + bodyH * 0.55, cx + sh, bodyTop + 22 * S);
    c.quadraticCurveTo(cx, bodyTop - 14 * S, cx - sh, bodyTop + 22 * S);
  };
  const bot = outfit === "gamis" ? skirtBot + 6 * S : outfit === "jubah" ? hem + (feetY - hem) * 0.62 : hem + 6 * S;
  c.fillStyle = vg(bodyTop, bot, lite(look.body, 0.1), dark(look.body, 0.2)); torso(); c.fill();
  c.save(); torso(); c.clip();
  c.lineWidth = 6 * S; c.strokeStyle = INK;
  const faint = "rgba(0,0,30,.22)", shine = "rgba(255,255,255,.22)";
  const frontDet = vc > -0.12, backDet = vc < -0.12; // detail dada hanya bila tampak depan/samping; detail punggung bila tampak belakang
  // decal = detail dada (kerah, dasi, kancing, saku): digeser ke sisi hadap & dipipihkan saat badan berputar; tampak depan = identik dengan versi lama
  const decal = (fn: () => void) => { c.save(); c.translate(cx + vs * hw * 0.85 * (1 - Math.max(0, vc)), 0); c.scale(Math.max(0.28, vc), 1); c.translate(-cx, 0); fn(); c.restore(); };
  const bandFull = (y: number, h2: number) => { c.fillStyle = trimC; c.fillRect(0, y, W, h2); };
  if (outfit === "jubah") {
    const yb = hem + (feetY - hem) * 0.62, ys = bodyTop + bodyH * 0.7, cl = look.cloak ?? dark(look.body, 0.3), off = vs * hw * 0.5;
    for (const k of [-1, 1]) { c.fillStyle = cl; c.beginPath(); c.moveTo(cx + off + k * hw * 0.3 * kx, bodyTop); c.lineTo(cx + off + k * hw * 0.5 * kx, yb + 8 * S); c.lineTo(cx + k * hw * 1.5, yb + 8 * S); c.lineTo(cx + k * hw * 1.5, bodyTop - 10 * S); c.closePath(); c.fill(); c.lineWidth = 5 * S; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = trimC; c.lineWidth = 8 * S; c.beginPath(); c.moveTo(cx + off + k * hw * 0.37 * kx, bodyTop + 6 * S); c.lineTo(cx + off + k * hw * 0.56 * kx, yb); c.stroke(); }
    c.fillStyle = trimC; c.fillRect(cx + off - hw * 0.46 * kx, ys, hw * 0.92 * kx, 20 * S); c.lineWidth = 4 * S; c.strokeStyle = INK; c.strokeRect(cx + off - hw * 0.46 * kx, ys, hw * 0.92 * kx, 20 * S);
    if (frontDet) { c.fillRect(cx + off - 8 * S, ys + 18 * S, 22 * S, 46 * S); c.strokeRect(cx + off - 8 * S, ys + 18 * S, 22 * S, 46 * S);
      c.strokeStyle = faint; c.beginPath(); c.moveTo(cx + off, bodyTop + 14 * S); c.lineTo(cx + off, ys - 6 * S); c.stroke(); }
  } else if (outfit === "gamis") {
    c.fillStyle = trimC; c.fillRect(0, skirtBot - 17 * S, W, 40 * S);
    c.lineWidth = 4 * S; c.strokeStyle = faint;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * 22 * S * kx, hem - 20 * S); c.quadraticCurveTo(cx + i * 34 * S * kx + sway * 0.4, (hem + skirtBot) / 2, cx + i * 56 * S * kx + sway, skirtBot - 14 * S); c.stroke(); }
    c.strokeStyle = shine; c.beginPath(); c.moveTo(cx - 62 * S * kx, hem); c.quadraticCurveTo(cx - 90 * S * kx, (hem + skirtBot) / 2, cx - 108 * S * kx + sway, skirtBot - 22 * S); c.stroke();
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.32)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 30 * S); c.lineTo(cx, hem - 10 * S); c.quadraticCurveTo(cx + sway * 0.3, (hem + skirtBot) / 2, cx + sway * 0.8, skirtBot - 18 * S); c.stroke(); // jahitan tengah punggung + ritsleting
      c.fillStyle = trimC; c.beginPath(); c.roundRect(cx - 5 * S, bodyTop + bodyH * 0.3, 10 * S, bodyH * 0.55, 3 * S); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2 * S; for (let y = bodyTop + bodyH * 0.3 + 6 * S; y < bodyTop + bodyH * 0.85; y += 8 * S) { c.beginPath(); c.moveTo(cx - 3 * S, y); c.lineTo(cx + 3 * S, y); c.stroke(); }
      c.strokeStyle = faint; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - hw * 0.95, hem - 22 * S); c.quadraticCurveTo(cx, hem - 8 * S, cx + hw * 0.95, hem - 22 * S); c.stroke(); } // jahitan pinggang
  } else if (outfit === "hoodie") {
    c.fillStyle = trimC; c.fillRect(0, hem - 14 * S, W, 30 * S); // rib bawah
    c.strokeStyle = "rgba(0,0,30,.25)"; c.lineWidth = 3 * S; for (let x = -hw; x < hw; x += 14 * S) { c.beginPath(); c.moveTo(cx + x, hem - 13 * S); c.lineTo(cx + x, hem + 2 * S); c.stroke(); }
    if (frontDet) decal(() => {
      c.fillStyle = "rgba(0,0,30,.13)"; ol(5); c.beginPath(); c.moveTo(cx - 50 * S, bodyTop + bodyH * 0.5); c.lineTo(cx + 50 * S, bodyTop + bodyH * 0.5); c.lineTo(cx + 60 * S, hem - 17 * S); c.lineTo(cx - 60 * S, hem - 17 * S); c.closePath(); c.fill(); c.stroke();
      ol(6); c.strokeStyle = "#fff"; c.lineWidth = 4 * S; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 13 * S, bodyTop + 64 * S); c.lineTo(cx + s * 11 * S, bodyTop + bodyH * 0.58); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(cx + s * 11 * S, bodyTop + bodyH * 0.58 + 4 * S, 3.5 * S, 0, 7); c.fill(); }
    });
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.22)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 50 * S); c.lineTo(cx, hem - 16 * S); c.stroke(); c.beginPath(); c.moveTo(cx - hw * 0.9, bodyTop + bodyH * 0.34); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.5, cx + hw * 0.9, bodyTop + bodyH * 0.34); c.stroke(); }
    c.fillStyle = shine; c.beginPath(); c.ellipse(cx - hw * 0.7, bodyTop + bodyH * 0.45, 12 * S, 34 * S, 0.12, 0, 7); c.fill();
  } else if (outfit === "jacket" || outfit === "leather") {
    if (frontDet) decal(() => {
      c.fillStyle = look.shirt ?? "#f6f6fa"; c.beginPath(); c.moveTo(cx - 34 * S, bodyTop); c.lineTo(cx + 34 * S, bodyTop); c.lineTo(cx + 30 * S, hem + 10 * S); c.lineTo(cx - 30 * S, hem + 10 * S); c.closePath(); c.fill(); ol(5); c.stroke();
      c.fillStyle = lite(look.body, 0.12); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 40 * S, bodyTop + 52 * S); c.lineTo(cx + s * 12 * S, bodyTop + 100 * S); c.lineTo(cx + s * 30 * S, bodyTop + 66 * S); c.closePath(); c.fill(); ol(5); c.stroke(); }
    });
    bandFull(hem - 14 * S, 30 * S);
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.28)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 36 * S); c.lineTo(cx, hem - 14 * S); c.stroke(); c.beginPath(); c.moveTo(cx - hw * 0.92, bodyTop + bodyH * 0.3); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.44, cx + hw * 0.92, bodyTop + bodyH * 0.3); c.stroke(); }
    c.strokeStyle = faint; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 70 * S * kx, bodyTop + bodyH * 0.55); c.quadraticCurveTo(cx - 50 * S * kx, bodyTop + bodyH * 0.5, cx - 34 * S * kx, bodyTop + bodyH * 0.6); c.moveTo(cx + 70 * S * kx, bodyTop + bodyH * 0.6); c.quadraticCurveTo(cx + 50 * S * kx, bodyTop + bodyH * 0.55, cx + 34 * S * kx, bodyTop + bodyH * 0.64); c.stroke();
    c.fillStyle = shine; c.beginPath(); c.ellipse(cx - hw * 0.62, bodyTop + bodyH * 0.45, 9 * S, 28 * S, 0.2, 0, 7); c.fill();
  } else if (outfit === "safari") {
    c.fillStyle = trimC; c.fillRect(0, hem - 12 * S, W, 28 * S); c.globalAlpha = 0.5; c.fillStyle = trimC; c.fillRect(0, hem - 12 * S, W, 5 * S); c.globalAlpha = 1;
    if (frontDet) decal(() => {
      c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(cx, bodyTop + 70 * S); c.lineTo(cx, hem); c.stroke();
      c.fillStyle = INK; for (const k of [0.3, 0.5, 0.7]) { c.beginPath(); c.arc(cx + 9 * S, bodyTop + bodyH * k + 28 * S, 4 * S, 0, 7); c.fill(); }
      c.fillStyle = dark(look.body, 0.08); ol(5); c.beginPath(); c.roundRect(cx + 34 * S, bodyTop + bodyH * 0.42, 44 * S, 38 * S, 4 * S); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx + 34 * S, bodyTop + bodyH * 0.42 + 9 * S); c.lineTo(cx + 78 * S, bodyTop + bodyH * 0.42 + 9 * S); c.lineWidth = 3 * S; c.stroke();
    });
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.26)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 36 * S); c.lineTo(cx, hem - 12 * S); c.stroke(); c.beginPath(); c.moveTo(cx - hw * 0.92, bodyTop + bodyH * 0.3); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.44, cx + hw * 0.92, bodyTop + bodyH * 0.3); c.stroke(); }
    c.strokeStyle = faint; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 76 * S * kx, bodyTop + bodyH * 0.52); c.quadraticCurveTo(cx - 52 * S * kx, bodyTop + bodyH * 0.46, cx - 28 * S * kx, bodyTop + bodyH * 0.55); c.stroke();
    c.fillStyle = shine; c.beginPath(); c.ellipse(cx - hw * 0.66, bodyTop + bodyH * 0.45, 10 * S, 30 * S, 0.15, 0, 7); c.fill();
  } else if (outfit === "suit" || outfit === "blazer") {
    if (frontDet) decal(() => {
      c.fillStyle = look.shirt ?? "#f4f4f4"; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop + 30 * S); c.lineTo(cx + 30 * S, bodyTop + 30 * S); c.lineTo(cx, bodyTop + bodyH * 0.72); c.closePath(); c.fill(); c.stroke();
      if (look.tie && outfit === "suit") { const swy = Math.sin(p.t * 0.2) * 3 * S + (moving ? Math.sin(w!) * 5 * S : 0); c.fillStyle = look.tie; c.beginPath(); c.moveTo(cx, bodyTop + 56 * S); c.lineTo(cx + 13 * S, bodyTop + 76 * S); c.lineTo(cx + swy, bodyTop + bodyH * 0.9); c.lineTo(cx - 13 * S, bodyTop + 76 * S); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.moveTo(cx - 44 * S, bodyTop + 30 * S); c.lineTo(cx, bodyTop + bodyH * 0.74); c.lineTo(cx + 44 * S, bodyTop + 30 * S); c.stroke();
      c.fillStyle = INK; for (const k of [0.82, 0.93]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.5 * S, 0, 7); c.fill(); }
    });
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.3)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 36 * S); c.lineTo(cx, hem + 6 * S); c.stroke(); // jahitan tengah + belahan belakang jas
      c.beginPath(); c.moveTo(cx, hem - 46 * S); c.lineTo(cx - 9 * S, hem + 8 * S); c.moveTo(cx, hem - 46 * S); c.lineTo(cx + 9 * S, hem + 8 * S); c.stroke();
      c.beginPath(); c.moveTo(cx - hw * 0.9, bodyTop + bodyH * 0.3); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.44, cx + hw * 0.9, bodyTop + bodyH * 0.3); c.stroke(); }
    c.fillStyle = shine; c.beginPath(); c.ellipse(cx - hw * 0.62, bodyTop + bodyH * 0.45, 9 * S, 28 * S, 0.2, 0, 7); c.fill();
  } else { // shirt / tunic: baju longgar dengan ban bawah
    c.fillStyle = vg(hem - 18 * S, hem + 14 * S, lite(trimC, 0.08), trimC); c.fillRect(0, hem - 17 * S, W, 36 * S);
    c.strokeStyle = faint; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 70 * S * kx, hem - 40 * S); c.quadraticCurveTo(cx - 54 * S * kx, hem - 52 * S, cx - 30 * S * kx, hem - 34 * S); c.moveTo(cx + 74 * S * kx, hem - 44 * S); c.quadraticCurveTo(cx + 56 * S * kx, hem - 54 * S, cx + 34 * S * kx, hem - 36 * S); c.stroke();
    if (backDet) { c.strokeStyle = "rgba(0,0,30,.26)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop + 36 * S); c.lineTo(cx, hem - 17 * S); c.stroke(); c.beginPath(); c.moveTo(cx - hw * 0.92, bodyTop + bodyH * 0.3); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.44, cx + hw * 0.92, bodyTop + bodyH * 0.3); c.stroke(); // jahitan tengah + yoke bahu
      c.fillStyle = "rgba(0,0,30,.07)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * hw * 0.42, bodyTop + bodyH * 0.5, 20 * S * kx, 34 * S, s * 0.12, 0, 7); c.fill(); } }
    c.fillStyle = shine; c.beginPath(); c.ellipse(cx - hw * 0.62, bodyTop + bodyH * 0.55, 10 * S, 32 * S, 0.18, 0, 7); c.fill();
  }
  if (sa > 0.45 && avc < 0.9) { c.strokeStyle = "rgba(0,0,30,.2)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - dir * hw * 0.28, bodyTop + 34 * S); c.quadraticCurveTo(cx - dir * hw * 0.4, bodyTop + bodyH * 0.55, cx - dir * hw * 0.34, hem - 10 * S); c.stroke(); } // jahitan samping baju
  if (look.pattern === "flower") { // motif bunga kecil berulang (selang-seling) di seluruh badan / gamis; motif bergeser & merapat saat badan berputar
    const pc = look.patternColor ?? "#f2d27a", step = 46 * S, ctr = lite(look.body, 0.55), spx = 40 * S * kx, shf = -vs * 14 * S;
    for (let yy = bodyTop + 34 * S, row = 0; yy < bot; yy += step, row++) for (let k = -5; k <= 5; k++) {
      const fx = cx + k * spx + (row % 2) * spx * 0.5 + shf, fr = 6.5 * S * (0.75 + 0.25 * avc); c.fillStyle = pc;
      for (let a = 0; a < 5; a++) { c.beginPath(); c.arc(fx + Math.cos(a * 1.2566) * fr, yy + Math.sin(a * 1.2566) * fr, fr * 0.78, 0, 7); c.fill(); }
      c.fillStyle = ctr; c.beginPath(); c.arc(fx, yy, fr * 0.5, 0, 7); c.fill();
    }
  }
  // bentuk 3D: sisi kanan lebih gelap
  const g = c.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, "rgba(255,255,255,.08)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,20,.30)"); c.fillStyle = g; c.fillRect(0, bodyTop - 20, W, bot - bodyTop + 40);
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 10 * S; torso(); c.stroke();
  if ((look.apron || look.towel) && frontDet) { // v1.3 celemek & handuk (hanya tampak depan/samping)
    c.save(); c.translate(cx + vs * hw * 0.5 * (1 - Math.max(0, vc)), 0); c.scale(Math.max(0.3, vc), 1); c.translate(-cx, 0);
    if (look.apron) {
      const bib = look.apronKind !== "waist", yTop = bib ? bodyTop + 46 * S : hem - 8 * S, yBot = bib ? (outfit === "gamis" ? hem + (skirtBot - hem) * 0.5 : hem + 26 * S) : hem + 84 * S, wT = bib ? hw * 0.56 : hw * 0.8, wB = bib ? hw * 0.8 : hw * 0.84;
      const ap = () => { c.beginPath(); c.moveTo(cx - wT, yTop); c.lineTo(cx + wT, yTop); c.lineTo(cx + wB, yBot); c.lineTo(cx - wB, yBot); c.closePath(); };
      c.fillStyle = look.apron; ap(); c.fill();
      if (look.apronStripe) { c.save(); ap(); c.clip(); c.strokeStyle = look.apronStripe; c.lineWidth = 3 * S; for (let x = -wB; x <= wB; x += 17 * S) { c.beginPath(); c.moveTo(cx + x, yTop); c.lineTo(cx + x, yBot); c.stroke(); } c.restore(); }
      c.strokeStyle = "rgba(0,0,30,.22)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - wB * 0.7, yBot - (yBot - yTop) * 0.55); c.quadraticCurveTo(cx, yBot - (yBot - yTop) * 0.45, cx + wB * 0.7, yBot - (yBot - yTop) * 0.55); c.stroke();
      ol(6); ap(); c.stroke();
    }
    if (look.towel) { c.fillStyle = look.towel; ol(5); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(cx + sg * hw * 0.2, bodyTop - 2 * S); c.lineTo(cx + sg * hw * 0.56, bodyTop + 2 * S); c.lineTo(cx + sg * hw * 0.5, bodyTop + 96 * S); c.lineTo(cx + sg * hw * 0.16, bodyTop + 90 * S); c.closePath(); c.fill(); c.stroke(); } }
    c.restore();
  }
  if (outfit === "hoodie" && backDet) { // tudung hoodie tampak dari belakang: kantong kain di belakang kepala
    c.fillStyle = vg(bodyTop - 30 * S, bodyTop + 50 * S, lite(look.body, 0.06), dark(look.body, 0.16)); ol(8); c.beginPath(); c.ellipse(cx, bodyTop + 8 * S, hw * 0.74, 44 * S, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,30,.22)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, bodyTop - 30 * S); c.quadraticCurveTo(cx - 8 * S, bodyTop + 10 * S, cx, bodyTop + 48 * S); c.stroke();
  }
  if (look.bag) { // tas selempang: tali diagonal + tas kecil di pinggul (tampak belakang: dicerminkan)
    c.save(); if (vc < -0.05) { c.translate(cx * 2, 0); c.scale(-1, 1); }
    c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 11 * S; c.beginPath(); c.moveTo(cx - sh * 0.75, bodyTop + 34 * S); c.lineTo(cx + hw * 0.78, hem - 26 * S); c.stroke();
    c.strokeStyle = look.bag; c.lineWidth = 5.5 * S; c.beginPath(); c.moveTo(cx - sh * 0.75, bodyTop + 34 * S); c.lineTo(cx + hw * 0.78, hem - 26 * S); c.stroke();
    c.fillStyle = vg(hem - 52 * S, hem - 4 * S, lite(look.bag, 0.14), dark(look.bag, 0.16)); ol(6); c.beginPath(); c.roundRect(cx + hw * 0.5, hem - 52 * S, 50 * S, 42 * S, 9 * S); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx + hw * 0.5, hem - 38 * S); c.lineTo(cx + hw * 0.5 + 50 * S, hem - 38 * S); c.lineWidth = 3.5 * S; c.stroke(); c.restore();
  }
  if (look.badge && frontDet) { decal(() => { const swb = Math.sin(p.t * 0.15) * 2 * S + (moving ? Math.sin(w!) * 4 * S : 0); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4 * S; c.fillRect(cx + 26 * S + swb, bodyTop + bodyH * 0.5, 36 * S, 46 * S); c.strokeRect(cx + 26 * S + swb, bodyTop + bodyH * 0.5, 36 * S, 46 * S); c.fillStyle = look.badge!; c.fillRect(cx + 30 * S + swb, bodyTop + bodyH * 0.5 + 4 * S, 28 * S, 11 * S); c.fillStyle = "#99a"; c.fillRect(cx + 32 * S + swb, bodyTop + bodyH * 0.5 + 22 * S, 24 * S, 4 * S); c.fillRect(cx + 32 * S + swb, bodyTop + bodyH * 0.5 + 31 * S, 16 * S, 4 * S); }); }

  const ftn = vc === 1 && sa === 0 ? Math.max(-1, Math.min(1, p.faceTurn ?? 0)) : 0, hAng = ftn * 0.8; // v23 sudut kepala (rad); selain tampak depan = sudut tubuh
  const hvs = ftn ? Math.sin(hAng) : vs, hvc = ftn ? Math.cos(hAng) : vc, hsa = Math.abs(hvs), hdir = hvs < 0 ? -1 : 1, havc = Math.abs(hvc);
  /* ---------- head geometry ---------- */
  const hy = hyBase + Math.sin(p.t * 0.12) * 1.5 * S + (p.talk ?? 0) * Math.sin(p.t * 0.95) * 1.2 * S + (moving ? Math.sin((w ?? 0) * 2) * 3 * S * amp : 0), hx = hxBase + hvs * hr * 0.06;
  const hc = look.hairColor ?? "#2a1a12", hair = look.hair ?? "none";
  const hairCol = hair === "grey" ? (look.hairColor ?? "#b3b4bf") : hc; // rambut uban/putih memakai hairColor karakter (default abu #b3b4bf)
  const R = hr, m = p.mood ?? "smile";
  const faceR = hij ? R * 0.84 : hair === "bob" ? R * 0.88 : R; // radius wajah (non-hijab)
  const eyeY = hy + R * (hij ? 0.06 : 0.03);
  const skin = look.skin;
  const faceGrad = (x: number, y: number, r: number) => { const gg = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15); gg.addColorStop(0, lite(skin, 0.3)); gg.addColorStop(0.55, skin); gg.addColorStop(1, dark(skin, 0.2)); return gg; };
  // sudut pandang kepala: th = 0 depan, π/2 profil, π belakang. Wajah = "stiker" di bola kepala: bergeser ke sisi hadap, menyempit, dan hilang saat membelakangi.
  const HP = Math.PI / 2, th = Math.atan2(hsa, hvc);
  const ev = Math.max(0, Math.min(1, (hvc + 0.12) / 0.22)); // keterlihatan wajah
  const ovRx = R * (0.5 + 0.3 * Math.max(0, hvc)) * Math.min(1, ev * 1.6), ovX = hx + hvs * R * (0.62 * Math.min(1, hsa * 1.4)), ovY = hy + 0.08 * R, ovRy = 0.86 * R; // bukaan wajah hijab: saat menyamping melebar ke sisi hadap sehingga profil wajah (dahi-hidung-dagu) menyembul di tepi kain
  const pf = hij && hsa > 0.75 && hvc > -0.1; // pf = wajah berhijab tampak profil: kontur dahi-hidung-bibir-dagu sungguhan (bukan oval)
  const hEdge = Math.abs(ovX - hx) + ovRx; // tepi depan wajah (satuan px, dari pusat kepala)
  const fcx = hx + hvs * R * (pf ? 0.84 : hij ? 0.66 : 0.6), hsep = pf ? R * 0.1 : R * (0.38 * Math.max(0, hvc) + 0.12 * hsa);
  const exA = fcx - hsep, exB = fcx + hsep, nearA = hdir > 0;
  const farK = pf ? 0 : Math.max(0, 1 - (hsa / 0.9) ** 2), nearK = 1 - 0.18 * hsa;
  const wA = ev * (nearA ? nearK : farK), wB = ev * (nearA ? farK : nearK); // lebar relatif mata kiri/kanan layar (mata jauh menyempit lalu hilang)
  const mcx = pf ? hx + hvs * R * 0.9 : hij && hsa > 0.05 ? hx + hvs * Math.min(R * 0.9, hEdge * 0.86) : hx + hvs * R * 0.74, sm = 0.34 + 0.66 * Math.max(0, hvc), myC = hy + R * (hij ? 0.5 : 0.46);
  const withMir = (fn: () => void) => { c.save(); if (hdir < 0) { c.translate(hx * 2, 0); c.scale(-1, 1); } fn(); c.restore(); }; // gambar bentuk "menghadap kanan", dicerminkan bila menghadap kiri

  for (const a of arms) if (a.layer === 3) drawArm(a); // hijab tampak samping: lengan dekat di bawah kain
  /* ---------- HIJAB MODERN: layer belakang (pashmina) + bros ---------- */
  if (hij) {
    const hj = look.hijab!, HS = look.hijabStyle ?? "pashmina";
    const swayH = moving ? Math.sin(w! - 0.9) * 8 * S * amp : Math.sin(p.t * 0.07) * 1.8 * S; // ujung kain ikut bergoyang
    // 1) layer belakang: kerudung jatuh ke dada/punggung; panjang tergantung gaya (sport pendek, bergo panjang)
    const backBot = bodyTop + bodyH * (HS === "sport" ? 0.42 : HS === "segi" ? 0.68 : HS === "bergo" ? 0.84 : 0.8);
    const lc = Math.min(bodyTop + bodyH * 0.4, backBot - 8 * S), cxH = cx - hdir * hsa * 8 * S;
    const wp = Math.min(1, hsa * 1.3) * Math.min(1, Math.max(0, (hvc + 0.3) / 0.4)), bkX = hx - hdir * R * 0.66, frX = hx + hdir * R * 0.1; // wp = bobot tampak samping; bkX/frX = tepi belakang/depan kain yang jatuh lurus dari kepala
    const axR = (o: number) => o + ((hdir > 0 ? frX : bkX) - o) * wp, axL = (o: number) => o + ((hdir > 0 ? bkX : frX) - o) * wp, axC = (o: number) => o + ((bkX + frX) / 2 - o) * wp;
    const backLayer = () => {
      c.beginPath(); c.moveTo(hx, hy - 1.17 * R);
      c.bezierCurveTo(hx + 0.64 * R, hy - 1.17 * R, hx + 1.07 * R, hy - 0.74 * R, hx + 1.07 * R, hy - 0.04 * R);
      c.bezierCurveTo(hx + 1.07 * R, hy + 0.5 * R, hx + 0.97 * R, hy + 0.72 * R, axR(cxH + sh * 1.0), bodyTop + bodyH * 0.22);
      c.bezierCurveTo(axR(cxH + sh * 1.1), Math.min(bodyTop + bodyH * 0.5, backBot - 10 * S), axR(cxH + sh * 0.72), backBot - 4 * S, axC(cxH + 22 * S * kx) + swayH, backBot);
      c.bezierCurveTo(axC(cxH - 18 * S * kx) + swayH, backBot + 4 * S, axL(cxH - sh * 0.86), Math.min(bodyTop + bodyH * 0.7, backBot - 2 * S), axL(cxH - sh * 1.04), lc);
      c.bezierCurveTo(axL(cxH - sh * 1.04), bodyTop + bodyH * 0.2, hx - 0.97 * R, hy + 0.7 * R, hx - 1.07 * R, hy - 0.04 * R);
      c.bezierCurveTo(hx - 1.07 * R, hy - 0.74 * R, hx - 0.64 * R, hy - 1.17 * R, hx, hy - 1.17 * R); c.closePath();
    };
    c.fillStyle = vg(hy - 1.2 * R, backBot, lite(hj, 0.2), dark(hj, 0.22)); backLayer(); c.fill();
    c.save(); backLayer(); c.clip();
    const sg = c.createLinearGradient(cx - sh, 0, cx + sh, 0); sg.addColorStop(0, "rgba(255,255,255,.08)"); sg.addColorStop(0.6, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,30,.28)"); c.fillStyle = sg; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,.26)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cxH - sh * 0.94, bodyTop + bodyH * 0.3); c.quadraticCurveTo(cxH - sh * 0.9, bodyTop + bodyH * 0.5, cxH - sh * 0.7, Math.min(bodyTop + bodyH * 0.66, backBot - 6 * S)); c.stroke();
    if (hsa > 0.3 && hvc > -0.4) { // samping: lipatan kain jatuh dari belakang telinga ke punggung
      c.strokeStyle = "rgba(0,0,30,.17)"; c.lineWidth = 3.5 * S; for (const k of [0.2, 0.55]) { c.beginPath(); c.moveTo(hx - hdir * R * (0.2 + k * 0.5), hy + R * 0.35); c.quadraticCurveTo(cxH - hdir * sh * (0.4 + k * 0.4), bodyTop + bodyH * 0.2, cxH - hdir * sh * (0.3 + k * 0.5) + swayH * 0.5, backBot - 10 * S); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(hx - hdir * R * 0.9, hy - R * 0.2); c.quadraticCurveTo(hx - hdir * R * 0.95, hy + R * 0.4, cxH - hdir * sh * 0.85, bodyTop + bodyH * 0.18); c.stroke();
    }
    if (hvc < -0.12) { // tampak belakang: lipatan kain dari ubun-ubun, tepi lapisan penutup kepala, lipatan jatuh di punggung, peniti
      c.globalAlpha = Math.min(1, (-hvc - 0.12) / 0.4);
      c.strokeStyle = "rgba(0,0,30,.17)"; c.lineWidth = 3.5 * S;
      for (const k of [-0.8, -0.42, 0, 0.42, 0.8]) { c.beginPath(); c.moveTo(hx + k * R * 0.28, hy - R * 0.98); c.quadraticCurveTo(hx + k * R * 1.02, hy - R * 0.15, hx + k * R * 0.95, hy + R * 0.6); c.stroke(); }
      c.beginPath(); c.moveTo(hx - R * 1.1, hy + R * 0.4); c.quadraticCurveTo(hx, hy + R * 1.3, hx + R * 1.1, hy + R * 0.4); c.lineTo(hx + R * 1.2, hy + R * 1.7); c.lineTo(hx - R * 1.2, hy + R * 1.7); c.closePath(); c.fillStyle = "rgba(0,0,30,.15)"; c.fill();
      c.beginPath(); c.moveTo(hx - R * 1.1, hy + R * 0.4); c.quadraticCurveTo(hx, hy + R * 1.3, hx + R * 1.1, hy + R * 0.4); c.strokeStyle = INK; c.lineWidth = 6 * S; c.stroke();
      c.strokeStyle = "rgba(0,0,30,.17)"; c.lineWidth = 3.5 * S; for (const k of [-0.62, -0.2, 0.22, 0.62]) { c.beginPath(); c.moveTo(cxH + k * sh * 0.6, hy + R * 1.12); c.quadraticCurveTo(cxH + k * sh * 0.9 + swayH * 0.4, (hy + backBot) / 2 + R * 0.25, cxH + k * sh * 0.82 + swayH * 0.8, backBot - 6 * S); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 4.5 * S; c.beginPath(); c.moveTo(hx - R * 0.72, hy - R * 0.62); c.quadraticCurveTo(hx - R * 0.9, hy - R * 0.1, hx - R * 0.78, hy + R * 0.3); c.stroke();
      c.fillStyle = look.pin ?? "#f6c945"; ol(4.5); c.beginPath(); c.arc(hx + R * 0.36, hy + R * 0.78, 7.5 * S, 0, 7); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(hx + R * 0.36 - 2 * S, hy + R * 0.78 - 2.2 * S, 2.2 * S, 0, 7); c.fill();
      c.globalAlpha = 1;
    }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 10 * S; backLayer(); c.stroke();
    // (bib pashmina/segi + bros dada dari versi lama tidak pernah tampil karena bug nama variabel; tampilan depan sengaja dipertahankan seperti sekarang)
  }
  // arms layer 1 (di depan badan / hijab, di belakang kepala)
  for (const a of arms) if (a.layer === 1) drawArm(a);
  const hTilt = p.headTilt ?? 0; if (hTilt) { c.save(); c.translate(hxBase, bodyTop + 6 * S); c.rotate(hTilt); c.translate(-hxBase, -(bodyTop + 6 * S)); }

  /* ---------- infrastruktur rambut / topi: garis rambut = kurva bezier yang berubah mengikuti sudut pandang ---------- */
  type Pt = [number, number]; type LK = { a0: number; a1: number; c1: Pt; c2: Pt };
  const TAU = Math.PI * 2, A0 = (x: number, y: number) => { const a = Math.atan2(y, x); return a < 0 ? a + TAU : a; }, A1 = (x: number, y: number) => { const a = Math.atan2(y, x); return a < 2 ? a + TAU : a; };
  const mixLK = (A: LK, B: LK, k: number): LK => ({ a0: A.a0 + (B.a0 - A.a0) * k, a1: A.a1 + (B.a1 - A.a1) * k, c1: [A.c1[0] + (B.c1[0] - A.c1[0]) * k, A.c1[1] + (B.c1[1] - A.c1[1]) * k], c2: [A.c2[0] + (B.c2[0] - A.c2[0]) * k, A.c2[1] + (B.c2[1] - A.c2[1]) * k] });
  const kB = Math.min(1, (th - HP) / (HP * 0.4)), kBs = kB * kB * (3 - 2 * kB); // setelah profil, rambut cepat menutup seluruh kepala
  const morph = (F: LK, Pf: LK, Bk: LK): LK => th <= HP ? mixLK(F, Pf, th / HP) : mixLK(Pf, Bk, kBs);
  const mixPt = (F: Pt, Pf: Pt, Bk: Pt): Pt => { const A = th <= HP ? F : Pf, B = th <= HP ? Pf : Bk, k = th <= HP ? th / HP : kBs; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; };
  const KEYS = { // [depan, profil(menghadap kanan), belakang]
    short: [{ a0: A0(-0.954, -0.3), a1: A1(0.954, -0.3), c1: [-0.318, -0.133], c2: [0.318, -0.133] }, { a0: A0(-0.7, 0.72), a1: A1(0.97, -0.25), c1: [-0.15, 0.55], c2: [0.0, -0.35] }, { a0: A0(-0.87, 0.5), a1: A1(0.87, 0.5), c1: [-0.4, 0.78], c2: [0.4, 0.78] }],
    swept: [{ a0: A0(-0.954, -0.3), a1: A1(0.954, -0.3), c1: [-0.318, 0.033], c2: [0.318, 0.033] }, { a0: A0(-0.7, 0.72), a1: A1(0.97, -0.2), c1: [-0.15, 0.55], c2: [0.0, -0.3] }, { a0: A0(-0.87, 0.5), a1: A1(0.87, 0.5), c1: [-0.4, 0.78], c2: [0.4, 0.78] }],
    cap: [{ a0: A0(-0.8, -0.6), a1: A1(0.8, -0.6), c1: [-0.27, -0.55], c2: [0.27, -0.55] }, { a0: A0(-0.7, 0.72), a1: A1(0.92, -0.4), c1: [-0.15, 0.55], c2: [0.1, -0.45] }, { a0: A0(-0.87, 0.5), a1: A1(0.87, 0.5), c1: [-0.4, 0.78], c2: [0.4, 0.78] }],
    hat: [{ a0: A0(-0.98, -0.2), a1: A1(0.98, -0.2), c1: [-0.327, -0.067], c2: [0.327, -0.067] }, { a0: A0(-0.9, 0.42), a1: A1(0.98, -0.2), c1: [-0.45, 0.4], c2: [0.35, -0.05] }, { a0: A0(-0.93, 0.38), a1: A1(0.93, 0.38), c1: [-0.4, 0.62], c2: [0.4, 0.62] }],
  } as Record<string, LK[]>;
  const bez = (L: LK, rr: number, t: number): Pt => {
    const p0: Pt = [hx + Math.cos(L.a0) * rr, hy + Math.sin(L.a0) * rr], p1: Pt = [hx + Math.cos(L.a1) * rr, hy + Math.sin(L.a1) * rr], q1: Pt = [hx + L.c1[0] * R, hy + L.c1[1] * R], q2: Pt = [hx + L.c2[0] * R, hy + L.c2[1] * R], u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * q1[0] + 3 * u * t * t * q2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * q1[1] + 3 * u * t * t * q2[1] + t * t * t * p1[1]];
  };
  // wilayah rambut = bagian lingkaran kepala di atas/belakang garis rambut L (amp > 0: tepi bergerigi / jumbai rambut)
  const regionPath = (L: LK, rr: number, amp: number) => {
    c.beginPath(); c.arc(hx, hy, rr, L.a0, L.a1);
    if (amp <= 0) { const p0 = bez(L, rr, 0); c.bezierCurveTo(hx + L.c2[0] * R, hy + L.c2[1] * R, hx + L.c1[0] * R, hy + L.c1[1] * R, p0[0], p0[1]); }
    else { const N = 22; for (let i = 1; i <= N; i++) { const t = 1 - i / N; let [x, y] = bez(L, rr, t);
      if (i % 2 === 1 && i < N) { const [x2, y2] = bez(L, rr, Math.max(0, t - 0.02)), [x1, y1] = bez(L, rr, Math.min(1, t + 0.02)); let nx = -(y2 - y1), ny = x2 - x1; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; if (nx * (hx - x) + ny * (hy - rr - y) > 0) { nx = -nx; ny = -ny; } const kk = amp * R * (0.55 + 0.45 * ((i * 37) % 7) / 6) * Math.sin(Math.PI * t); x += nx * kk; y += ny * kk; }
      c.lineTo(x, y); } c.closePath(); }
  };
  const hairDetail = (L: LK, rr: number, whorl: Pt, strand: string, glint: string) => { // helai rambut mengalir dari pusaran ke garis rambut + kilau
    const W0: Pt = [hx + whorl[0] * R, hy + whorl[1] * R]; c.lineCap = "round";
    for (let i = 1; i < 10; i++) { const t = i / 10, pt = bez(L, rr, t), dx = pt[0] - W0[0], dy = pt[1] - W0[1], sg2 = i % 2 ? 1 : -1;
      c.beginPath(); c.moveTo(W0[0] + dx * 0.2, W0[1] + dy * 0.2); c.quadraticCurveTo(W0[0] + dx * 0.55 + sg2 * dy * 0.12, W0[1] + dy * 0.55 - sg2 * dx * 0.12, pt[0] - dx * 0.03, pt[1] - dy * 0.03); c.strokeStyle = strand; c.lineWidth = (2.6 + (i % 3) * 0.9) * S; c.stroke(); }
    c.strokeStyle = glint; c.lineWidth = 4.5 * S; c.beginPath(); c.arc(hx, hy, rr * 0.8, Math.PI * 1.17, Math.PI * 1.42); c.stroke();
    c.lineWidth = 3 * S; c.beginPath(); c.arc(hx, hy, rr * 0.66, Math.PI * 1.5, Math.PI * 1.62); c.stroke();
  };
  const isLightHair = (col: string) => { const [r, g2, b] = rgb(col); return (r + g2 + b) / 3 > 150; };
  const drawHair = (kind: "short" | "swept" | "cap" | "hat", col: string, rr: number, amp: number) => {
    const [F, Pf, Bk] = KEYS[kind], L = morph(F, Pf, Bk), whorl = mixPt([0.22, -0.88], [-0.22, -0.62], [0.0, -0.42]), light = isLightHair(col);
    withMir(() => {
      regionPath(L, rr, amp); c.fillStyle = vg(hy - rr, hy + rr * 0.9, lite(col, 0.16), dark(col, 0.1)); c.fill();
      c.save(); regionPath(L, rr, amp); c.clip(); hairDetail(L, rr, whorl, light ? "rgba(70,70,100,.22)" : "rgba(255,255,255,.13)", light ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.38)");
      if (th > HP * 0.6) { const nap = c.createLinearGradient(0, hy, 0, hy + R); nap.addColorStop(0, "rgba(0,0,0,0)"); nap.addColorStop(1, "rgba(0,0,20,.22)"); c.fillStyle = nap; c.fillRect(hx - R * 1.3, hy, R * 2.6, R * 1.2); } // bayangan di tengkuk
      c.restore(); regionPath(L, rr, amp); c.lineJoin = "round"; ol(9); c.stroke();
    });
  };
  const ear = (x: number, y: number, k: number) => {
    c.save(); c.translate(x, y); c.scale(Math.max(0.4, k), 1); const eg = c.createLinearGradient(0, -25 * S, 0, 25 * S); eg.addColorStop(0, lite(skin, 0.14)); eg.addColorStop(1, dark(skin, 0.1));
    c.fillStyle = eg; ol(5); c.beginPath(); c.ellipse(0, 0, 17 * S, 25 * S, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = "rgba(120,50,30,.5)"; c.lineWidth = 3 * S; c.beginPath(); c.arc(1 * S, 2 * S, 8 * S, -1.2, 1.9); c.stroke(); c.restore();
  };

  /* ---------- kepala ---------- */
  c.strokeStyle = INK;
  const bellPath = () => { c.beginPath(); c.ellipse(hx, hy + R * 0.05, R * 1.04, R * 1.1, 0, Math.PI, Math.PI * 2); c.lineTo(hx + R * 1.04, hy + R * 0.7); c.quadraticCurveTo(hx + R * 1.04, hy + R * 0.98, hx + R * 0.8, hy + R * 0.98); c.lineTo(hx - R * 0.8, hy + R * 0.98); c.quadraticCurveTo(hx - R * 1.04, hy + R * 0.98, hx - R * 1.04, hy + R * 0.7); c.closePath(); };
  const drawBell = () => { // rambut bob: bentuk lonceng sampai dagu; saat menyamping bergeser ke belakang kepala, saat membelakangi menutup seluruh kepala
    c.save(); c.translate(hx - hdir * hsa * R * 0.32, 0); c.scale(0.74 + 0.26 * havc, 1); c.translate(-hx, 0);
    c.fillStyle = vg(hy - R, hy + R, lite(hc, 0.14), dark(hc, 0.1)); bellPath(); c.fill(); c.save(); bellPath(); c.clip();
    c.strokeStyle = isLightHair(hc) ? "rgba(70,70,100,.22)" : "rgba(255,255,255,.13)"; c.lineWidth = 3.2 * S; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(hx + i * R * 0.1, hy - R * 0.8); c.quadraticCurveTo(hx + i * R * 0.24, hy, hx + i * R * 0.27, hy + R * 0.95); c.stroke(); }
    c.restore(); c.lineWidth = 10 * S; c.strokeStyle = INK; bellPath(); c.stroke(); c.restore();
  };
  if (!hij) {
    const bellFront = hair === "bob" && hvc < -0.3;
    if (hair === "bob" && !bellFront) drawBell();
    if (look.hat || look.headwear === "peci" || hair !== "none") { /* telinga/ rambut digambar setelah dasar kepala */ }
    c.lineWidth = 10 * S; c.fillStyle = faceGrad(hx, hy, faceR); c.beginPath(); c.arc(hx, hy, faceR, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 10 * S; c.beginPath(); c.arc(hx, hy, faceR, 0, 7); c.stroke();
    if (bellFront) drawBell();
  } else if (pf && ev > 0.3) {
    // profil wajah berhijab: wajah = lingkaran kepala yang rapi (seperti tokoh non-hijab) yang "muncul" dari bawah tepi kain; kain menutupi belakang & atas
    const bandY = eyeY - 0.47 * R, fcol = look.hijabInner ?? lite(look.hijab!, 0.55), fcx0 = hx + R * 0.2, fcy0 = hy + R * 0.05, fr = R * 0.95;
    const faceP = () => { const ty = -0.92, by = 0.9, tx = Math.sqrt(Math.max(0, 0.95 * 0.95 - ty * ty)), bx = Math.sqrt(Math.max(0, 0.95 * 0.95 - by * by)); c.beginPath(); c.moveTo(fcx0 + tx * R, fcy0 + ty * R); c.arc(fcx0, fcy0, fr, Math.atan2(ty, tx), Math.atan2(by, bx)); c.quadraticCurveTo(hx + R * 0.08, hy + R * 0.0, fcx0 + tx * R, fcy0 + ty * R); c.closePath(); };
    withMir(() => {
      faceP(); c.fillStyle = faceGrad(fcx0, fcy0, fr); c.fill();
      c.save(); faceP(); c.clip();
      const sh2 = c.createLinearGradient(hx + R * 0.1, 0, hx + R * 0.6, 0); sh2.addColorStop(0, "rgba(40,15,10,.34)"); sh2.addColorStop(1, "rgba(40,15,10,0)"); c.fillStyle = sh2; c.fillRect(hx, hy - R, R * 0.8, R * 2.1); // bayangan di bawah tepi kain
      c.beginPath(); c.moveTo(hx, hy - R); c.lineTo(hx + R * 1.3, hy - R); c.lineTo(hx + R * 1.3, bandY + 0.16 * R); c.quadraticCurveTo(hx + R * 0.7, bandY - 0.05 * R, hx, bandY + 0.2 * R); c.closePath(); c.fillStyle = vg(hy - 0.8 * R, bandY, lite(fcol, 0.1), fcol); c.fill(); // ciput di dahi
      c.strokeStyle = INK; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(hx, bandY + 0.2 * R); c.quadraticCurveTo(hx + R * 0.7, bandY - 0.05 * R, hx + R * 1.3, bandY + 0.16 * R); c.stroke();
      c.restore();
      c.strokeStyle = INK; c.lineJoin = "round"; c.lineWidth = 4.5 * S; faceP(); c.stroke(); // tepi kain (tipis)
      c.lineWidth = 9 * S; c.beginPath(); c.arc(fcx0, fcy0, fr, -1.2, 1.25); c.stroke(); // kontur wajah depan (tebal)
    });
  } else if (ovRx > 0.05 * R) {
    // bukaan wajah hijab (elips) + ciput (dalaman) terlihat di dahi
    const ox = ovX, oy = ovY, rx = ovRx, ry = ovRy, bandY = eyeY - 0.47 * R;
    c.fillStyle = faceGrad(ox, oy, ry); c.beginPath(); c.ellipse(ox, oy, rx, ry, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(ox, oy, rx, ry, 0, 0, 7); c.clip();
    const band = () => { c.beginPath(); c.moveTo(ox - rx - 10 * S, oy - ry - 10 * S); c.lineTo(ox + rx + 10 * S, oy - ry - 10 * S); c.lineTo(ox + rx + 10 * S, bandY + 0.06 * R); c.quadraticCurveTo(ox, bandY - 0.16 * R, ox - rx - 10 * S, bandY + 0.06 * R); c.closePath(); };
    c.fillStyle = vg(oy - ry, bandY + 0.06 * R, lite(look.hijabInner ?? lite(look.hijab!, 0.55), 0.1), look.hijabInner ?? lite(look.hijab!, 0.55)); band(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5.5 * S; c.beginPath(); c.moveTo(ox - rx - 10 * S, bandY + 0.06 * R); c.quadraticCurveTo(ox, bandY - 0.16 * R, ox + rx + 10 * S, bandY + 0.06 * R); c.stroke();
    c.fillStyle = "rgba(0,0,30,.10)"; c.beginPath(); c.ellipse(ox, bandY + 0.09 * R, rx, 0.07 * R, 0, 0, 7); c.fill(); // bayangan ciput di dahi
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 9 * S; c.beginPath(); c.ellipse(ox, oy, rx, ry, 0, 0, 7); c.stroke();
  }
  if (hij) { // kilau satin di sisi kiri atas kerudung
    c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 4.5 * S; c.beginPath(); c.arc(hx, hy - 0.02 * R, 1.0 * R, Math.PI * 1.12, Math.PI * 1.38); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 3.5 * S; c.beginPath(); c.arc(hx, hy - 0.02 * R, 1.0 * R, Math.PI * 0.62, Math.PI * 0.78); c.stroke();
  }
  // pipi merona (selalu ada saat wajah terlihat; lebih merah saat takut)
  if (ev > 0) { const bl = (0.3 + Math.min(0.3, nerv * 0.25) + (m === "shock" || m === "worry" || m === "sad" || m === "cry" || m === "regret" ? 0.12 : 0) + (m === "shy" ? 0.28 : 0)) * ev; c.save(); c.beginPath(); if (pf) c.arc(hx + hvs * R * 0.2, hy + 0.05 * R, 0.9 * R, 0, 7); else if (hij) c.ellipse(ovX, ovY, Math.max(ovRx, 1), ovRy, 0, 0, 7); else c.arc(hx, hy, faceR, 0, 7); c.clip();
    c.fillStyle = `rgba(255,105,120,${bl})`; const chH = pf ? R * 0.1 : R * (0.56 * Math.max(0, hvc) + 0.2 * hsa); for (const [cxk, cw, isNear] of [[fcx - chH, wA, nearA], [fcx + chH, wB, !nearA]] as [number, number, boolean][]) { if (cw < 0.06 || (pf && !isNear)) continue; c.beginPath(); c.ellipse(cxk, hy + R * 0.36, R * 0.2 * cw, R * 0.12, 0, 0, 7); c.fill(); } c.restore(); }

  /* ---------- rambut / topi ---------- */
  if (!hij) {
    const hairKind = hair === "swept" ? "swept" : "short", hasHair = hair === "short" || hair === "swept" || hair === "grey" || hair === "pony";
    if (look.headwear === "sorban") {
      const col = look.hat ?? "#f1e7cf";
      withMir(() => {
        c.fillStyle = dark(col, 0.1); ol(7); c.beginPath(); c.moveTo(hx + 0.86 * R, hy - 0.6 * R); c.quadraticCurveTo(hx + 1.38 * R, hy - 0.1 * R, hx + 1.2 * R, hy + 0.95 * R); c.lineTo(hx + 0.9 * R, hy + 0.9 * R); c.quadraticCurveTo(hx + 1.08 * R, hy, hx + 0.76 * R, hy - 0.4 * R); c.closePath(); c.fill(); c.stroke();
        const path = () => { c.beginPath(); c.moveTo(hx - 1.04 * R, hy - 0.42 * R); c.bezierCurveTo(hx - 1.3 * R, hy - 1.05 * R, hx - 0.75 * R, hy - 1.5 * R, hx, hy - 1.48 * R); c.bezierCurveTo(hx + 0.75 * R, hy - 1.5 * R, hx + 1.3 * R, hy - 1.05 * R, hx + 1.04 * R, hy - 0.42 * R); c.quadraticCurveTo(hx, hy - 0.82 * R, hx - 1.04 * R, hy - 0.42 * R); c.closePath(); };
        path(); c.fillStyle = col; c.fill(); ol(9); path(); c.stroke();
        c.strokeStyle = "rgba(0,0,30,.2)"; c.lineWidth = 5 * S;
        for (const k of [0, 0.27, 0.52]) { c.beginPath(); c.moveTo(hx - (1.02 - k * 0.5) * R, hy - (0.66 + k) * R); c.quadraticCurveTo(hx, hy - (1.02 + k) * R, hx + (1.02 - k * 0.5) * R, hy - (0.55 + k * 0.8) * R); c.stroke(); }
      });
    } else if (look.hat && look.headwear !== "peci") {
      if (hasHair) drawHair("cap", hairCol, faceR + 2 * S, 0.0);
      drawHair("hat", look.hat, faceR + 2 * S, 0);
      if (look.headwear === "cap" && hvc > -0.3) { // v1.3 topi baseball: lidah di depan dahi
        c.fillStyle = dark(look.hat, 0.12); ol(8); c.beginPath(); c.ellipse(hx + (hdir || 1) * R * 0.04 * hsa, hy - R * 0.5, R * 0.98, R * 0.2, 0, 0, Math.PI); c.fill(); c.stroke();
      }
      // lipatan/ribbing beanie di tampak belakang & samping: garis vertikal halus
      withMir(() => { const L = morph(KEYS.hat[0], KEYS.hat[1], KEYS.hat[2]); c.save(); regionPath(L, faceR + 2 * S, 0); c.clip(); c.strokeStyle = "rgba(0,0,30,.14)"; c.lineWidth = 3 * S; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(hx + i * R * 0.2 - R * 0.1 * hsa, hy - R * 1.1); c.lineTo(hx + i * R * 0.24 - R * 0.2 * hsa, hy + R * 0.7); c.stroke(); } c.restore(); });
    } else if (look.headwear === "peci") {
      if (hasHair) drawHair("cap", hairCol, faceR + 2 * S, 0);
      const col = look.hat ?? "#1a1a24";
      // peci: bentuk berubah mengikuti sudut pandang. Depan/belakang = trapesium simetris; samping = trapesium miring (tepi depan condong ke dahi, tepi belakang turun menutupi atas telinga)
      type PC = { bl: Pt; tl: Pt; tr: Pt; br: Pt; cty: number };
      const PF: PC = { bl: [-0.86, -0.5], tl: [-0.74, -1.42], tr: [0.74, -1.42], br: [0.86, -0.5], cty: -0.26 }, PP: PC = { bl: [-0.98, -0.26], tl: [-0.8, -1.38], tr: [0.7, -1.44], br: [0.9, -0.58], cty: -0.42 }, PB: PC = { bl: [-0.86, -0.5], tl: [-0.74, -1.42], tr: [0.74, -1.42], br: [0.86, -0.5], cty: -0.3 };
      const [pA, pB, pk] = th <= HP ? [PF, PP, th / HP] : [PP, PB, kBs], lp = (x: number, y: number) => x + (y - x) * pk;
      const pc: PC = { bl: [lp(pA.bl[0], pB.bl[0]), lp(pA.bl[1], pB.bl[1])], tl: [lp(pA.tl[0], pB.tl[0]), lp(pA.tl[1], pB.tl[1])], tr: [lp(pA.tr[0], pB.tr[0]), lp(pA.tr[1], pB.tr[1])], br: [lp(pA.br[0], pB.br[0]), lp(pA.br[1], pB.br[1])], cty: lp(pA.cty, pB.cty) };
      withMir(() => {
        const P2 = (q: Pt) => [hx + q[0] * R, hy + q[1] * R] as Pt;
        const pg = () => { const bl = P2(pc.bl), tl = P2(pc.tl), tr = P2(pc.tr), br = P2(pc.br); c.beginPath(); c.moveTo(bl[0], bl[1]); c.lineTo(tl[0], tl[1]); c.lineTo(tr[0], tr[1]); c.lineTo(br[0], br[1]); c.quadraticCurveTo(hx + (pc.bl[0] + pc.br[0]) / 2 * R, hy + pc.cty * R, bl[0], bl[1]); c.closePath(); };
        pg(); c.fillStyle = vg(hy - 1.42 * R, hy - 0.4 * R, lite(col, 0.14), col); c.fill(); ol(9); pg(); c.stroke();
        const tl = P2(pc.tl), tr = P2(pc.tr), bl = P2(pc.bl), br = P2(pc.br), yo = 0.12 * R;
        c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(tl[0] + 0.14 * R, tl[1] + yo); c.lineTo(tr[0] - 0.14 * R, tr[1] + yo); c.stroke(); // list atas peci
        c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 3 * S;
        if (hsa > 0.5) { c.beginPath(); c.moveTo(hx - 0.02 * R, tl[1] + 0.05 * R); c.quadraticCurveTo(hx - 0.14 * R, hy - 0.95 * R, hx - 0.06 * R, (bl[1] + br[1]) / 2 + 0.02 * R); c.stroke(); // jahitan samping peci
          c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(bl[0] + 0.03 * R, bl[1] - 0.04 * R); c.quadraticCurveTo(hx + (pc.bl[0] + pc.br[0]) / 2 * R, hy + (pc.cty - 0.05) * R, br[0] - 0.03 * R, br[1] - 0.04 * R); c.stroke(); } // bayangan tepi bawah
        else if (hvc < 0.2) { c.beginPath(); c.moveTo(hx, hy - 1.38 * R); c.lineTo(hx, hy - 0.42 * R); c.stroke(); c.beginPath(); c.moveTo(hx - 0.8 * R, hy - 0.62 * R); c.quadraticCurveTo(hx, hy - 0.4 * R, hx + 0.8 * R, hy - 0.62 * R); c.stroke(); } // jahitan dari belakang
      });
    } else if (hasHair) {
      drawHair(hairKind, hairCol, faceR + 2 * S, hairKind === "swept" ? 0.07 : 0.05);
    } else if (hair === "bob") { // poni bob (garis rambut atas); bagian belakang/samping = lonceng
      drawHair("short", hc, faceR * 0.97, 0.03);
    }
  }
  if (!hij && hair === "pony") { // v1.3 kuncir kuda: tampak depan = jatuh ke samping kanan di atas bahu; tampak belakang = di tengah
    const px = hvc < -0.3 ? hx : hx + R * 1.02, top = hy - R * 0.2, bot2 = hy + R * 1.55;
    c.fillStyle = vg(top, bot2, lite(hc, 0.1), dark(hc, 0.1)); ol(8); c.beginPath(); c.moveTo(px - R * 0.14, top); c.quadraticCurveTo(px + R * 0.46, hy + R * 0.5, px + R * 0.1, bot2); c.quadraticCurveTo(px - R * 0.3, hy + R * 0.7, px - R * 0.14, top); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#e8a0a0"; c.beginPath(); c.ellipse(px - R * 0.02, top + R * 0.04, R * 0.15, R * 0.09, 0, 0, 7); c.fill();
  }
  // telinga: muncul saat kepala menoleh (profil/belakang); tampak depan tetap tanpa telinga
  if (!hij && hvc < 0.9 && !(look.hat && look.headwear !== "peci" && hvc > -0.2 && hsa > 0.3 && false)) {
    const eK = Math.pow(hsa, 0.7);
    if (hvc < -0.6) { ear(hx + R * 0.96, hy + R * 0.2, 0.55); ear(hx - R * 0.96, hy + R * 0.2, 0.55); }
    else if (hsa > 0.3) ear(hx - hdir * hvc * R * 0.97, hy + R * 0.2, eK);
  }

  /* ---------- wajah ---------- */
  if (ev > 0.01) { c.save();
  c.lineWidth = 6 * S; c.strokeStyle = INK;
  const blink = (p.t % 100) > 96 || !!p.blink;
  const lookY = p.lookY ?? (m === "sad" || m === "regret" || m === "shy" ? 0.55 : m === "think" ? -0.75 : 0);
  const dartX = (nerv ? Math.sin(p.t * 0.33) * 6 * S * nerv : Math.sin(p.t * 0.029) * Math.sin(p.t * 0.011 + 2) * 2.2 * S * (p.idle ?? 1)) + ((p.lookX ?? 0) + (m === "shy" ? -0.9 : 0) + (m === "suspicious" ? 0.8 : 0) + (m === "think" ? 0.9 : 0)) * 7 * S + hvs * 5 * S, dartY = lookY * 6 * S;
  const lidC = lite(skin, 0.06);
  const eye = (ex: number, side: number) => {
    if (m === "grin" || m === "laugh") { c.beginPath(); c.arc(ex, eyeY + 9 * S, 16 * S, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (m === "relief") { c.beginPath(); c.arc(ex, eyeY - 6 * S, 15 * S, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); return; }
    if (m === "cry") { c.beginPath(); c.moveTo(ex - side * 12 * S, eyeY - 11 * S); c.lineTo(ex + side * 9 * S, eyeY); c.lineTo(ex - side * 12 * S, eyeY + 11 * S); c.stroke(); return; }
    if (blink) { c.beginPath(); c.moveTo(ex - 14 * S, eyeY); c.lineTo(ex + 14 * S, eyeY); c.stroke(); return; }
    const r = m === "shock" ? 23 * S : 16.5 * S; c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, eyeY, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX, eyeY + 1 * S + dartY, m === "shock" ? 5 * S : 7.2 * S, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + dartX - 1.8 * S, eyeY - 1.4 * S + dartY, 1.9 * S, 0, 7); c.fill();
    if (m === "suspicious") { // kelopak setengah turun
      c.save(); c.beginPath(); c.arc(ex, eyeY, r - 1 * S, 0, 7); c.clip(); c.fillStyle = lidC; c.fillRect(ex - r - 2 * S, eyeY - r - 2 * S, 2 * r + 4 * S, r * 1.05 + 2 * S); c.restore();
      c.beginPath(); c.moveTo(ex - r, eyeY - r * 0.05); c.lineTo(ex + r, eyeY - r * 0.05); c.stroke();
    }
  };
  const eyeAt = (ex: number, side: number, ws: number) => { if (ws < 0.06) return; c.save(); c.translate(ex, 0); c.scale(ws, 1); c.translate(-ex, 0); c.lineWidth = 6 * S; c.strokeStyle = INK; eye(ex, side); c.restore(); };
  eyeAt(exA, 1, wA); eyeAt(exB, -1, wB);
  const browAt = (ex: number, left: boolean, ws: number) => { // alis per mata (mata jauh menyempit saat menoleh)
    if (ws < 0.06) return; const tw = nerv ? Math.sin(p.t * 0.7) * 3 * S : 0, sg2 = left ? 1 : -1;
    const M = (x: number, y: number) => c.moveTo(x * S, eyeY + y * S), Ln = (x: number, y: number) => c.lineTo(x * S, eyeY + y * S), Q = (qx: number, qy: number, x: number, y: number) => c.quadraticCurveTo(qx * S, eyeY + qy * S, x * S, eyeY + y * S);
    c.save(); c.translate(ex, 0); c.scale(ws, 1); c.lineWidth = 6 * S; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath();
    if (m === "angry") { M(-20 * sg2, -32); Ln(16 * sg2, -17); }
    else if (m === "worry" || m === "gulp" || m === "sad" || m === "regret" || m === "cry") { M(-16 * sg2, -16 + tw * sg2); Ln(16 * sg2, -32); }
    else if (m === "shy") { M(-14 * sg2, -22); Ln(14 * sg2, -30); }
    else if (m === "suspicious") { if (left) { M(-16, -24); Ln(16, -20); } else { M(-16, -34); Q(0, -44, 16, -33); } }
    else if (m === "smirk") { if (left) { M(-16, -27); Ln(16, -27); } else { M(-16, -33); Q(0, -43, 16, -35); } }
    else if (m === "think") { if (left) { M(-16, -25); Ln(16, -30); } else { M(-16, -34); Q(0, -46, 16, -36); } }
    else if (m === "shock") { M(-16, -40); Ln(16, -40); }
    else if (m === "deadpan") { if (left) { M(-16, -26); Ln(16, -22); } else { M(-16, -22); Ln(16, -26); } }
    c.stroke(); c.restore();
  };
  browAt(exA, true, wA); browAt(exB, false, wB);
  // hidung: tonjolan kecil di tepi wajah saat menoleh (profil / tiga-perempat)
  { const nk = Math.max(0, Math.min(1, (hsa - 0.22) / 0.4)) * Math.max(0, Math.min(1, (hvc + 0.05) / 0.2));
    if (nk > 0.02) { const rN = R * 0.1 * nk, nx0 = hx + (pf ? R * 1.12 : hij ? hEdge : R * hsa) - rN * 0.35, ny0 = hy + R * 0.27; withMir(() => { c.fillStyle = skin; ol(5); c.beginPath(); c.arc(nx0, ny0, rN, -1.5, 1.5); c.fill(); c.stroke(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2.5 * S; c.beginPath(); c.arc(nx0 - rN * 0.2, ny0 - rN * 0.25, rN * 0.5, -2.4, -1.2); c.stroke(); }); } }
  // jenggot (v21): tepi berbulu, helai rambut, mengikuti sudut pandang; digambar SEBELUM mulut agar mulut tetap terlihat (full = ada tambalan kulit di sekitar mulut)
  if (look.beard) {
    const bc = look.beardColor ?? (hair === "grey" ? "#dcdce2" : hc), kk = Math.min(1, th / HP), lightB = isLightHair(bc);
    const I = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk];
    if (look.beard === "dagu") { // jenggot pendek di garis dagu, tidak menutupi mulut
      if (hvc > -0.3) { c.save(); c.fillStyle = bc; c.strokeStyle = INK; c.lineWidth = 5 * S; c.lineJoin = "round"; c.beginPath(); c.arc(hx, hy, R * 1.03, 0.14 * Math.PI, 0.86 * Math.PI); c.quadraticCurveTo(hx, hy + R * 1.0, hx + Math.cos(0.14 * Math.PI) * R * 1.03, hy + Math.sin(0.14 * Math.PI) * R * 1.03); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    } else if (look.beard === "full") {
      const f0 = 0.13 * Math.PI + (0.05 - 0.13) * Math.PI * kk, f1 = 0.87 * Math.PI + (0.70 - 0.87) * Math.PI * kk;
      const Le = I([-0.78, 0.35], [-0.2, 0.28]), cL = I([-0.5, 0.15], [0.0, 0.12]), mid = I([0, 0.24], [0.5, 0.30]), cR = I([0.5, 0.15], [0.82, 0.2]), Re = I([0.78, 0.35], [0.93, 0.33]);
      const bp = () => { c.beginPath(); const N = 30; for (let i = 0; i <= N; i++) { const f = f0 + (f1 - f0) * i / N, rr = R * (0.985 + (i % 2 ? 0.03 : 0.004) + 0.015 * Math.sin(i * 1.9)), x = hx + Math.cos(f) * rr, y = hy + Math.sin(f) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
        c.lineTo(hx + Le[0] * R, hy + Le[1] * R); c.quadraticCurveTo(hx + cL[0] * R, hy + cL[1] * R, hx + mid[0] * R, hy + mid[1] * R); c.quadraticCurveTo(hx + cR[0] * R, hy + cR[1] * R, hx + Re[0] * R, hy + Re[1] * R); c.closePath(); };
      withMir(() => {
        c.save(); c.lineJoin = "round"; bp(); c.fillStyle = vg(hy + 0.2 * R, hy + 1.05 * R, lite(bc, 0.1), dark(bc, lightB ? 0.14 : 0.06)); c.fill();
        c.save(); bp(); c.clip(); c.lineCap = "round"; c.strokeStyle = lightB ? "rgba(80,80,110,.2)" : "rgba(255,255,255,.14)"; c.lineWidth = 3 * S; const src: Pt = [hx + mid[0] * R, hy + mid[1] * R + 6 * S];
        for (let i = 0; i < 9; i++) { const f = f0 + (f1 - f0) * (i + 0.5) / 9, ex2 = hx + Math.cos(f) * R * 0.97, ey2 = hy + Math.sin(f) * R * 0.97; c.beginPath(); c.moveTo(src[0] + (ex2 - src[0]) * 0.25, src[1] + (ey2 - src[1]) * 0.25); c.quadraticCurveTo((src[0] + ex2) / 2 + (i % 2 ? 5 : -5) * S, (src[1] + ey2) / 2, ex2, ey2); c.stroke(); }
        c.strokeStyle = lightB ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.3)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, R * 0.84, f0 + (f1 - f0) * 0.12, f0 + (f1 - f0) * 0.3); c.stroke(); c.restore();
        c.strokeStyle = INK; c.lineWidth = 5 * S; bp(); c.stroke(); c.restore();
      });
      c.fillStyle = skin; c.beginPath(); c.ellipse(mcx, myC + 6 * S, 36 * S * sm, 24 * S, 0, 0, 7); c.fill();
    } else { // goatee: jumput di dagu
      c.save(); c.fillStyle = vg(myC + 10 * S, myC + 50 * S, lite(bc, 0.1), dark(bc, 0.08)); c.strokeStyle = INK; c.lineWidth = 5 * S; c.lineJoin = "round"; c.beginPath(); c.ellipse(mcx, myC + 30 * S, 22 * S * sm, 20 * S, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = lightB ? "rgba(80,80,110,.22)" : "rgba(255,255,255,.16)"; c.lineWidth = 2.6 * S; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(mcx + k * 8 * S * sm, myC + 18 * S); c.lineTo(mcx + k * 11 * S * sm, myC + 46 * S); c.stroke(); } c.restore();
    }
  }
  // mulut bicara: HANYA saat p.talk > 0 (adegan menampilkan karakter ini berbicara). Buka-tutup bersuku kata acak.
  const talk = p.talk ?? 0, op = talk > 0 ? Math.min(1, talk * (Math.abs(Math.sin(p.t * 0.95)) * (0.65 + 0.35 * Math.sin(p.t * 0.31 + 1)) + 0.1)) : 0;
  const my = myC, mouthDark = "#4a1226";
  c.save(); c.translate(mcx, 0); c.scale(sm, 1); c.translate(-hx, 0); c.lineWidth = 6 * S; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath();
  if (m === "grin" || m === "laugh") { c.fillStyle = "#fff"; c.roundRect(hx - 34 * S, my - 12 * S, 68 * S, (m === "laugh" ? 46 : 30) * S, 9 * S); c.fill(); c.stroke(); c.lineWidth = 3 * S; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(hx + i * 13 * S, my - 12 * S); c.lineTo(hx + i * 13 * S, my + 18 * S); c.stroke(); } }
  else if (m === "shock") { c.fillStyle = mouthDark; c.ellipse(hx, my + 8 * S, 13 * S, (talk > 0 ? 13 + 10 * op : 21) * S, 0, 0, 7); c.fill(); c.stroke(); }
  else if (talk > 0) { c.fillStyle = mouthDark; c.ellipse(hx, my + 6 * S, (11 + 8 * op) * S, (3 + 15 * op) * S, 0, 0, 7); c.fill(); c.stroke(); }
  else if (m === "worry" || m === "gulp") { const wob = nerv ? Math.sin(p.t * 1.9) * 3 * S : 0; c.moveTo(hx - 26 * S, my + 12 * S); c.quadraticCurveTo(hx, my - 6 * S + wob, hx + 26 * S, my + 12 * S); c.stroke(); }
  else if (m === "angry") { c.moveTo(hx - 26 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 8 * S, hx + 26 * S, my + 14 * S); c.stroke(); }
  else if (m === "sad") { c.moveTo(hx - 24 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 3 * S, hx + 24 * S, my + 14 * S); c.stroke(); }
  else if (m === "deadpan") { c.moveTo(hx - 20 * S, my + 4 * S); c.lineTo(hx + 20 * S, my + 4 * S); c.stroke(); }
  else if (m === "relief") { c.fillStyle = mouthDark; c.arc(hx, my - 4 * S, 16 * S, Math.PI * 0.08, Math.PI * 0.92); c.closePath(); c.fill(); c.stroke(); }
  else if (m === "cry") { c.fillStyle = mouthDark; c.arc(hx, my + 24 * S, 21 * S + 2 * S * Math.sin(p.t * 0.8), Math.PI, Math.PI * 2); c.closePath(); c.fill(); c.stroke(); }
  else if (m === "shy") { c.moveTo(hx - 14 * S, my + 2 * S); c.quadraticCurveTo(hx + 2 * S, my + 13 * S, hx + 17 * S, my - 2 * S); c.stroke(); }
  else if (m === "think") { c.moveTo(hx - 12 * S, my + 8 * S); c.quadraticCurveTo(hx + 4 * S, my + 1 * S, hx + 18 * S, my + 10 * S); c.stroke(); }
  else if (m === "suspicious") { c.moveTo(hx - 20 * S, my + 9 * S); c.lineTo(hx + 22 * S, my + 2 * S); c.stroke(); }
  else if (m === "regret") { c.moveTo(hx - 24 * S, my + 8 * S); c.quadraticCurveTo(hx - 12 * S, my, hx, my + 8 * S); c.quadraticCurveTo(hx + 12 * S, my + 16 * S, hx + 24 * S, my + 8 * S); c.stroke(); }
  else if (m === "smirk") { c.moveTo(hx - 22 * S, my + 6 * S); c.quadraticCurveTo(hx + 4 * S, my + 16 * S, hx + 27 * S, my - 7 * S); c.stroke(); }
  else { c.arc(hx, my - 14 * S, 30 * S, 0.35, Math.PI - 0.35); c.stroke(); }
  c.restore();
  if (m === "cry") { // aliran air mata di pipi + tetes jatuh
    c.fillStyle = "rgba(140,205,255,.88)"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S;
    for (const [ex, side, ws] of [[exA, 1, wA], [exB, -1, wB]] as [number, number, number][]) {
      if (ws < 0.2) continue; const u = (p.t * 0.04 + (side > 0 ? 0 : 0.5)) % 1, len = 62 * S + 6 * S * Math.sin(p.t * 0.3);
      c.beginPath(); c.moveTo(ex - 5 * S, eyeY + 12 * S); c.quadraticCurveTo(ex - 9 * S, eyeY + 40 * S, ex - 4 * S, eyeY + len); c.lineTo(ex + 6 * S, eyeY + len); c.quadraticCurveTo(ex + 9 * S, eyeY + 36 * S, ex + 5 * S, eyeY + 12 * S); c.closePath(); c.fill(); c.stroke();
      c.globalAlpha = 1 - u; c.beginPath(); c.arc(ex + side * -1 * S, eyeY + len + u * 50 * S, 6 * S, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  // kumis (v21): di atas mulut, di bawah kacamata; bentuk dipipihkan mengikuti sudut pandang + helai rambut & kilau
  if (look.mustache) {
    const mc = look.mustacheColor ?? (hair === "grey" ? "#dcdce2" : hc), kind = look.mustache === true ? "thick" : look.mustache, y = my - 11 * S, X = (v: number) => hx + v * S, Y = (v: number) => y + v * S, lightM = isLightHair(mc);
    c.save(); c.translate(mcx + hvs * R * 0.04, 0); c.scale(sm, 1); c.translate(-hx, 0);
    c.fillStyle = vg(y - 12 * S, y + 14 * S, lite(mc, 0.12), dark(mc, lightM ? 0.14 : 0.06)); c.strokeStyle = INK; c.lineWidth = 4 * S; c.lineJoin = "round"; c.lineCap = "round";
    const mp = () => { c.beginPath();
      if (kind === "thin") { c.moveTo(X(-34), Y(6)); c.quadraticCurveTo(X(-16), Y(-8), X(0), Y(-1)); c.quadraticCurveTo(X(16), Y(-8), X(34), Y(6)); c.quadraticCurveTo(X(16), Y(-1), X(0), Y(5)); c.quadraticCurveTo(X(-16), Y(-1), X(-34), Y(6)); }
      else if (kind === "handlebar") { c.moveTo(X(0), Y(-3)); c.bezierCurveTo(X(-16), Y(-12), X(-34), Y(-4), X(-46), Y(-22)); c.bezierCurveTo(X(-48), Y(-8), X(-38), Y(10), X(-18), Y(9)); c.bezierCurveTo(X(-8), Y(8), X(-3), Y(4), X(0), Y(5)); c.bezierCurveTo(X(3), Y(4), X(8), Y(8), X(18), Y(9)); c.bezierCurveTo(X(38), Y(10), X(48), Y(-8), X(46), Y(-22)); c.bezierCurveTo(X(34), Y(-4), X(16), Y(-12), X(0), Y(-3)); }
      else { c.moveTo(X(0), Y(-3)); c.bezierCurveTo(X(-14), Y(-11), X(-34), Y(-5), X(-38), Y(6)); c.bezierCurveTo(X(-30), Y(14), X(-12), Y(10), X(0), Y(4)); c.bezierCurveTo(X(12), Y(10), X(30), Y(14), X(38), Y(6)); c.bezierCurveTo(X(34), Y(-5), X(14), Y(-11), X(0), Y(-3)); }
      c.closePath(); };
    mp(); c.fill(); c.save(); mp(); c.clip(); c.strokeStyle = lightM ? "rgba(80,80,110,.28)" : "rgba(255,255,255,.2)"; c.lineWidth = 2.2 * S;
    for (let i = -4; i <= 4; i++) { if (i === 0) continue; c.beginPath(); c.moveTo(X(i * 3), Y(-2)); c.quadraticCurveTo(X(i * 6), Y(2), X(i * 8.5), Y(i * i * 0.35 + 6)); c.stroke(); }
    c.strokeStyle = lightM ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.35)"; c.lineWidth = 2.6 * S; c.beginPath(); c.moveTo(X(-26), Y(-1)); c.quadraticCurveTo(X(-14), Y(-5), X(-4), Y(-1)); c.stroke(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 4 * S; mp(); c.stroke(); c.restore();
  }
  // kacamata (v21): round = gaya lama; old = orang tua (oval besar, bingkai tipis, gagang ke telinga); half = kacamata baca setengah bulan. Lensa mata jauh menyempit saat menoleh; gagang menuju telinga.
  if (look.glasses) {
    const kind = look.glasses === true ? "round" : look.glasses;
    const lens = (ex: number, ws: number, fn: () => void) => { if (ws < 0.06) return; c.save(); c.translate(ex, 0); c.scale(ws, 1); c.translate(-ex, 0); fn(); c.restore(); };
    const nearX = nearA ? exA : exB, earEnd = (s: number) => hx + s * R * 0.98 * hvc;
    if (kind === "round") {
      c.lineWidth = 6 * S; c.strokeStyle = INK; c.fillStyle = "rgba(190,225,255,.28)";
      lens(exA, wA, () => { c.beginPath(); c.arc(exA, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); }); lens(exB, wB, () => { c.beginPath(); c.arc(exB, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); });
      if (wA > 0.3 && wB > 0.3) { c.beginPath(); c.moveTo(exA + 28 * S * wA, eyeY); c.lineTo(exB - 28 * S * wB, eyeY); c.stroke(); }
      if (hsa > 0.45) { const s = nearA ? -1 : 1; c.beginPath(); c.moveTo(nearX + s * 28 * S * nearK * ev, eyeY); c.lineTo(earEnd(s), eyeY - 2 * S); c.stroke(); }
    } else {
      c.save(); c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = look.glassesColor ?? "#6b4a2a"; c.lineWidth = 4.5 * S; c.fillStyle = "rgba(200,230,255,.22)";
      if (kind === "old") {
        lens(exA, wA, () => { c.beginPath(); c.ellipse(exA, eyeY + 4 * S, 33 * S, 29 * S, 0, 0, 7); c.fill(); c.stroke(); }); lens(exB, wB, () => { c.beginPath(); c.ellipse(exB, eyeY + 4 * S, 33 * S, 29 * S, 0, 0, 7); c.fill(); c.stroke(); });
        if (wA > 0.3 && wB > 0.3) { c.beginPath(); c.moveTo(exA + 33 * S * wA, eyeY + 1 * S); c.quadraticCurveTo(hx + hvs * R * 0.6, eyeY - 9 * S, exB - 33 * S * wB, eyeY + 1 * S); c.stroke(); }
        for (const [s, ex, ws] of [[-1, exA, wA], [1, exB, wB]] as [number, number, number][]) if (ws > 0.15 && (hsa < 0.45 || (s === -1) === nearA)) { c.beginPath(); c.moveTo(ex + s * 33 * S * ws, eyeY + 1 * S); c.lineTo(earEnd(s), eyeY - 3 * S); c.stroke(); }
        c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 3 * S; for (const [ex, ws] of [[exA, wA], [exB, wB]] as [number, number][]) lens(ex, ws, () => { c.beginPath(); c.arc(ex, eyeY + 4 * S, 22 * S, Math.PI * 1.1, Math.PI * 1.35); c.stroke(); });
      } else {
        const top = eyeY + 17 * S, half = (ex: number) => { c.beginPath(); c.moveTo(ex - 31 * S, top); c.lineTo(ex + 31 * S, top); c.quadraticCurveTo(ex + 31 * S, top + 30 * S, ex, top + 30 * S); c.quadraticCurveTo(ex - 31 * S, top + 30 * S, ex - 31 * S, top); c.closePath(); c.fill(); c.stroke(); };
        lens(exA, wA, () => half(exA)); lens(exB, wB, () => half(exB));
        if (wA > 0.3 && wB > 0.3) { c.beginPath(); c.moveTo(exA + 31 * S * wA, top + 2 * S); c.quadraticCurveTo(hx + hvs * R * 0.6, top - 8 * S, exB - 31 * S * wB, top + 2 * S); c.stroke(); }
        for (const [s, ex, ws] of [[-1, exA, wA], [1, exB, wB]] as [number, number, number][]) if (ws > 0.15 && (hsa < 0.45 || (s === -1) === nearA)) { c.beginPath(); c.moveTo(ex + s * 31 * S * ws, top + 2 * S); c.lineTo(earEnd(s), top - 12 * S); c.stroke(); }
      }
      c.restore();
    }
  }
  if (elder || look.wrinkles) { c.lineWidth = 3.5 * S; c.strokeStyle = "rgba(60,30,10,.45)"; for (const [s, ex, ws] of [[-1, exA, wA], [1, exB, wB]] as [number, number, number][]) { if (ws < 0.3) continue; for (const k of [0, 1]) { c.beginPath(); c.moveTo(ex + s * R * 0.22 * ws, eyeY + (2 + k * 9) * S); c.lineTo(ex + s * R * 0.3 * ws, eyeY + (5 + k * 11) * S); c.stroke(); } } c.strokeStyle = INK; }
  c.restore(); }
  if (look.headset) { const hc2 = look.headset; c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 15 * S; c.beginPath(); c.ellipse(hx, hy - 0.04 * R, 1.12 * R * Math.max(0.2, havc), 1.12 * R, 0, Math.PI * 1.03, Math.PI * 1.97); c.stroke(); c.strokeStyle = hc2; c.lineWidth = 7 * S; c.beginPath(); c.ellipse(hx, hy - 0.04 * R, 1.12 * R * Math.max(0.2, havc), 1.12 * R, 0, Math.PI * 1.03, Math.PI * 1.97); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = hc2; ol(6); c.beginPath(); c.roundRect(hx + s * 1.12 * R * Math.max(0.2, havc) - 14 * S, hy - 0.04 * R - 8 * S, 28 * S, 44 * S, 10 * S); c.fill(); c.stroke(); } }
  // keringat: tetesan meluncur di wajah + tetesan terlempar
  const sw = p.sweat ?? 0;
  if (sw > 0) {
    c.fillStyle = "#9bdcff"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S;
    for (let k = 0; k < 3; k++) {
      const u = ((p.t * 0.035 + k / 3) % 1), x = hx + R * (0.7 + 0.1 * k) * (k % 2 ? -1 : 1), y = hy - R * 0.6 + u * R * 1.4, r = (1 - u * 0.5) * 11 * S * sw;
      c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.6); c.fill(); c.stroke();
    }
    if (sw > 0.6) for (let k = 0; k < 2; k++) { const u = ((p.t * 0.06 + k * 0.5) % 1), hdir = k ? -1 : 1, x = hx + hdir * (R + u * 70 * S), y = hy - R * 0.5 - Math.sin(u * Math.PI) * 40 * S + u * u * 60 * S; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x, y, 6 * S, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  if (hTilt) c.restore();
  // lengan terangkat (tangan di kepala / angkat tangan) — di depan kepala
  for (const a of arms) if (a.layer === 2) drawArm(a);
  c.restore();
  if (p.rim) rimGlow(c, W, H, p.rim, S);
}
