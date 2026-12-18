// toko.tsx — properti & dunia TETAP seri "MENIPU TIMBANGAN" (lihat 02-videos/menipu-timbangan/SERI.md, aturan kontinuitas 8-10).
// Posisi toko, kios, meja kasir, timbangan, CCTV TIDAK boleh berubah: pakai LAYOUT di bawah, jangan menaruh ulang di tiap adegan.
// Komponen: Timbangan, AnakTimbangan, KarungBeras, TumpukKarung, BerasKemasan, CCTV, LayarRekaman (ASLI vs SALINAN), PonselDeni, BukuTransaksi,
// MejaKasir, TokoRahmat, KiosHusein, RumahRahmat, MasjidPasar, MasjidDalam.
import React from "react";
import { sceneFlags } from "./real-sky";
import { useWorld } from "./world";
import { MasjidLuarReal } from "./real-masjid";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "./toon";
import { V3 } from "./kit";
import { Txt, POP } from "./minimarket";
import { Plant, Rug } from "./props";
import { Plafon, LampuTL, KipasAngin, KabelDinding, Poster, JendelaTerang, LampuGantung, Kandil, PilarDalam, Keset, Ruang } from "./real-interior";

/** Tata letak TETAP (koordinat dunia). Toko di x=0, kios Pak Husein tepat di sebelah kanan (x=14), dipisah sekat di x=7. Toko menghadap +z (kamera). */
export const LAYOUT = {
  toko: [0, 0, 0] as V3, kios: [14, 0, 0] as V3, sekat: 7,
  kasir: [2.6, 0, -1.2] as V3,          // meja kasir (atas y=1.6)
  timbangan: [2.0, 1.65, -1.2] as V3,   // timbangan digital Pak Rahmat (SATU-SATUNYA yang dimanipulasi)
  cctv: [-5.4, 6.3, -4.6] as V3,        // sudut kiri-belakang toko, menghadap kasir
  karung: [-3.4, 0, -4.9] as V3,        // tumpukan karung di bagian belakang
  timbanganHusein: [14.6, 1.65, -1.2] as V3, // timbangan kios (normal)
};

/** Timbangan digital. kg = angka di layar (mis. "5.00"). curang=true -> sedikit berbeda: lampu kecil merah di panel (hanya di toko Pak Rahmat). */
export const Timbangan: React.FC<{ p: V3; s?: number; kg?: string; curang?: boolean; rotY?: number; flash?: number }> = ({ p, s = 1, kg = "0.00", curang, rotY = 0, flash = 0 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.12, 0]} s={[1.5, 0.24, 1.0]} color="#c9ced8" line={4} />
    <Box p={[0, 0.29, 0.02]} s={[1.3, 0.1, 0.84]} color="#eef1f6" line={3} />
    <Box p={[0, 0.62, -0.38]} s={[1.3, 0.62, 0.16]} color="#2b3350" line={4} />
    <Txt p={[0, 0.64, -0.29]} s={[1.0, 0.36]} text={kg + " kg"} bg="#10231a" fg="#7dff9a" fs={0.62} frame="#0b0d1a" />
    {[-0.5, -0.25, 0.0, 0.25, 0.5].map((x) => <Box key={x} p={[x, 0.31, 0.5]} s={[0.16, 0.05, 0.06]} color="#9aa3b5" line={2} />)}
    {curang ? <Ball p={[0.62, 0.9, -0.28]} r={0.05 + 0.02 * flash} color="#ff3b3b" ink={0.015} /> : null}
  </group>
);

/** Anak timbangan 1 kg (logam gelap, label 1 KG). */
export const AnakTimbangan: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.16, 0]} rt={0.3} rb={0.36} h={0.32} color="#4a505e" line={3} />
    <Cyl p={[0, 0.36, 0]} rt={0.14} h={0.1} color="#5c6373" line={3} />
    <Ball p={[0, 0.46, 0]} r={0.1} color="#6a7285" ink={0.03} />
    <Txt p={[0, 0.17, 0.37]} s={[0.4, 0.22]} text="1 KG" bg="#e8eaf0" fg="#14141a" fs={0.62} frame="#0b0d1a" />
  </group>
);

