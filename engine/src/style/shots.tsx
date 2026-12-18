// SHOTS (v19) — kosakata gerak kamera + plat teks yang menempel ke LAYAR (HudTag).
// Kenapa ada: kamera lama "frontal setinggi mata, x=0, dorong 10%" terasa diam. Tiap adegan WAJIB memakai salah satu gerak di bawah
// (dicek oleh tools/ci/check_camera.py). Pakai: <Cam t={t} keys={shot.push(a, b, { x: 0.4 })} />
// Semua helper memakai detik GLOBAL (a = awal adegan, b = akhir adegan) dan mengembalikan Key[] (Catmull-Rom, tanpa stop-go).
// Dunia potret: tokoh h≈3.3, wajah y≈2.8, badan tengah y≈1.7. Sumbu: +x kanan layar, +z ke arah kamera.
import React from "react";
import { tagOn } from "./tags";
import * as THREE from "three";
import { Key, camAt } from "./extra";
import { Txt, popK } from "./minimarket";
import type { V3 } from "./kit";

type O = { x?: number; y?: number; z?: number; ly?: number };
const v = (x: number, y: number, z: number): V3 => [x, y, z];
/** FOV_SCALE: semua fov shot dikalikan 0.9 (≈ 44-50°) -> perspektif lebih sinematik, paralaks 3D lebih terbaca (rentang yang dianjurkan 38-50). */
export const FOV_SCALE = 0.9;
const K = (t: number, pos: V3, look: V3, fov = 54, roll = 0): Key => ({ t, pos, look, fov: fov * FOV_SCALE, roll });

