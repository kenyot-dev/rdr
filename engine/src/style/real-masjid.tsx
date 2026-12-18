// real-masjid.tsx (v24.2) — MASJID TAMPAK LUAR realistis (jejak sama dengan MasjidPasar lama: badan x±4.5, z −6.5..−1.5, menara x=−5.3, tinggi dinding 4.8 → collider `masjidLuar` tetap cocok).
// Pilaster, pintu lengkung berhias emas, jendela lengkung berteralis, kanopi, kubah dengan drum + finial bulan sabit, 4 kubah kecil, menara berbalkon, tangga, lampu, tanaman pot.
import React from "react";
import * as THREE from "three";
import { std } from "./real-build";
import { CanvasPlane } from "./toon";
import { Semak, TanamanPot, Palem } from "./real-flora";
import { useWorld } from "./world";

type V3 = [number, number, number];
const Bx: React.FC<{ p: V3; s: V3; m: THREE.Material; rot?: V3 }> = ({ p, s, m, rot }) => { const wd = useWorld(); return <mesh position={p} rotation={rot} material={m} castShadow={wd.shadows} receiveShadow={false}><boxGeometry args={s} /></mesh>; };
const Cy: React.FC<{ p: V3; r: [number, number]; h: number; m: THREE.Material; seg?: number }> = ({ p, r, h, m, seg = 24 }) => { const wd = useWorld(); return <mesh position={p} material={m} castShadow={wd.shadows} receiveShadow={false}><cylinderGeometry args={[r[0], r[1], h, seg]} /></mesh>; };
const Dome: React.FC<{ p: V3; r: number; sy?: number; m: THREE.Material }> = ({ p, r, sy = 0.85, m }) => { const wd = useWorld(); return <mesh position={p} scale={[1, sy, 1]} material={m} castShadow={wd.shadows}><sphereGeometry args={[r, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>; };
/** lengkung (setengah silinder) menghadap +z, lebar w, tebal d */
const Arch: React.FC<{ p: V3; w: number; d: number; m: THREE.Material }> = ({ p, w, d, m }) => <mesh position={p} rotation={[Math.PI / 2, 0, 0]} material={m}><cylinderGeometry args={[w / 2, w / 2, d, 24, 1, false, Math.PI / 2, Math.PI]} /></mesh>;
const Bulan: React.FC<{ p: V3; r: number; m: THREE.Material }> = ({ p, r, m }) => (<group position={p}><mesh material={m} rotation={[0, 0, 0.5]}><torusGeometry args={[r, r * 0.16, 8, 24, Math.PI * 1.6]} /></mesh><mesh material={m} position={[r * 0.15, r * 0.3, 0]}><sphereGeometry args={[r * 0.2, 10, 8]} /></mesh></group>);

export const MasjidLuarReal: React.FC<{ p?: V3; teks?: string }> = ({ p = [0, 0, 0], teks = "MASJID PASAR" }) => {
  const plaster = std("#f3ecd6", { rough: 0.92 }), band = std("#e4dcc0", { rough: 0.9 }), green = std("#2f8a54", { rough: 0.38, metal: 0.25, env: 1.3 }), gold = std("#d8b254", { rough: 0.28, metal: 0.9, env: 1.7 }), wood = std("#5a361c", { rough: 0.65 }), stone = std("#bdb6a4", { rough: 0.95 });
  const glass = std("#9cd2f4", { rough: 0.1, metal: 0.1, env: 1.8, emissive: "#6aa6d6", ei: 0.25 }), iron = std("#1b2a22", { rough: 0.5, metal: 0.6 });
  return (<group position={p}>
    {/* alas + tangga */}
    <Bx p={[0, 0.2, -4]} s={[9.8, 0.4, 5.8]} m={stone} />
    {[0, 1].map((i) => <Bx key={i} p={[0, 0.1 + i * 0.1, -1.05 + i * 0.35]} s={[4.4 - i * 0.6, 0.2 + i * 0.2, 0.7 - i * 0.2]} m={stone} />)}
    {/* badan */}
    <Bx p={[0, 2.6, -4]} s={[9, 4.4, 5]} m={plaster} />
    <Bx p={[0, 0.75, -1.47]} s={[9.1, 0.7, 0.1]} m={band} />
    <Bx p={[0, 4.55, -1.47]} s={[9.2, 0.3, 0.16]} m={band} />
    {[-4.4, -1.6, 1.6, 4.4].map((x) => <Bx key={x} p={[x, 2.6, -1.45]} s={[0.5, 4.4, 0.14]} m={band} />)}
    {/* pintu lengkung */}
    <Bx p={[0, 1.6, -1.42]} s={[2.0, 3.2, 0.12]} m={wood} /><Arch p={[0, 3.2, -1.42]} w={2.0} d={0.12} m={wood} />
    <Bx p={[0, 1.6, -1.38]} s={[0.06, 3.2, 0.14]} m={gold} />
    {[-1.15, 1.15].map((x) => <Bx key={x} p={[x, 1.7, -1.4]} s={[0.22, 3.4, 0.16]} m={gold} />)}
    <Arch p={[0, 3.3, -1.4]} w={2.3} d={0.14} m={gold} />
    <Bx p={[0, 4.12, -0.95]} s={[3.4, 0.14, 1.0]} m={green} />{[-1.55, 1.55].map((x) => <Bx key={x} p={[x, 3.8, -1.0]} s={[0.12, 0.6, 0.12]} m={gold} />)}
    {/* jendela lengkung berteralis */}
    {[-3.1, 3.1].map((x) => (<group key={x}>
      <Bx p={[x, 2.1, -1.43]} s={[1.5, 2.2, 0.1]} m={glass} /><Arch p={[x, 3.2, -1.43]} w={1.5} d={0.1} m={glass} />
      {[-0.75, 0.75].map((dx) => <Bx key={dx} p={[x + dx, 2.4, -1.4]} s={[0.12, 3.0, 0.14]} m={green} />)}<Bx p={[x, 1.0, -1.4]} s={[1.9, 0.18, 0.28]} m={band} />
      <Arch p={[x, 3.2, -1.4]} w={1.8} d={0.12} m={green} />
      {[-0.4, 0, 0.4].map((dx) => <Bx key={dx} p={[x + dx, 2.1, -1.36]} s={[0.04, 2.6, 0.04]} m={iron} />)}<Bx p={[x, 2.1, -1.36]} s={[1.4, 0.04, 0.04]} m={iron} />
    </group>))}
    {/* papan nama */}
    <CanvasPlane p={[0, 4.66, -1.34]} s={[3.2, 0.34]} px={[480, 51]} frame="#d8b254" draw={(c, W, H) => { c.fillStyle = "#1d5a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `800 ${H * 0.62}px Poppins, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(teks, W / 2, H / 2 + 2); }} />
    {/* lampu dinding */}
    {[-1.5, 1.5].map((x) => <group key={x} position={[x, 2.9, -1.3]}><Bx p={[0, 0, 0]} s={[0.18, 0.4, 0.14]} m={iron} /><mesh position={[0, 0.05, 0.1]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#fff2c8" emissive="#ffd88a" emissiveIntensity={1.4} /></mesh></group>)}
    {/* atap + kubah */}
    <Bx p={[0, 4.95, -4]} s={[9.8, 0.34, 5.8]} m={green} /><Bx p={[0, 5.2, -4]} s={[9.2, 0.16, 5.2]} m={gold} />
    <Cy p={[0, 5.75, -4]} r={[2.5, 2.7]} h={1.0} m={plaster} seg={12} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.26; return <Bx key={i} p={[Math.sin(a) * 2.52, 5.8, -4 + Math.cos(a) * 2.52]} s={[0.7, 0.55, 0.12]} m={glass} rot={[0, a, 0]} />; })}
    <Cy p={[0, 6.3, -4]} r={[2.75, 2.75]} h={0.18} m={gold} seg={36} />
    <Dome p={[0, 6.39, -4]} r={2.5} sy={0.86} m={green} />
    <Cy p={[0, 8.7, -4]} r={[0.05, 0.08]} h={0.7} m={gold} seg={8} /><Bulan p={[0, 9.3, -4]} r={0.32} m={gold} />
    {[[-4.0, -1.9], [4.0, -1.9], [-4.0, -6.1], [4.0, -6.1]].map(([x, z], i) => <group key={i}><Cy p={[x, 5.35, z]} r={[0.38, 0.4]} h={0.5} m={plaster} /><Dome p={[x, 5.6, z]} r={0.44} m={green} /><Cy p={[x, 6.25, z]} r={[0.02, 0.03]} h={0.4} m={gold} seg={6} /></group>)}
    {/* menara */}
    <group position={[-5.3, 0, -4]}>
      <Bx p={[0, 0.9, 0]} s={[1.5, 1.8, 1.5]} m={plaster} /><Bx p={[0, 1.85, 0]} s={[1.7, 0.18, 1.7]} m={gold} />
      <Cy p={[0, 4.4, 0]} r={[0.5, 0.62]} h={5.2} m={plaster} seg={8} />
      {[3.2, 4.2].map((y) => <Cy key={y} p={[0, y, 0]} r={[0.64, 0.64]} h={0.1} m={gold} seg={8} />)}
      <Cy p={[0, 7.1, 0]} r={[0.95, 0.8]} h={0.3} m={green} seg={16} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return <Cy key={i} p={[Math.cos(a) * 0.88, 7.38, Math.sin(a) * 0.88]} r={[0.025, 0.025]} h={0.4} m={gold} seg={5} />; })}
      <Cy p={[0, 7.6, 0]} r={[0.92, 0.92]} h={0.06} m={gold} seg={16} />
      <Cy p={[0, 8.1, 0]} r={[0.48, 0.52]} h={0.9} m={plaster} seg={8} />
      <Cy p={[0, 8.6, 0]} r={[0.6, 0.6]} h={0.12} m={gold} seg={8} /><Dome p={[0, 8.66, 0]} r={0.55} sy={1.2} m={green} />
      <Cy p={[0, 9.7, 0]} r={[0.02, 0.03]} h={0.7} m={gold} seg={6} /><Bulan p={[0, 10.2, 0]} r={0.22} m={gold} />
    </group>
    {/* tanaman */}
    {[-2.2, 2.2].map((x, i) => <TanamanPot key={i} p={[x, 0.4, -0.8]} h={2.2} kind="broad" seed={4 + i} />)}
    <Semak p={[-6.3, 0, -1.4]} r={1.4} kind="flower" seed={7} n={60} /><Semak p={[6.2, 0, -1.4]} r={1.5} kind="small" seed={8} n={60} />
    <Palem p={[6.4, 0, -5.2]} h={15} lean={0.06} seed={3} />
  </group>);
};