/** Karung beras (krem, ikat di atas, pita merah + label). */
export const KarungBeras: React.FC<{ p: V3; s?: number; rotY?: number; label?: string; band?: string }> = ({ p, s = 1, rotY = 0, label = "BERAS", band = "#c0463a" }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.7, 0]} s={[1.3, 1.4, 0.62]} color="#e9dcb5" line={4} />
    <Box p={[0, 1.46, 0]} s={[0.9, 0.2, 0.46]} color="#d9c999" line={3} />
    <Box p={[0, 1.04, 0.32]} s={[1.3, 0.34, 0.03]} color={band} line={2} />
    <Txt p={[0, 1.04, 0.35]} s={[1.1, 0.28]} text={label} fg="#fff" fs={0.7} />
    <Box p={[0, 0.5, 0.32]} s={[0.9, 0.04, 0.02]} color="#c9b98a" line={0} />
  </group>
);
/** Tumpukan karung rapi: baris bawah n, atas n-1, ... (maks 4 baris). Lebar tiap karung 1.4. */
export const TumpukKarung: React.FC<{ p: V3; n?: number; rows?: number; neat?: boolean }> = ({ p, n = 4, rows = 3, neat = true }) => (
  <group position={p}>
    {Array.from({ length: rows }, (_, r) => Array.from({ length: Math.max(1, n - r) }, (_, i) => (
      <KarungBeras key={`${r}-${i}`} p={[(i - (n - r - 1) / 2) * 1.4, r * 1.4, 0]} rotY={neat ? 0 : ((r * 7 + i * 3) % 5 - 2) * 0.05} />
    )))}
  </group>
);

/** Beras dalam kemasan plastik (5 kg). Barang dagangan yang menjadi sumber kecurangan. */
export const BerasKemasan: React.FC<{ p: V3; s?: number; rot?: V3; kg?: string }> = ({ p, s = 1, rot, kg = "5 KG" }) => (
  <group position={p} scale={s} rotation={rot}>
    <Box p={[0, 0.5, 0]} s={[0.78, 1.0, 0.3]} color="#f5f8fb" line={3} />
    <Box p={[0, 1.02, 0]} s={[0.78, 0.07, 0.3]} color="#d8e0ea" line={2} />
    <Box p={[0, 0.5, 0.16]} s={[0.66, 0.5, 0.02]} color="#2f8a54" line={2} />
    <Txt p={[0, 0.6, 0.18]} s={[0.6, 0.2]} text="BERAS" fg="#fff" fs={0.72} />
    <Txt p={[0, 0.38, 0.18]} s={[0.4, 0.16]} text={kg} bg="#ffd23a" fg="#2a1a0a" fs={0.72} />
  </group>
);

/** Kamera CCTV: bodi putih, lensa, braket; LED merah berkedip (t = detik). rotY = arah hadap. */
export const CCTV: React.FC<{ p: V3; t?: number; rotY?: number; s?: number }> = ({ p, t = 0, rotY = 0.55, s = 1 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.3, -0.2]} s={[0.22, 0.5, 0.12]} color="#8c92a8" line={3} />
    <Box p={[0, 0, 0.05]} s={[0.5, 0.4, 0.8]} color="#f1f3f8" line={4} rot={[0.18, 0, 0]} />
    <Cyl p={[0, -0.04, 0.52]} rt={0.16} h={0.18} color="#1b1f33" line={3} rot={[Math.PI / 2 + 0.18, 0, 0]} />
    <Ball p={[0.17, 0.14, 0.3]} r={0.05 + (Math.sin(t * 5) > 0 ? 0.02 : 0)} color={Math.sin(t * 5) > 0 ? "#ff3b3b" : "#7a1f1f"} ink={0.015} />
  </group>
);