export const shot = {
  /** DORONG MASUK: dolly z 9.4 -> 6.4 (±32%), kamera turun sedikit, melayang ke arah subjek. Default untuk build-up. */
  push(a: number, b: number, o: O & { z0?: number; z1?: number; drift?: number; fov0?: number; fov1?: number } = {}): Key[] {
    const { x = 0, ly = 1.7, z0 = 9.4, z1 = 6.4, drift = 0.5, fov0 = 55, fov1 = 49 } = o, y = o.y ?? 2.3;
    return [K(a, v(x - drift, y, z0), v(x - drift * 0.3, ly - 0.1, 0), fov0), K((a + b) / 2, v(x - drift * 0.4, y - 0.15, (z0 + z1) / 2), v(x, ly, 0), (fov0 + fov1) / 2), K(b, v(x + drift * 0.3, y - 0.45, z1), v(x, ly + 0.2, 0), fov1)];
  },
  /** INSERT / MAKRO: close-up benda bukti (jarum timbangan, angka, tangan, dokumen). Kamera dekat + sedikit mendorong, fov sempit; pasangkan dengan <Dof> (focus = jarak kamera-benda) agar latar buram.
   *  o = posisi benda di dunia {x,y,z}; d0/d1 = jarak kamera awal/akhir; side = geser samping (sudut miring). */
  insert(a: number, b: number, o: { x?: number; y?: number; z?: number; d0?: number; d1?: number; side?: number } = {}): Key[] {
    const { x = 0, y = 1.3, z = 0, d0 = 4.2, d1 = 2.8, side = 0.8 } = o;
    return [K(a, v(x + side, y + 0.55, z + d0), v(x, y, z), 40), K((a + b) / 2, v(x + side * 0.65, y + 0.4, z + (d0 + d1) / 2), v(x, y, z), 37), K(b, v(x + side * 0.3, y + 0.22, z + d1), v(x, y, z), 33)];
  },
  /** TARIK MUNDUR / REVEAL: mulai dekat, mundur memperlihatkan seluruh adegan (cocok untuk ironi dan penutup). */
  pull(a: number, b: number, o: O & { z0?: number; z1?: number; drift?: number } = {}): Key[] {
    const { x = 0, ly = 1.7, z0 = 6.0, z1 = 9.8, drift = 0.5 } = o, y = o.y ?? 1.9;
    return [K(a, v(x + drift, y, z0), v(x, ly + 0.3, 0), 48), K((a + b) / 2, v(x + drift * 0.3, y + 0.2, (z0 + z1) / 2), v(x, ly, 0), 51), K(b, v(x - drift * 0.4, y + 0.55, z1), v(x, ly - 0.1, 0), 55)];
  },
  /** PAN GESER: kamera bergeser sebagian + menoleh dari x0 ke x1 (paralaks halus). Untuk menghubungkan dua tokoh/benda. */
  pan(a: number, b: number, o: { x0: number; x1: number; z?: number; y?: number; ly?: number }): Key[] {
    const { x0, x1, z = 8.4, y = 2.1, ly = 1.6 } = o, m = (x0 + x1) / 2;
    return [K(a, v(x0 * 0.55, y, z + 0.5), v(x0, ly, 0), 54), K((a + b) / 2, v(m * 0.55, y - 0.1, z), v(m, ly, 0), 53), K(b, v(x1 * 0.55, y - 0.2, z - 0.7), v(x1, ly, 0), 51)];
  },
  /** TRACKING: kamera ikut subjek yang berjalan (x0 -> x1); latar bergeser = terasa bergerak. */
  track(a: number, b: number, o: { x0: number; x1: number; z?: number; y?: number; ly?: number; lag?: number }): Key[] {
    const { x0, x1, z = 7.8, y = 2.0, ly = 1.6, lag = 0.35 } = o, d = x1 - x0;
    return [K(a, v(x0 - d * 0.1, y, z + 0.6), v(x0 + d * 0.05, ly, 0), 54), K((a + b) / 2, v(x0 + d * (0.5 - lag * 0.3), y, z), v(x0 + d * 0.55, ly, 0), 53), K(b, v(x1 - d * 0.1 * (1 - lag), y - 0.1, z - 0.5), v(x1 + d * 0.05, ly, 0), 51)];
  },
  /** SUDUT RENDAH: kamera hampir di lantai menengadah (dominasi/ancaman). Sedikit miring. */
  low(a: number, b: number, o: O & { dir?: 1 | -1 } = {}): Key[] {
    const { x = 0, ly = 2.5, dir = 1 } = o, z = o.z ?? 8.4;
    return [K(a, v(x - 0.6 * dir, 0.45, z), v(x, ly, 0), 56, 0.04 * dir), K((a + b) / 2, v(x - 0.2 * dir, 0.6, z - 0.9), v(x, ly + 0.1, 0), 54, 0.03 * dir), K(b, v(x + 0.4 * dir, 0.8, z - 1.9), v(x, ly + 0.3, 0), 52, 0.015 * dir)];
  },
  /** SUDUT TINGGI: kamera di atas menunduk (kecil/terpojok/tak berdaya). */
  high(a: number, b: number, o: O = {}): Key[] {
    const { x = 0, ly = 1.0 } = o, z = o.z ?? 8.8;
    return [K(a, v(x + 0.7, 5.8, z), v(x, ly, 0), 55, -0.03), K((a + b) / 2, v(x + 0.2, 5.4, z - 0.9), v(x, ly, 0), 53, -0.02), K(b, v(x - 0.4, 4.9, z - 1.9), v(x, ly - 0.1, 0), 51, 0)];
  },
  /** ORBIT: kamera mengitari subjek ±26° (kedalaman 3D terbaca; hindari sudut > 0.5 rad karena tokoh = billboard). */
  orbit(a: number, b: number, o: { cx?: number; cz?: number; r?: number; y?: number; ly?: number; a0?: number; a1?: number } = {}): Key[] {
    const { cx = 0, cz = 0, r = 8.6, y = 2.1, ly = 1.6, a0 = -0.45, a1 = 0.45 } = o, p = (g: number, rr = r, yy = y): V3 => v(cx + rr * Math.sin(g), yy, cz + rr * Math.cos(g));
    const am = (a0 + a1) / 2;
    return [K(a, p(a0, r + 0.6), v(cx, ly, cz), 54), K((a + b) / 2, p(am, r, y - 0.1), v(cx, ly, cz), 52), K(b, p(a1, r - 1.0, y - 0.2), v(cx, ly, cz), 50)];
  },
  /** CLOSE-UP WAJAH: dekat, dorong pelan ke wajah (reaksi emosi). x = posisi wajah. Plat memakai HudTag agar tidak terpotong. */
  close(a: number, b: number, o: { x?: number; ly?: number; z0?: number; z1?: number } = {}): Key[] {
    const { x = 0, ly = 2.55, z0 = 6.2, z1 = 4.9 } = o;
    return [K(a, v(x + 0.3, ly + 0.2, z0), v(x, ly, 0), 50, 0.012), K((a + b) / 2, v(x + 0.1, ly + 0.1, (z0 + z1) / 2), v(x, ly - 0.05, 0), 48), K(b, v(x - 0.15, ly, z1), v(x, ly - 0.1, 0), 46, -0.008)];
  },
  /** WHIP PAN: tahan di x0, sapuan cepat ke x1 di tengah adegan, tahan lagi (potongan antar dua subjek tanpa cut). roll puncak saat menyapu. */
  whip(a: number, b: number, o: { x0: number; x1: number; z?: number; y?: number; ly?: number }): Key[] {
    const { x0, x1, z = 9.2, y = 2.1, ly = 1.6 } = o, d = b - a;
    return [K(a, v(x0 * 0.5, y, z), v(x0, ly, 0), 54), K(a + d * 0.38, v(x0 * 0.5 + 0.1, y, z - 0.2), v(x0, ly, 0), 54), K(a + d * 0.5, v((x0 + x1) / 2 * 0.5, y, z - 0.3), v((x0 + x1) / 2, ly, 0), 57, 0.06 * Math.sign(x1 - x0)), K(a + d * 0.62, v(x1 * 0.5 - 0.1, y, z - 0.2), v(x1, ly, 0), 54), K(b, v(x1 * 0.5, y, z - 0.6), v(x1, ly, 0), 52)];
  },
  /** RACK / PINDAH FOKUS: dorong ke subjek A, lalu geser pandang ke B di sepertiga akhir (A bereaksi -> B terungkap). */
  rack(a: number, b: number, o: { x0: number; x1: number; z?: number; y?: number; ly?: number }): Key[] {
    const { x0, x1, z = 8.2, y = 2.1, ly = 1.7 } = o, d = b - a;
    return [K(a, v(x0 * 0.4, y, z + 0.7), v(x0, ly, 0), 55), K(a + d * 0.5, v(x0 * 0.5, y - 0.1, z - 0.6), v(x0, ly, 0), 51), K(a + d * 0.78, v((x0 + x1) * 0.3, y - 0.15, z - 0.8), v((x0 + x1) / 2, ly, 0), 51), K(b, v(x1 * 0.5, y - 0.2, z - 1.0), v(x1, ly, 0), 50)];
  },
  /** DUTCH (miring) + dorong: ketegangan, pertengkaran, kekacauan. roll 0.07 rad. */
  dutch(a: number, b: number, o: O & { dir?: 1 | -1; z0?: number; z1?: number } = {}): Key[] {
    const { x = 0, ly = 1.7, dir = 1, z0 = 9.6, z1 = 7.2 } = o, y = o.y ?? 1.9;
    return [K(a, v(x - 0.5 * dir, y, z0), v(x, ly, 0), 56, 0.02 * dir), K((a + b) / 2, v(x, y, (z0 + z1) / 2), v(x, ly, 0), 54, 0.07 * dir), K(b, v(x + 0.4 * dir, y + 0.1, z1), v(x, ly + 0.1, 0), 51, 0.085 * dir)];
  },
  /** CRANE: kamera naik/turun sambil mundur (pembukaan lokasi, penutup, "waktu berlalu"). dir 1 = naik, -1 = turun. */
  crane(a: number, b: number, o: O & { dir?: 1 | -1 } = {}): Key[] {
    const { x = 0, ly = 1.7, dir = 1 } = o, z = o.z ?? 8.8, y0 = dir > 0 ? 0.9 : 5.0, y1 = dir > 0 ? 4.6 : 1.5;
    return [K(a, v(x - 0.4, y0, z - 0.8), v(x, ly + (dir > 0 ? 0.6 : -0.2), 0), 52), K((a + b) / 2, v(x, (y0 + y1) / 2, z), v(x, ly + 0.2, 0), 54), K(b, v(x + 0.4, y1, z + 1.0), v(x, ly - (dir > 0 ? 0.3 : 0), 0), 57)];
  },
  /** ORBIT PENUH MENURUN (v20): kamera mengitari subjek dari sudut a0 ke a1 (radian; boleh sampai ±π = tampak BELAKANG tokoh) sambil turun y0 -> y1. Tokoh harus diberi yaw agar tampak belakang/samping. */
  orbit360(a: number, b: number, o: { cx?: number; cz?: number; r?: number; y0?: number; y1?: number; ly?: number; a0?: number; a1?: number } = {}): Key[] {
    const { cx = 0, cz = 0, r = 9, y0 = 4.2, y1 = 1.7, ly = 1.6, a0 = -1.0, a1 = 2.2 } = o, P = (g: number, y: number): V3 => v(cx + r * Math.sin(g), y, cz + r * Math.cos(g));
    return [0, 0.25, 0.5, 0.75, 1].map((u) => K(a + (b - a) * u, P(a0 + (a1 - a0) * u, y0 + (y1 - y0) * u), v(cx, ly, cz), 46));
  },
  /** OVER-THE-SHOULDER (reverse): kamera di belakang tokoh depan (fx,fz) menatap tokoh sasaran (tx,tz). Tokoh depan = tampak belakang (yaw ke arah sasaran), sasaran menghadap kamera. Dorong pelan. */
  ots(a: number, b: number, o: { fx: number; fz: number; tx: number; tz: number; back?: number; y?: number; ly?: number; side?: number }): Key[] {
    const { fx, fz, tx, tz, back = 2.6, y = 2.5, ly = 2.45, side = 0.75 } = o, dx = tx - fx, dz = tz - fz, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
    const P = (bk: number): V3 => v(fx - ux * bk + nx * side, y, fz - uz * bk + nz * side);
    return [K(a, P(back + 0.5), v(tx, ly, tz), 46), K((a + b) / 2, P(back), v(tx, ly, tz), 44), K(b, P(back - 0.5), v(tx, ly - 0.05, tz), 42)];
  },
  /** IKUTI DARI BELAKANG: kamera di belakang tokoh yang berjalan menjauh (dari z0 ke z1, z mengecil). Beri tokoh yaw = π. */
  follow(a: number, b: number, o: { x?: number; z0: number; z1: number; gap?: number; y?: number; ly?: number }): Key[] {
    const { x = 0, z0, z1, gap = 4.6, y = 2.1, ly = 1.9 } = o;
    return [K(a, v(x + 0.5, y + 0.2, z0 + gap), v(x, ly, z0 - 3), 48), K((a + b) / 2, v(x + 0.2, y, (z0 + z1) / 2 + gap), v(x, ly, (z0 + z1) / 2 - 3), 47), K(b, v(x - 0.3, y - 0.15, z1 + gap), v(x, ly, z1 - 3), 46)];
  },
  /** PLUNGE: terjun dari atas, menunduk ±70° ke meja/benda (bukti, timbangan, ponsel). */
  plunge(a: number, b: number, o: { x?: number; y?: number; z?: number; h0?: number; h1?: number } = {}): Key[] {
    const { x = 0, y = 1.2, z = 0, h0 = 8.5, h1 = 4.2 } = o;
    return [K(a, v(x + 0.6, h0, z + 3.2), v(x, y, z), 46, 0.04), K((a + b) / 2, v(x + 0.2, (h0 + h1) / 2, z + 2.4), v(x, y, z), 44), K(b, v(x - 0.2, h1, z + 1.3), v(x, y, z), 42, -0.02)];
  },
  /** DRONE: mundur jauh + naik (z 7 -> 26, y 2 -> 11) memperlihatkan seluruh lokasi (pasar, toko + kios). */
  drone(a: number, b: number, o: { x?: number; ly?: number; z0?: number; z1?: number; y0?: number; y1?: number } = {}): Key[] {
    const { x = 0, ly = 2.0, z0 = 7, z1 = 26, y0 = 2, y1 = 11 } = o;
    return [K(a, v(x, y0, z0), v(x, ly, 0), 48), K((a + b) / 2, v(x + 0.6, (y0 + y1) / 2, (z0 + z1) / 2), v(x, ly + 0.4, 0), 50), K(b, v(x + 1.0, y1, z1), v(x, ly + 0.8, 0), 52)];
  },
  /** TAHAN (beat tenang): hampir diam, hanya napas 4%. Maksimal 1x per video, hanya untuk jeda emosional. */
  hold(a: number, b: number, o: O = {}): Key[] {
    const { x = 0, ly = 1.8 } = o, z = o.z ?? 7.6, y = o.y ?? 2.1;
    return [K(a, v(x, y, z + 0.15), v(x, ly, 0), 53), K(b, v(x, y - 0.05, z - 0.15), v(x, ly, 0), 52)];
  },
};

