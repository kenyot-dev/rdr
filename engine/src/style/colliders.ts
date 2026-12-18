// colliders.ts (v22) — data tabrakan per lokasi supaya tokoh & kamera TIDAK menembus dinding / benda.
// Sebelumnya engine tidak punya data tabrakan sama sekali: posisi tokoh/kamera diketik manual. Sekarang:
//  - <Person set="toko"> memeriksa telapak kaki (lingkaran) terhadap benda padat + batas dinding; bila menembus, otomatis didorong keluar.
//  - fitKeys(keys, "toko") menjepit posisi kamera ke dalam ruangan dan keluar dari benda padat (kamera tidak lagi menembus dinding saat orbit).
//  - Mode cek (inputProps.clearCheck): setiap koreksi dicatat sebagai "[CLEAR] ..." di log browser; `node scripts/check_clearance.mjs <CompId>` mengumpulkannya.
// Bila lokasi/properti digeser di toko.tsx, ubah angka di sini juga (satu sumber kebenaran: LAYOUT di toko.tsx + berkas ini).
import { getInputProps } from "remotion";
export type P3 = [number, number, number];
export type Solid = { id: string; x0: number; x1: number; z0: number; z1: number; top: number };
export type Rect = { x0: number; x1: number; z0: number; z1: number };
export type SetDef = { walk: Rect; cam: Rect; solids: Solid[] };
export type SetId = "toko" | "kios" | "pasar" | "rumah" | "masjidLuar" | "masjidDalam";

const bx = (id: string, cx: number, cz: number, w: number, d: number, top: number): Solid => ({ id, x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, top });
/** benda yang menempel dinding belakang (z=-6): padat sampai dinding, jadi satu-satunya jalan keluar = ke depan (tidak ada celah di belakangnya). */
const bw = (id: string, cx: number, cz: number, w: number, d: number, top: number): Solid => ({ id, x0: cx - w / 2, x1: cx + w / 2, z0: -6, z1: cz + d / 2, top });
/** tumpukan karung (TumpukKarung): lebar baris dasar = n*1.4, kedalaman 0.62, tinggi rows*1.4 */
const karung = (id: string, cx: number, cz: number, n: number, rows: number) => bw(id, cx, cz, n * 1.4 + 0.1, 0.7, rows * 1.4 + 0.1);

const tokoSolids = (ox = 0): Solid[] => [
  karung("karung-belakang", ox - 3.4, -4.9, 4, 3), karung("karung-tengah", ox + 0.6, -4.9, 2, 2),
  bx("meja-kasir", ox + 2.6, -1.2, 3.52, 1.42, 1.7),
];
const kiosSolids = (ox = 14): Solid[] => [
  karung("kios-karung-kiri", ox - 3.4, -4.9, 4, 3), karung("kios-karung-kanan", ox + 2.4, -4.9, 3, 3),
  bx("kios-meja-kasir", ox - 2.6, -1.2, 3.52, 1.42, 1.7),
];
const lorong: Solid[] = [-12, -4, 4, 12, 20, 28].map((x) => bx(`kios-seberang-${x}`, x, 17, 6.8, 2.8, 3.6));
const SEKAT: Solid = { id: "sekat-toko-kios", x0: 6.9, x1: 7.1, z0: -6, z1: 4, top: 9 };

export const SETS: Record<SetId, SetDef> = {
  toko: { walk: { x0: -7, x1: 7, z0: -6, z1: 12 }, cam: { x0: -6.6, x1: 6.6, z0: -5.6, z1: 40 }, solids: [...tokoSolids(), ...lorong] },
  kios: { walk: { x0: 7, x1: 21, z0: -6, z1: 12 }, cam: { x0: 7.4, x1: 20.6, z0: -5.6, z1: 40 }, solids: [...kiosSolids(), ...lorong] },
  // toko + kios berdampingan (sekat di x=7): tokoh/kamera boleh pindah antar-kios lewat depan (z > 4)
  pasar: { walk: { x0: -7, x1: 21, z0: -6, z1: 12 }, cam: { x0: -6.6, x1: 20.6, z0: -5.6, z1: 40 }, solids: [...tokoSolids(), ...kiosSolids(), SEKAT, ...lorong] },
  rumah: { walk: { x0: -9, x1: 9, z0: -6, z1: 5 }, cam: { x0: -8.6, x1: 12, z0: -5.6, z1: 30 }, solids: [
    bw("sofa", -3.6, -4.9, 4.9, 1.8, 1.9), bw("lemari", -7.6, -4.9, 2.6, 1.1, 3.4), bw("tanaman", -1.0, -5.2, 1.0, 1.0, 2.2),
    bw("konter", 6.6, -5.2, 3.3, 1.3, 1.7), bx("meja-makan", 4.2, -2.4, 3.0, 1.5, 1.1) ] },
  masjidLuar: { walk: { x0: -10, x1: 10, z0: -8, z1: 8 }, cam: { x0: -9.6, x1: 9.6, z0: -7.6, z1: 40 }, solids: [
    bx("bangunan-masjid", 0, -4, 9.4, 5.4, 5.2), bx("menara", -5.3, -4, 1.2, 1.2, 8.2) ] },
  masjidDalam: { walk: { x0: -8, x1: 8, z0: -6, z1: 12 }, cam: { x0: -7.6, x1: 7.6, z0: -5.6, z1: 30 }, solids: [ bw("mimbar", 3.6, -5.2, 1.6, 1.3, 1.9) ] },
};