/** Layar rekaman. asli=true: monitor DVR toko (bingkai BIRU, label "ASLI · DVR TOKO"). asli=false: salinan di ponsel Deni (bingkai HIJAU, label "SALINAN · PONSEL DENI"). Keduanya jelas berbeda (kontinuitas 10). */
export const LayarRekaman: React.FC<{ p: V3; s?: [number, number]; asli?: boolean; t?: number; rot?: V3; tamper?: number; hapus?: number }> = ({ p, s = [2.4, 1.5], asli = true, t = 0, rot, tamper = 0, hapus = 0 }) => (
  <CanvasPlane p={p} s={s} rot={rot} px={[Math.round(s[0] * 200), Math.round(s[1] * 200)]} frame={asli ? "#2a63d9" : "#1f9a52"} draw={(c, W, H) => {
    c.fillStyle = "#0c1018"; c.fillRect(0, 0, W, H);
    // sketsa adegan toko dari atas: meja kasir + timbangan + sosok
    c.fillStyle = "#26304a"; c.fillRect(W * 0.52, H * 0.46, W * 0.4, H * 0.26);
    c.fillStyle = "#c9ced8"; c.fillRect(W * 0.58, H * 0.4, W * 0.12, H * 0.07);
    c.fillStyle = tamper > 0.5 ? "#ff6b6b" : "#7dff9a"; c.fillRect(W * 0.6, H * 0.42, W * 0.08, H * 0.025);
    c.fillStyle = "#8d6a4a"; c.beginPath(); c.arc(W * 0.42, H * 0.52, H * 0.07, 0, 7); c.fill(); c.fillRect(W * 0.38, H * 0.58, W * 0.08, H * 0.2);
    if (tamper > 0.5) { c.strokeStyle = "#ffd23a"; c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.47, H * 0.62); c.lineTo(W * 0.58, H * 0.46); c.stroke(); }
    // HUD: REC + waktu + label
    c.font = `800 ${H * 0.075}px ${POP}`; c.textBaseline = "top"; c.textAlign = "left";
    if (Math.sin(t * 5) > -0.2) { c.fillStyle = "#ff3b3b"; c.beginPath(); c.arc(W * 0.07, H * 0.1, H * 0.035, 0, 7); c.fill(); }
    c.fillStyle = "#fff"; c.fillText("REC", W * 0.12, H * 0.055);
    c.textAlign = "right"; c.fillText("14:" + String(20 + Math.floor(t / 60) % 40).padStart(2, "0") + ":" + String(Math.floor(t) % 60).padStart(2, "0"), W * 0.96, H * 0.055);
    c.textAlign = "center"; c.fillStyle = asli ? "#6ea2ff" : "#5cf08e"; c.font = `800 ${H * 0.07}px ${POP}`;
    c.fillText(asli ? "ASLI · DVR TOKO" : "SALINAN · PONSEL DENI", W / 2, H * 0.88);
    if (hapus > 0) { c.fillStyle = `rgba(0,0,0,${0.75 * hapus})`; c.fillRect(0, 0, W, H); c.fillStyle = "#ff6b6b"; c.font = `800 ${H * 0.1}px ${POP}`; c.textBaseline = "middle"; c.fillText(hapus > 0.6 ? "DIHAPUS" : "MENGHAPUS...", W / 2, H / 2); }
  }} />
);

/** Ponsel Deni: salinan rekaman CCTV di layar (asli=false -> bingkai hijau). on 0..1 layar nyala. */
export const PonselDeni: React.FC<{ p: V3; s?: number; rot?: V3; on?: number; t?: number }> = ({ p, s = 1, rot, on = 1, t = 0 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, 0]} s={[1.0, 1.9, 0.12]} color="#1c2548" line={4} />
    <Box p={[0, 0.04, 0.07]} s={[0.86, 1.62, 0.03]} color={on > 0.5 ? "#0c1018" : "#05060d"} line={2} />
    {on > 0.5 ? <LayarRekaman p={[0, 0.04, 0.1]} s={[0.82, 1.2]} asli={false} t={t} /> : null}
    {on > 0.5 ? <Txt p={[0, -0.62, 0.1]} s={[0.7, 0.18]} text="BUKTI" bg="#1f9a52" fg="#fff" fs={0.62} /> : null}
  </group>
);

