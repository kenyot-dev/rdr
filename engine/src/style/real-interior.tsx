// real-interior.tsx (v24) — DETAIL INTERIOR agar ruang tidak polos: plafon + lampu TL menyala, kipas berputar, kabel & saklar, papan/poster, tirai & jendela cahaya siang, lampu gantung, kandil masjid.
// Dipakai otomatis oleh TokoRahmat/KiosHusein/RumahRahmat/MasjidDalam (toko.tsx) pada gaya realistis; boleh dipakai manual di ruang baru.
import React, { useMemo } from "react";
import * as THREE from "three";
import { std, Jendela } from "./real-build";
import { CanvasPlane } from "./toon";
import { Glow } from "./props";
import { realTex } from "./real-tex";
import { useWorld } from "./world";
import { sceneFlags } from "./real-sky";

type V3 = [number, number, number];
const B: React.FC<{ p: V3; s: V3; m: THREE.Material; rot?: V3; cast?: boolean }> = ({ p, s, m, rot, cast = false }) => { const wd = useWorld(); return <mesh position={p} rotation={rot} material={m} castShadow={cast && wd.shadows} receiveShadow={false}><boxGeometry args={s} /></mesh>; };

/** plafon + dak: permukaan bawah berplester, tepi depan (lisplang), bagian atas beton. x0..x1, z0..z1 = bentang; y = tinggi plafon. */
export const Plafon: React.FC<{ x0: number; x1: number; z0: number; z1: number; y?: number; color?: string; fascia?: string }> = ({ x0, x1, z0, z1, y = 9.2, color = "#efe9db", fascia = "#d8cdb2" }) => {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  return (<group>
    <B p={[cx, y, cz]} s={[w, 0.18, d]} m={std(color, { rough: 0.95 })} cast />
    <B p={[cx, y + 0.28, cz]} s={[w + 0.4, 0.38, d + 0.4]} m={std("#b5b0a4", { rough: 0.95 })} />
    <B p={[cx, y - 0.25, z1 + 0.05]} s={[w + 0.4, 0.7, 0.28]} m={std(fascia, { rough: 0.85 })} />
  </group>);
};
/** lampu TL (neon) dua tabung di rumah lampu; on = 0..1 */
export const LampuTL: React.FC<{ p: V3; len?: number; on?: number; warm?: boolean }> = ({ p, len = 3.4, on = 1, warm = false }) => (<group position={p}>
  <B p={[0, 0, 0]} s={[len + 0.2, 0.12, 0.62]} m={std("#e8e8e4", { rough: 0.6 })} />
  {[-0.14, 0.14].map((z) => <B key={z} p={[0, -0.1, z]} s={[len, 0.1, 0.1]} m={std(warm ? "#fff0c8" : "#f6fbff", { rough: 0.2, emissive: warm ? "#ffe2a0" : "#e8f4ff", ei: 2.4 * on })} />)}
  {on > 0 ? <Glow p={[0, -0.7, 0]} r={len * 0.7} color={warm ? "rgba(255,226,160,1)" : "rgba(230,242,255,1)"} o={0.32 * on} /> : null}
</group>);
/** kipas angin langit-langit; t = detik (berputar) */
export const KipasAngin: React.FC<{ p: V3; t?: number; r?: number }> = ({ p, t = 0, r = 2.1 }) => (<group position={p}>
  <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.06, 0.06, 1.0, 8]} /><meshStandardMaterial color="#c8c8c4" metalness={0.5} roughness={0.4} /></mesh>
  <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.32, 0.4, 0.28, 16]} /><meshStandardMaterial color="#d9d6cc" metalness={0.4} roughness={0.4} /></mesh>
  <group rotation={[0, t * 9, 0]}>{[0, 1, 2].map((i) => <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}><mesh position={[r / 2 + 0.3, -0.12, 0]} rotation={[0.08, 0, 0]}><boxGeometry args={[r, 0.04, 0.55]} /><meshStandardMaterial color="#8a6a4a" roughness={0.7} /></mesh></group>)}</group>