/** Rumus yang sama dengan <Cam>, tanpa guncangan: dipakai Hud untuk menempelkan plat ke layar. */
const frame = (t: number, keys: Key[]) => {
  const c = camAt(t, keys), pos = new THREE.Vector3(...c.pos), look = new THREE.Vector3(...c.look);
  const f = look.clone().sub(pos).normalize(), up0 = new THREE.Vector3(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0);
  const right = new THREE.Vector3().crossVectors(f, up0).normalize(), up = new THREE.Vector3().crossVectors(right, f).normalize();
  return { c, pos, f, right, up };
};

/** Grup yang menempel ke layar: (nx, ny) = koordinat layar -1..1 (kanan, atas), mengikuti kamera + roll + fov. Anak digambar dalam satuan di mana LEBAR LAYAR = 6 (tinggi layar ≈ 10.7). */
export const Hud: React.FC<{ t: number; keys: Key[]; nx?: number; ny?: number; children: React.ReactNode }> = ({ t, keys, nx = 0, ny = 0.78, children }) => {
  const { c, pos, f, right, up } = frame(t, keys);
  const d = 6, hh = d * Math.tan(THREE.MathUtils.degToRad((c.fov ?? 54) / 2)), hw = hh * (720 / 1280);
  const p = pos.clone().addScaledVector(f, d).addScaledVector(right, nx * hw).addScaledVector(up, ny * hh);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, f.clone().negate()));
  return <group position={p.toArray()} quaternion={q.toArray() as [number, number, number, number]} scale={hw / 3}>{children}</group>;
};