/** Buku transaksi: sampul cokelat, halaman bergaris, kolom BERAS / KG / HARGA (angka disamarkan). */
export const BukuTransaksi: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, -0.06]} s={[2.4, 3.0, 0.1]} color="#6b4226" line={4} />
    <CanvasPlane p={[0, 0, 0]} s={[2.2, 2.8]} px={[330, 420]} draw={(c, W, H) => {
      c.fillStyle = "#fbf3dc"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#2a63d9"; c.fillRect(0, 0, W, 58); c.fillStyle = "#fff"; c.font = `800 34px ${POP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TRANSAKSI", W / 2, 30);
      c.strokeStyle = "#b9c6e6"; c.lineWidth = 2; for (let y = 90; y < H - 10; y += 40) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); }
      c.strokeStyle = "#c0463a"; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 60); c.lineTo(150, H); c.moveTo(236, 60); c.lineTo(236, H); c.stroke();
      c.fillStyle = "#2a2a34"; c.font = `800 22px ${POP}`; c.textAlign = "left"; ["BERAS", "BERAS", "BERAS", "BERAS", "BERAS", "BERAS", "BERAS", "BERAS"].forEach((_, i) => { const y = 108 + i * 40; c.fillText("Beras", 24, y); c.fillText(i % 2 ? "10 kg" : "5 kg", 160, y); c.fillText("Rp •••", 248, y); });
    }} />
  </group>
);

/** Meja kasir (atas di y=1.6): lemari kayu + slab atas, laci, kalkulator kecil. */
export const MejaKasir: React.FC<{ p?: V3; w?: number }> = ({ p = LAYOUT.kasir, w = 3.4 }) => (
  <group position={p}>
    <Box p={[0, 0.78, 0]} s={[w, 1.56, 1.3]} color="#a06a3a" line={4} />
    <Box p={[0, 1.6, 0]} s={[w + 0.12, 0.1, 1.42]} color="#e6d3a8" line={3} />
    <Box p={[-w / 4, 0.8, 0.67]} s={[w / 2 - 0.12, 1.3, 0.03]} color="#8a5630" line={2} />
    <Box p={[w / 4, 1.2, 0.67]} s={[w / 2 - 0.12, 0.5, 0.03]} color="#8a5630" line={2} />
    <Ball p={[w / 4, 1.2, 0.72]} r={0.06} color="#e6c36a" ink={0.02} />
    <Box p={[-1.0, 1.72, 0.1]} s={[0.5, 0.12, 0.4]} color="#2b3350" line={2} />
  </group>
);

// ---- properti rumah generik (dipindah dari seri lama) ----
/** Sofa tua: cokelat pudar, bantalan ada tambalan. Menghadap +z. */
export const Sofa: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.45, 0]} s={[4.4, 0.9, 1.5]} color="#8a5a3a" line={4} />
    <Box p={[0, 1.35, -0.55]} s={[4.4, 1.1, 0.4]} color="#7a4c30" line={4} />
    <Box p={[-2.25, 0.85, 0]} s={[0.4, 1.3, 1.5]} color="#6f4429" line={4} />
    <Box p={[2.25, 0.85, 0]} s={[0.4, 1.3, 1.5]} color="#6f4429" line={4} />
    <Box p={[-0.9, 1.0, 0.2]} s={[1.6, 0.2, 1.0]} color="#9a6a46" line={2} />
    <Box p={[0.9, 1.0, 0.2]} s={[1.6, 0.2, 1.0]} color="#9a6a46" line={2} />
    <Box p={[1.2, 1.02, 0.5]} s={[0.5, 0.2, 0.02]} color="#b98a52" line={2} />
  </group>
);

export const LemariKayu: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 1.7, 0]} s={[2.6, 3.4, 1.1]} color="#7a4a26" line={4} />
    <Box p={[-0.65, 1.7, 0.57]} s={[1.15, 3.0, 0.04]} color="#8a5630" line={2} />
    <Box p={[0.65, 1.7, 0.57]} s={[1.15, 3.0, 0.04]} color="#8a5630" line={2} />
    <Ball p={[-0.15, 1.7, 0.63]} r={0.07} color="#e6c36a" ink={0.02} /><Ball p={[0.15, 1.7, 0.63]} r={0.07} color="#e6c36a" ink={0.02} />
  </group>
);