</group>);
/** kabel/conduit rapi menempel dinding + saklar + stopkontak. dir "v" vertikal dari (x,y0) ke y1 pada dinding z. */
export const KabelDinding: React.FC<{ x: number; y0: number; y1: number; z: number }> = ({ x, y0, y1, z }) => (<group>
  <B p={[x, (y0 + y1) / 2, z + 0.04]} s={[0.16, y1 - y0, 0.07]} m={std("#e9e7e0", { rough: 0.6 })} />
  <B p={[x, y0 + 0.2, z + 0.06]} s={[0.55, 0.7, 0.06]} m={std("#f4f2ea", { rough: 0.5 })} />
  <B p={[x, y0 + 0.3, z + 0.1]} s={[0.22, 0.3, 0.04]} m={std("#d9d6cc", { rough: 0.4 })} />
</group>);
/** papan/poster bergambar sederhana (kartun datar, bukan teks panjang). kind: harga | kalender | foto | arabesk */
export const Poster: React.FC<{ p: V3; s: [number, number]; kind?: "harga" | "foto" | "arabesk"; rot?: V3; seed?: number; frame?: string }> = ({ p, s, kind = "foto", rot, seed = 1, frame = "#6a4a2a" }) => (
  <CanvasPlane p={p} s={s} rot={rot} px={[Math.round(s[0] * 120), Math.round(s[1] * 120)]} frame={frame} draw={(c, W, H) => {
    if (kind === "harga") { c.fillStyle = "#f6f1de"; c.fillRect(0, 0, W, H); c.fillStyle = "#2f8a54"; c.fillRect(0, 0, W, H * 0.2); c.fillStyle = "#fff"; c.font = `800 ${Math.min(H * 0.11, W * 0.085)}px Poppins, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HARGA BERAS", W / 2, H * 0.11); c.strokeStyle = "#b9b09a"; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const y = H * (0.34 + i * 0.13); c.beginPath(); c.moveTo(W * 0.08, y); c.lineTo(W * 0.92, y); c.stroke(); c.fillStyle = "#3a352a"; c.fillRect(W * 0.1, y - H * 0.06, W * (0.28 + (i % 3) * 0.06), H * 0.035); c.fillRect(W * 0.68, y - H * 0.06, W * 0.2, H * 0.035); } }
    else if (kind === "arabesk") { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1d5a3a"); g.addColorStop(1, "#0f3a26"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#e6c36a"; c.lineWidth = 3; for (let r = 0.12; r < 0.5; r += 0.09) { c.beginPath(); c.ellipse(W / 2, H / 2, W * r, H * r * 0.9, 0, 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.cos(a) * W * 0.42, H / 2 + Math.sin(a) * H * 0.38); c.stroke(); } }
    else { const pal = [["#8ed0ff", "#ffd36a", "#3a9e6a"], ["#ffb38a", "#7a54d6", "#2b3350"], ["#bfe9ff", "#e5483f", "#1d2f66"]][seed % 3]; c.fillStyle = pal[0]; c.fillRect(0, 0, W, H); c.fillStyle = pal[1]; c.beginPath(); c.arc(W * 0.7, H * 0.3, H * 0.16, 0, 7); c.fill(); c.fillStyle = pal[2]; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.35, H * 0.4); c.lineTo(W * 0.62, H * 0.75); c.lineTo(W * 0.82, H * 0.55); c.lineTo(W, H); c.fill(); }
  }} />
);
/** jendela dengan cahaya siang di baliknya (kaca bercahaya) + tirai. Untuk dinding belakang ruang (menghadap +z). */
export const JendelaTerang: React.FC<{ p: V3; w?: number; h?: number; curtain?: string; frame?: string }> = ({ p, w = 4.6, h = 3.6, curtain = "#d9c9a8", frame = "#f2efe8" }) => (<group position={p}>
  <B p={[0, 0, 0.0]} s={[w, h, 0.12]} m={std("#e8f4ff", { rough: 0.3, emissive: "#e4f2ff", ei: 1.3 })} />
  {[-1, 1].map((s) => <B key={s} p={[s * (w / 2 - 0.08), 0, 0.1]} s={[0.18, h, 0.2]} m={std(frame, { rough: 0.5 })} />)}{[-1, 1].map((s) => <B key={s} p={[0, s * (h / 2 - 0.08), 0.1]} s={[w, 0.18, 0.2]} m={std(frame, { rough: 0.5 })} />)}
  <B p={[0, 0, 0.12]} s={[0.12, h - 0.2, 0.1]} m={std(frame, { rough: 0.5 })} /><B p={[0, h * 0.1, 0.12]} s={[w - 0.2, 0.1, 0.1]} m={std(frame, { rough: 0.5 })} />
  {[-1, 1].map((s) => <B key={s} p={[s * (w / 2 + 0.2), 0.1, 0.35]} s={[1.3, h + 0.6, 0.16]} m={std(curtain, { rough: 1 })} />)}
  <B p={[0, h / 2 + 0.45, 0.35]} s={[w + 2.2, 0.09, 0.09]} m={std("#5a4a38", { rough: 0.6 })} />
  <B p={[0, -h / 2 - 0.12, 0.25]} s={[w + 0.5, 0.18, 0.5]} m={std("#cfc9bb", { rough: 0.8 })} />
</group>);
/** lampu gantung bohlam bernaungan (ruang tamu) */
export const LampuGantung: React.FC<{ p: V3; drop?: number; on?: number; color?: string }> = ({ p, drop = 2.2, on = 1, color = "#e7d8b0" }) => (<group position={p}>
  <mesh position={[0, -drop / 2, 0]}><cylinderGeometry args={[0.025, 0.025, drop, 6]} /><meshStandardMaterial color="#222" /></mesh>
  <mesh position={[0, -drop - 0.25, 0]}><coneGeometry args={[0.7, 0.55, 20, 1, true]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.8} /></mesh>
  <mesh position={[0, -drop - 0.3, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color="#fff6d0" emissive="#ffe6a0" emissiveIntensity={2.6 * on} /></mesh>
  {on > 0 ? <Glow p={[0, -drop - 0.4, 0]} r={3.4} color="rgba(255,226,150,1)" o={0.42 * on} /> : null}
</group>);
/** kandil/lampu hias masjid (gantung): cincin emas bertingkat + bohlam */
export const Kandil: React.FC<{ p: V3; r?: number; drop?: number; on?: number }> = ({ p, r = 1.3, drop = 2.2, on = 1 }) => {
  const gold = useMemo(() => std("#d9b45a", { metal: 0.9, rough: 0.28, env: 1.6 }), []);
  return (<group position={p}>
    <mesh position={[0, -drop / 2, 0]}><cylinderGeometry args={[0.03, 0.03, drop, 6]} /><primitive object={gold} attach="material" /></mesh>
    {[0, 1, 2].map((k) => <mesh key={k} position={[0, -drop - k * 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r * (1 - k * 0.28), 0.07, 8, 28]} /><primitive object={gold} attach="material" /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283; return <mesh key={i} position={[Math.cos(a) * r, -drop - 0.15, Math.sin(a) * r]}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color="#fff4d0" emissive="#ffe0a0" emissiveIntensity={2.4 * on} /></mesh>; })}
    {on > 0 ? <Glow p={[0, -drop - 0.5, 0]} r={r * 2.6} color="rgba(255,224,150,1)" o={0.4 * on} /> : null}
  </group>);
};
/** pilar bulat berpelipit (masjid/ruang besar) */
export const PilarDalam: React.FC<{ p: V3; h?: number; r?: number; color?: string }> = ({ p, h = 9, r = 0.55, color = "#f0e8d0" }) => { const m = std(color, { rough: 0.6 }), g = std("#d9b45a", { metal: 0.8, rough: 0.35 }); return (<group position={p}>
  <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[r * 1.5, r * 1.6, 0.8, 18]} /><primitive object={m} attach="material" /></mesh>
  <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 1.08, h - 1.4, 18]} /><primitive object={m} attach="material" /></mesh>
  <mesh position={[0, h - 0.5, 0]}><cylinderGeometry args={[r * 1.6, r, 1.0, 18]} /><primitive object={g} attach="material" /></mesh>
</group>); };
/** keset / alas lantai ber-tekstur anyaman */
export const Keset: React.FC<{ p: V3; s: [number, number]; a?: string; b?: string }> = ({ p, s, a = "#5a3a2a", b = "#8a6a4a" }) => { const T = useMemo(() => { const t = realTex("carpetReal", a, b, 3); const m = t.map.clone(); m.repeat.set(s[0] / 1.2, s[1] / 1.2); m.needsUpdate = true; return m; }, [a, b, s[0], s[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={[p[0], p[1] + 0.02, p[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={s} /><meshStandardMaterial map={T} roughness={1} /></mesh>; };
void Jendela;

/** RUANGAN TERTUTUP: plafon sampai ke depan kamera + pita dinding atas + dinding samping lanjutan + penanda `indoor` (DuniaReal lalu MENIADAKAN langit/awan/tanah luar).
 *  Wajib ada di setiap adegan DALAM ruangan. x0..x1 = lebar ruang, zb = dinding belakang, zf = ujung plafon (lewat posisi kamera), h = tinggi plafon, hDinding = tinggi dinding yang sudah ada. */
export const Ruang: React.FC<{ x0: number; x1: number; zb?: number; zf?: number; zw?: number; h?: number; hDinding?: number; wall?: string; ceil?: string }> = ({ x0, x1, zb = -6, zf = 44, zw = 16, h = 11, hDinding = 9, wall = "#e8dcc0", ceil = "#efe8d6" }) => {
  sceneFlags.indoor = true;
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const mc = useMemo(() => std(ceil, { rough: 1, emissive: ceil, ei: 0.32 }), [ceil]);
  const mw = useMemo(() => std(wall, { rough: 0.95 }), [wall]);
  return (<group>
    <B p={[cx, h + 0.15, (zb + zf) / 2]} s={[w + 0.8, 0.3, zf - zb + 1]} m={mc} />
    <B p={[cx, (hDinding + h) / 2, zb - 0.1]} s={[w + 0.8, h - hDinding + 0.3, 0.2]} m={mw} />
    {[x0 - 0.15, x1 + 0.15].map((x, i) => <B key={i} p={[x, h / 2, (zb + zw) / 2]} s={[0.2, h, zw - zb]} m={mw} />)}
  </group>);
};