/** Plat teks menempel layar (tidak pernah terpotong, apa pun gerak kamera). slot: "A" (atas), "B" (di bawah A), "C" (tengah-atas). wf = lebar plat sebagai pecahan lebar layar (maks 0.86). at = detik muncul. Ukuran font otomatis menyesuaikan panjang teks. */
export const HudTag: React.FC<{ t: number; keys: Key[]; at: number; text: string; slot?: "A" | "B" | "C"; nx?: number; ny?: number; wf?: number; bg?: string; fg?: string; fs?: number; rz?: number; major?: boolean }> = ({ t, keys, at, text, slot = "A", nx = 0, ny, wf = 0.78, bg = "#e5233a", fg = "#fff", fs = 0.6, rz, major }) => {
  if (!tagOn(major)) return null; // kartu biasa disembunyikan; hanya major=true yang tampil (lihat style/tags.ts)
  const Y = ny ?? { A: 0.8, B: 0.58, C: 0.4 }[slot], r = rz ?? (slot === "B" ? -0.035 : 0.035);
  const W = Math.min(wf, 0.86) * 6, H = 0.9, chars = Math.max(...text.split("\n").map((l) => l.length)), fit = Math.min(fs, (0.9 * W) / (0.66 * chars * H));
  const k = popK(t, at, 0.3);
  return <Hud t={t} keys={keys} nx={nx} ny={Y}><group scale={k}><Txt p={[0, 0, 0]} s={[W, H]} text={text} bg={bg} fg={fg} fs={fit} frame="#0b0d1a" rot={[0, 0, r]} /></group></Hud>;
};

/** Pembungkus untuk kartu teks 3D di dunia (Txt langsung, bukan HudTag): hanya tampil bila major=true (atau TAGS.mode="all"). Pakai: <TagGate major><Pop ...><Txt .../></Pop></TagGate> */
export const TagGate: React.FC<{ major?: boolean; children: React.ReactNode }> = ({ major, children }) => (tagOn(major) ? <>{children}</> : null);