export const Piring: React.FC<{ p: V3; s?: number; nasi?: number }> = ({ p, s = 1, nasi = 0 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.04, 0]} rt={0.5} h={0.08} color="#f4f6fa" line={3} />
    <Cyl p={[0, 0.09, 0]} rt={0.34} h={0.03} color="#dfe6f2" line={0} />
    {nasi > 0 ? <Ball p={[0, 0.14, 0]} r={0.26 * nasi} color="#fffdf0" s={[1, 0.6, 1]} ink={0.05} /> : null}
  </group>
);

/** Meja makan kecil (empat kaki). Atas di y≈1.0. */
export const MejaMakan: React.FC<{ p: V3; w?: number }> = ({ p, w = 3.0 }) => (
  <group position={p}>
    <Box p={[0, 1.0, 0]} s={[w, 0.14, 1.5]} color="#c9a46a" line={4} />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={`${a}${b}`} p={[a * (w / 2 - 0.12), 0.47, b * 0.58]} s={[0.14, 0.94, 0.14]} color="#9a7442" line={3} />))}
  </group>
);

/** Konter dapur: lemari bawah + permukaan. Atas di y=1.6. */
export const Konter: React.FC<{ p: V3; w?: number }> = ({ p, w = 3.2 }) => (
  <group position={p}>
    <Box p={[0, 0.78, 0]} s={[w, 1.56, 1.2]} color="#b9a27a" line={4} />
    <Box p={[0, 1.6, 0]} s={[w + 0.1, 0.1, 1.3]} color="#e6e1d2" line={3} />
    <Box p={[-w / 4, 0.75, 0.61]} s={[w / 2 - 0.1, 1.3, 0.03]} color="#a58e66" line={2} />
    <Box p={[w / 4, 0.75, 0.61]} s={[w / 2 - 0.1, 1.3, 0.03]} color="#a58e66" line={2} />
  </group>
);

const Luar: React.FC = () => { sceneFlags.outdoor = true; return null; };
const Dinding: React.FC<{ p: V3; s: [number, number]; rot?: V3; a: string; b?: string }> = ({ p, s, rot, a, b }) => (<Surface p={p} s={s} rot={rot} kind="plain" a={a} b={b ?? a} unit={Math.max(s[0], s[1])} />);