/** jarak lingkaran (x,z,r) ke persegi; <0 = menembus. Mengembalikan vektor dorong keluar. */
const push = (x: number, z: number, r: number, s: Rect): [number, number] | null => {
  const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1)), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
  if (d >= r) return null;
  if (d > 1e-6) return [dx / d * (r - d), dz / d * (r - d)];
  const l = x - s.x0, rr = s.x1 - x, t = z - s.z0, b = s.z1 - z, m = Math.min(l, rr, t, b); // pusat di dalam persegi: keluar lewat sisi terdekat
  return m === l ? [-(l + r), 0] : m === rr ? [rr + r, 0] : m === t ? [0, -(t + r)] : [0, b + r];
};

/** Telapak kaki tokoh (lingkaran radius r) -> posisi aman di dalam batas jalan & di luar benda padat. */
export function resolveFoot(set: SetId, p: P3, r: number): { p: P3; moved: boolean; hit: string[] } {
  const S = SETS[set]; if (!S) return { p, moved: false, hit: [] };
  let x = p[0], z = p[2]; const hit: string[] = [], w = S.walk;
  for (let it = 0; it < 6; it++) {
    let any = false;
    const cx = Math.max(w.x0 + r, Math.min(w.x1 - r, x)), cz = Math.max(w.z0 + r, Math.min(w.z1, z)); // sisi belakang = dinding; sisi depan terbuka
    if (cx !== x || cz !== z) { if (!hit.includes("dinding")) hit.push("dinding"); x = cx; z = cz; any = true; }
    for (const s of S.solids) { const v = push(x, z, r, s); if (v) { x += v[0]; z += v[1]; any = true; if (!hit.includes(s.id)) hit.push(s.id); } }
    if (!any) break;
  }
  const moved = Math.hypot(x - p[0], z - p[2]) > 0.02;
  return { p: moved ? [x, p[1], z] : p, moved, hit };
}

/** Posisi kamera -> di dalam ruangan (dinding samping & belakang) dan di luar benda padat (selama kamera lebih rendah dari puncaknya). */
export function fitCamPos(set: SetId, pos: P3): { pos: P3; moved: boolean; hit: string[] } {
  const S = SETS[set]; if (!S) return { pos, moved: false, hit: [] };
  const c = S.cam, hit: string[] = []; let [x, y, z] = pos;
  const cx = Math.max(c.x0, Math.min(c.x1, x)), cz = Math.max(c.z0, Math.min(c.z1, z)); if (cx !== x || cz !== z) { hit.push("dinding"); x = cx; z = cz; }
  for (let it = 0; it < 4; it++) { let any = false; for (const s of S.solids) if (y < s.top + 0.3) { const v = push(x, z, 0.35, s); if (v) { x += v[0]; z += v[1]; any = true; if (!hit.includes(s.id)) hit.push(s.id); } } if (!any) break; }
  const moved = Math.hypot(x - pos[0], z - pos[2]) > 0.02;
  return { pos: moved ? [x, y, z] : pos, moved, hit };
}

/** Jepit semua key kamera (hasil shot.*) ke dalam lokasi. Dipakai Cam DAN HudTag dengan keys yang sama -> plat teks tetap menempel layar. */
export function fitKeys<K extends { pos: P3 }>(keys: K[], set: SetId): K[] {
  return keys.map((k) => { const r = fitCamPos(set, k.pos); return r.moved ? { ...k, pos: r.pos } : k; });
}

/** Radius telapak kaki tokoh dari tinggi billboard (badan lonceng ±0.155h dari tengah; lengan terentang menambah). */
export const footR = (h: number, armsOut = false) => h * (armsOut ? 0.2 : 0.16);

/** Cek lintasan (daftar titik [x,z] yang dilewati tokoh, mis. keyframe jalan): kembalikan benda yang akan tertembus. Dipakai saat menyusun adegan jalan. */
export function checkPath(set: SetId, pts: [number, number][], r: number, step = 0.15): string[] {
  const out = new Set<string>();
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k <= n; k++) { const u = k / n, q = resolveFoot(set, [a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u], r); if (q.moved) q.hit.forEach((h) => out.add(h)); }
  }
  return [...out];
}

/** Catat koreksi tabrakan HANYA saat mode cek (inputProps.clearCheck=true) supaya render biasa tidak berisik. */
export const clearLog = (msg: string) => { try { if ((getInputProps() as { clearCheck?: boolean }).clearCheck) console.warn("[CLEAR] " + msg); } catch { /* abaikan */ } };