/** TOKO BERAS PAK RAHMAT: lantai ubin, dinding belakang, tumpukan karung di belakang, MEJA KASIR + TIMBANGAN di depan, CCTV di sudut. t = detik (kedip LED). curang = lampu merah di timbangan. kg = angka timbangan. */
export const TokoRahmat: React.FC<{ t?: number; kg?: string; curang?: boolean; flash?: number; withScale?: boolean }> = ({ t = 0, kg = "5.00", curang = true, flash = 0, withScale = true }) => (
  <group>
    <Surface p={[0, 0, 11]} s={[14, 36]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#d9d2c0" b="#cbc3ad" unit={2} />
    <Ruang x0={-7} x1={7} wall="#e8dcc0" ceil="#efe8d6" />
    <Dinding p={[0, 4.5, -6]} s={[14, 9]} a="#e8dcc0" />
    <Box p={[0, 0.22, -5.9]} s={[14, 0.44, 0.12]} color="#8a5a34" line={3} />
    <Dinding p={[-7, 4.5, -1]} s={[10, 9]} rot={[0, Math.PI / 2, 0]} a="#e1d4b6" />
    <Dinding p={[LAYOUT.sekat, 4.5, -1]} s={[10, 9]} rot={[0, -Math.PI / 2, 0]} a="#d6c8a8" />
    <Box p={[0, 8.3, -5.6]} s={[9.6, 1.5, 0.35]} color="#2f8a54" line={4} />
    <Txt p={[0, 8.3, -5.4]} s={[9.2, 1.2]} text="TOKO BERAS RAHMAT" fg="#fff" fs={0.62} />
    <TumpukKarung p={LAYOUT.karung} n={4} rows={3} />
    <TumpukKarung p={[0.6, 0, -4.9]} n={2} rows={2} />
    <MejaKasir />
    {withScale ? <Timbangan p={LAYOUT.timbangan} kg={kg} curang={curang} flash={flash} /> : null}
    <BukuTransaksi p={[3.7, 1.95, -1.1]} s={0.22} rot={[-0.9, 0, 0.05]} />
    <CCTV p={LAYOUT.cctv} t={t} />
    {/* v24 detail interior: plafon sebagian + lampu TL + kipas + poster + jendela + kabel */}
    <Plafon x0={-7} x1={7} z0={-6} z1={-3.2} y={9.4} color="#eee7d4" />
    <LampuTL p={[-2.6, 9.0, -4.6]} on={1} /><LampuTL p={[3, 9.0, -4.6]} on={1} />
    <KipasAngin p={[0.2, 9.0, -4.4]} t={t} r={1.9} />
    <Poster p={[-1.6, 5.3, -5.92]} s={[2.3, 2.9]} kind="harga" frame="#6a4a2a" />
    <Poster p={[3.6, 5.6, -5.92]} s={[2.0, 1.5]} kind="foto" seed={1} />
    <group position={[-6.88, 5.2, -1.2]} rotation={[0, Math.PI / 2, 0]}><JendelaTerang p={[0, 0, 0]} w={3.2} h={3.4} /></group>
    <KabelDinding x={5.6} y0={1.2} y1={8.6} z={-5.9} />
    <Keset p={[0.2, 0.0, 3.2]} s={[3.2, 1.6]} />
  </group>
);

/** KIOS PAK HUSEIN (di sebelah toko, offset LAYOUT.kios): karung tersusun rapi, timbangan digital NORMAL (tanpa lampu merah). */
export const KiosHusein: React.FC<{ p?: V3; kg?: string; withScale?: boolean }> = ({ p = LAYOUT.kios, kg = "5.00", withScale = true }) => (
  <group position={p}>
    <Surface p={[0, 0, 11]} s={[14, 36]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#d9d2c0" b="#cbc3ad" unit={2} />
    <Ruang x0={-7} x1={7} wall="#e8dcc0" ceil="#efe8d6" />
    <Dinding p={[0, 4.5, -6]} s={[14, 9]} a="#e3ead6" />
    <Box p={[0, 0.22, -5.9]} s={[14, 0.44, 0.12]} color="#6d8a5a" line={3} />
    <Dinding p={[7, 4.5, -1]} s={[10, 9]} rot={[0, -Math.PI / 2, 0]} a="#d8e0c8" />
    <Box p={[0, 8.3, -5.6]} s={[9.6, 1.5, 0.35]} color="#c9a21f" line={4} />
    <Txt p={[0, 8.3, -5.4]} s={[9.2, 1.2]} text="BERAS HUSEIN" fg="#2a1a0a" fs={0.62} />
    <TumpukKarung p={[-3.4, 0, -4.9]} n={4} rows={3} />
    <TumpukKarung p={[2.4, 0, -4.9]} n={3} rows={3} />
    <MejaKasir p={[-2.6, 0, -1.2]} />
    {withScale ? <Timbangan p={[-3.2, 1.65, -1.2]} kg={kg} /> : null}
    <Plafon x0={-7} x1={7} z0={-6} z1={-3.2} y={9.4} color="#eef0e0" />
    <LampuTL p={[-2.2, 9.0, -4.6]} on={1} /><LampuTL p={[3, 9.0, -4.6]} on={1} />
    <Poster p={[4.6, 5.2, -5.92]} s={[2.3, 2.9]} kind="harga" frame="#4a5a3a" />
    <KabelDinding x={-5.6} y0={1.2} y1={8.6} z={-5.9} />
  </group>
);

/** RUMAH PAK RAHMAT: ruang tengah (sofa, lemari) + meja makan kecil dekat dapur. Sederhana, padat. */
export const RumahRahmat: React.FC = () => (
  <group>
    <Surface p={[0, 0, 11]} s={[18, 36]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#a8774a" b="#98683d" unit={2} />
    <Ruang x0={-9} x1={9} wall="#cfe0cf" ceil="#f0ead9" />
    <Dinding p={[0, 4.5, -6]} s={[18, 9]} a="#cfe0cf" />
    <Box p={[0, 0.22, -5.9]} s={[18, 0.44, 0.12]} color="#7a5a3a" line={3} />
    <Dinding p={[-9, 4.5, -1]} s={[10, 9]} rot={[0, Math.PI / 2, 0]} a="#c3d6c3" />
    <Rug p={[-2.6, 0, -1.2]} s={[5.6, 3.4]} a="#b9503f" b="#f0d9a8" />
    <Sofa p={[-3.6, 0, -4.9]} />
    <LemariKayu p={[-7.6, 0, -4.9]} />
    <Plant p={[-1.0, 0, -5.2]} />
    {/* sisi kanan: dapur kecil + meja makan */}
    <Konter p={[6.6, 0, -5.2]} w={3.2} />
    <MejaMakan p={[4.2, 0, -2.4]} />
    <Piring p={[3.6, 1.07, -2.4]} nasi={0.8} s={0.8} /><Piring p={[4.8, 1.07, -2.4]} nasi={0.8} s={0.8} />
    <JendelaTerang p={[2.2, 5.4, -5.9]} w={4.6} h={3.6} curtain="#c9b27a" />
    <Poster p={[-4.2, 6.2, -5.92]} s={[2.4, 1.7]} kind="foto" seed={2} frame="#7a5a3a" />
    <Poster p={[-1.2, 6.2, -5.92]} s={[1.5, 1.9]} kind="foto" seed={0} frame="#7a5a3a" />
    <Plafon x0={-9} x1={9} z0={-6} z1={-4.2} y={9.4} color="#f0ead9" />
    <LampuGantung p={[-2.6, 9.3, -2]} drop={2.6} /><KipasAngin p={[5.4, 9.2, -1]} t={0} r={2} />
    <KabelDinding x={8.1} y0={1.2} y1={8.6} z={-5.9} />
  </group>
);

/** MASJID PASAR (tampak luar): bangunan krem, kubah hijau, menara kecil, pintu lengkung, papan nama. */
const MasjidLama: React.FC = () => (<>
    <Box p={[0, 2.4, -4]} s={[9, 4.8, 5]} color="#f1ead2" line={4} />
    <Box p={[0, 4.95, -4]} s={[9.4, 0.3, 5.4]} color="#2f8a54" line={4} />
    <Ball p={[0, 5.6, -4]} r={2.3} color="#2f8a54" s={[1, 0.78, 1]} />
    <Cyl p={[0, 7.6, -4]} rt={0.05} h={0.9} color="#e6c36a" line={2} />
    <Ball p={[0, 8.15, -4]} r={0.14} color="#e6c36a" ink={0.02} />
    <Cyl p={[-5.3, 3.4, -4]} rt={0.55} h={6.8} color="#f1ead2" line={4} />
    <Cyl p={[-5.3, 6.9, -4]} rt={0.8} rb={0.55} h={0.5} color="#2f8a54" line={3} />
    <Ball p={[-5.3, 7.6, -4]} r={0.62} color="#2f8a54" s={[1, 1.1, 1]} />
    <Box p={[0, 1.7, -1.45]} s={[1.9, 3.4, 0.14]} color="#4a2f1a" line={3} />
    <Ball p={[0, 3.45, -1.45]} r={0.95} color="#4a2f1a" s={[1, 0.8, 0.12]} ink={0.04} />
    {[-3, 3].map((x) => <React.Fragment key={x}><Box p={[x, 2.3, -1.45]} s={[1.2, 1.8, 0.1]} color="#8ed0ff" line={3} /><Ball p={[x, 3.2, -1.45]} r={0.6} color="#8ed0ff" s={[1, 0.7, 0.1]} ink={0.04} /></React.Fragment>)}
    <Txt p={[0, 4.58, -1.3]} s={[3.4, 0.46]} text="MASJID PASAR" bg="#1d5a3a" fg="#fff" fs={0.62} frame="#0b0d1a" />
</>);
const MasjidLuarSwitch: React.FC = () => (useWorld().style === "diorama" ? <MasjidLuarReal /> : <MasjidLama />);
export const MasjidPasar: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => (
  <group position={p}>
    <Luar />
    <Surface p={[0, 0, 0]} s={[20, 16]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#d6d2c4" b="#c6c1b0" unit={2} />
    <MasjidLuarSwitch />
  </group>
);

/** MASJID PASAR (dalam): karpet, baris sajadah, mihrab lengkung, mimbar kecil. Pedagang salat berjamaah menghadap ke -z. */
export const MasjidDalam: React.FC = () => (
  <group>
    <Surface p={[0, 0, 11]} s={[16, 36]} rot={[-Math.PI / 2, 0, 0]} kind="carpet" a="#2f6f55" b="#3b8466" unit={2} />
    <Ruang x0={-8} x1={8} wall="#f1ead2" ceil="#f4eedb" zb={-6} />
    <Dinding p={[0, 4.5, -6]} s={[16, 9]} a="#f1ead2" />
    <Dinding p={[-8, 4.5, -1]} s={[10, 9]} rot={[0, Math.PI / 2, 0]} a="#e8e0c4" />
    <Dinding p={[8, 4.5, -1]} s={[10, 9]} rot={[0, -Math.PI / 2, 0]} a="#e8e0c4" />
    <Box p={[0, 2.2, -5.85]} s={[2.4, 4.4, 0.2]} color="#c9a64a" line={3} />
    <Ball p={[0, 4.4, -5.85]} r={1.2} color="#c9a64a" s={[1, 0.7, 0.2]} ink={0.04} />
    <Box p={[0, 2.0, -5.7]} s={[1.8, 3.8, 0.1]} color="#2a1f3a" line={2} />
    <Box p={[3.6, 0.9, -5.2]} s={[1.5, 1.8, 1.2]} color="#7a4a26" line={4} />
    {[0, 1, 2].map((r) => [-4, -2, 0, 2, 4].map((x) => <Box key={`${r}${x}`} p={[x, 0.03, -3.4 + r * 1.7]} s={[1.1, 0.04, 1.5]} color={r % 2 ? "#a83f4a" : "#b8505a"} line={2} />))}
    {[-6.4, 6.4].map((x) => <PilarDalam key={x} p={[x, 0, -4.6]} h={9} />)}
    {[-3.2, 3.2].map((x) => <Kandil key={x} p={[x, 9.4, -2.2]} r={1.1} drop={2.4} />)}
    <Kandil p={[0, 9.4, -4.2]} r={1.4} drop={2.8} />
    <Poster p={[-4.6, 5.4, -5.9]} s={[2.4, 3]} kind="arabesk" frame="#c9a64a" />
    <Poster p={[4.6, 5.4, -5.9]} s={[2.4, 3]} kind="arabesk" frame="#c9a64a" />
    <Plafon x0={-8} x1={8} z0={-6} z1={-5} y={9.6} color="#f4eedb" />
  </group>
);

/** LORONG PASAR (latar depan toko): lantai lorong, deret kios di seberang (kanopi warna-warni), langit. Dipakai agar kamera yang mengitari / berada di belakang tokoh tidak melihat ruang kosong. Letak: z = 4..16. */
export const Lorong: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => (
  <group position={p}>
    <Luar />
    <Surface p={[7, 0, 10]} s={[60, 14]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#bdb6a2" b="#b0a994" unit={2.4} />
    {[-12, -4, 4, 12, 20, 28].map((x, i) => (<group key={x} position={[x, 0, 17]}>
      <Box p={[0, 1.4, 0]} s={[6.4, 2.8, 2.4]} color={["#e8dcc0", "#d9e3c8", "#e6d0c0"][i % 3]} line={4} />
      <Box p={[0, 3.2, 0.9]} s={[6.8, 0.5, 3.2]} color={["#e5483f", "#3a6fd8", "#e5b43a", "#2f9e6a"][i % 4]} line={4} rot={[0.25, 0, 0]} />
      <TumpukKarung p={[0, 0, 1.6]} n={2} rows={1} />
    </group>))}
    <Surface p={[7, 6, 21]} s={[60, 14]} kind="plain" a="#cfe9ff" b="#cfe9ff" unit={30} />
  </group>
);
