// Prop padang pasir: anjing 3D, sumur batu, sepatu kulit berisi air, kain tali, gurun, palem. Semua deterministik.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Ball, Cyl, Box } from "./toon";

type V3 = [number, number, number];
const FUR = "#c08a52", DARK = "#7a4f2e";

/** Anjing menghadap +x. lie 0..1 rebah, run fase langkah, drink 0..1 kepala turun. */
export const Anjing: React.FC<{ p: V3; t: number; s?: number; yaw?: number; lie?: number; run?: boolean; drink?: number; calm?: boolean }> = ({ p, t, s = 1, yaw = 0, lie = 0, run, drink = 0, calm }) => {
  const br = 1 + Math.sin(t * (calm ? 3 : 11)) * 0.035, hy = 1.15 - lie * 0.55 - drink * 0.45, hx = 0.72 + drink * 0.15;
  return (<group position={p} rotation={[0, yaw, 0]} scale={s}>
    <group position={[0, -lie * 0.36, 0]}>
      <Ball p={[0, 0.72, 0]} r={0.42} color={FUR} s={[1.55, br, 0.95]} />
      {[[-0.42, 0.24, 1], [-0.42, -0.24, -1], [0.4, 0.24, -1], [0.4, -0.24, 1]].map(([x, z, ph], i) => lie > 0.5
        ? <Cyl key={i} p={[x + 0.22, 0.46, z]} rt={0.1} h={0.55} color={DARK} rot={[0, 0, Math.PI / 2]} />
        : <Cyl key={i} p={[x + (run ? Math.sin(t * 10) * 0.14 * ph : 0), 0.3, z]} rt={0.1} h={0.6} color={DARK} rot={[0, 0, run ? Math.sin(t * 10) * 0.3 * ph : 0]} />)}
      <Cyl p={[-0.75, 1.0 - lie * 0.35, 0]} rt={0.05} rb={0.1} h={0.55} color={DARK} rot={[0, 0, 0.75 + (calm ? Math.sin(t * 9) * 0.3 : lie * 0.6)]} />
    </group>
    <group position={[hx, hy, 0]} rotation={[0, -0.55, -drink * 0.5]}>
      <Ball p={[0, 0, 0]} r={0.36} color={FUR} />
      <Ball p={[0.32, -0.1, 0]} r={0.18} color="#e2bb8a" s={[1.35, 0.9, 1]} />
      <Ball p={[0.58, -0.05, 0]} r={0.07} color="#201418" ink={0.02} />
      {[1, -1].map((k) => <React.Fragment key={k}>
        <Ball p={[-0.08, -0.02, 0.34 * k]} r={0.17} color={DARK} s={[0.8, 1.7, 0.5]} />
        <Ball p={[0.27, 0.1, 0.17 * k]} r={0.055} color="#201418" s={[1, lie > 0.8 && !calm ? 0.2 : 1, 1]} ink={0.015} />
      </React.Fragment>)}
      {!calm && !drink ? <Ball p={[0.42, -0.3 + Math.sin(t * 11) * 0.03, 0]} r={0.09} color="#e8697c" s={[0.8, 1.9, 1]} ink={0.02} /> : null}
    </group>
  </group>);
};

/** Sumur batu bundar dengan rangka kayu kosong (tanpa ember, tanpa tali). */
export const Sumur: React.FC<{ p: V3; rangka?: boolean }> = ({ p, rangka = true }) => (<group position={p}>
  {[0, 1, 2].map((r) => Array.from({ length: 12 }, (_, i) => { const a = (i + (r % 2) * 0.5) / 12 * Math.PI * 2; return <Box key={`${r}-${i}`} p={[Math.cos(a) * 1.0, 0.17 + r * 0.31, Math.sin(a) * 1.0]} s={[0.3, 0.29, 0.5]} rot={[0, -a, 0]} color={(i + r) % 3 ? "#b59a84" : "#9c8070"} />; }))}
  <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.86, 32]} /><meshBasicMaterial color="#171a3c" /></mesh>
  {rangka ? <>{[-1.2, 1.2].map((x) => <Cyl key={x} p={[x, 1.3, 0]} rt={0.09} h={2.6} color="#6b4228" />)}<Cyl p={[0, 2.55, 0]} rt={0.1} h={2.7} color="#7c4d2e" rot={[0, 0, Math.PI / 2]} /></> : null}
</group>);

/* Sepatu kulit (khuf): badan dibentuk dari irisan bertingkat, ujung bulat menghadap +x, tumit di -x. */
type Ring = [number, number, number, number]; // pusatX, y, setengah panjang, setengah lebar
const loft = (rings: Ring[], n = 40) => {
  const pos: number[] = [], idx: number[] = [];
  rings.forEach(([cx, y, rx, rz]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pos.push(cx + Math.cos(a) * rx, y, Math.sin(a) * rz * (1 - 0.12 * Math.max(0, -Math.cos(a)))); } });
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const SOL: Ring[] = [[0.1, 0, 0.6, 0.22], [0.11, 0.03, 0.64, 0.25], [0.11, 0.11, 0.63, 0.245]];
const KAKI: Ring[] = [[0.11, 0.1, 0.61, 0.235], [0.11, 0.2, 0.62, 0.245], [0.07, 0.3, 0.56, 0.235], [-0.04, 0.38, 0.45, 0.22], [-0.15, 0.46, 0.34, 0.205], [-0.2, 0.56, 0.28, 0.195], [-0.215, 0.72, 0.265, 0.19], [-0.23, 0.9, 0.285, 0.205], [-0.245, 1.04, 0.31, 0.22]];
/** Sepatu kulit; isi=true penuh air + tetesan. */
export const Sepatu: React.FC<{ p: V3; s?: number; isi?: boolean; t: number; rz?: number }> = ({ p, s = 1, isi, t, rz = 0 }) => {
  const sol = useMemo(() => loft(SOL), []), kaki = useMemo(() => loft(KAKI), []);
  return (<group position={p} rotation={[0, -0.3, rz]} scale={s}>
    <mesh geometry={sol}><meshStandardMaterial color="#3a2216" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={kaki} castShadow><meshStandardMaterial color="#8a5230" roughness={0.6} side={THREE.DoubleSide} /></mesh>
    <mesh position={[-0.245, 1.04, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.71, 1]}><torusGeometry args={[0.31, 0.028, 10, 48]} /><meshStandardMaterial color="#5a321c" roughness={0.7} /></mesh>
    <mesh position={[-0.245, isi ? 1.015 : 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.71, 1]}><circleGeometry args={[isi ? 0.295 : 0.27, 40]} /><meshBasicMaterial color={isi ? "#63d2f0" : "#2a170e"} /></mesh>
    {Array.from({ length: 11 }, (_, i) => { const a = -1.25 + i * 0.25; return <React.Fragment key={i}>{[1, -1].map((k) => <Ball key={k} p={[0.11 + Math.sin(a) * 0.55, 0.16, k * Math.cos(a) * 0.245]} r={0.014} color="#e8c08a" ink={0} />)}</React.Fragment>; })}
    {isi ? [0, 1, 2].map((i) => { const u = (t * 0.9 + i / 3) % 1; return <Ball key={i} p={[-0.56 - u * 0.04, 1.0 - u * 1.0, 0.08]} r={0.04 * (1 - u * 0.5)} color="#8fe2f8" ink={0.008} />; }) : null}
  </group>);
};

/** Tali dari kerudung: tabung melengkung dari a ke b. */
export const Kain: React.FC<{ a: V3; b: V3; sag?: number; r?: number; color?: string; wave?: number; t?: number }> = ({ a, b, sag = 0.3, r = 0.03, color = "#62448a", wave = 0, t = 0 }) => {
  const pts = Array.from({ length: 12 }, (_, i) => { const u = i / 11, m = Math.sin(u * Math.PI); return new THREE.Vector3(a[0] + (b[0] - a[0]) * u + Math.sin(u * 9 - t * 6) * wave * m, a[1] + (b[1] - a[1]) * u - m * sag, a[2] + (b[2] - a[2]) * u); });
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false);
  return <mesh geometry={g}><meshStandardMaterial color={color} roughness={0.8} /></mesh>;
};

/** Hamparan pasir + bukit pasir jauh + batu kecil. */
export const Gurun: React.FC<{ warna?: string }> = ({ warna = "#d9a866" }) => {
  const batu = useMemo(() => { let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: 70 }, () => ({ x: (R() - 0.5) * 34, z: 5 - R() * 30, r: 0.05 + R() * 0.17 })).filter((o) => Math.abs(o.x) > 2.4 || o.z < -4); }, []);
  return (<group>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color={warna} roughness={1} /></mesh>
    {Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 + 0.2, d = 48 + (i % 3) * 14; return <mesh key={i} position={[Math.sin(a) * d, -1.5, Math.cos(a) * d]} scale={[15 + (i % 4) * 3, 5 + (i % 5), 11]} rotation={[0, a, 0]}><sphereGeometry args={[1, 24, 12]} /><meshStandardMaterial color={i % 2 ? "#c98e58" : "#dba469"} roughness={1} /></mesh>; })}
    {batu.map((o, i) => <Ball key={i} p={[o.x, o.r * 0.4, o.z]} r={o.r} color={i % 2 ? "#a87752" : "#8f6248"} s={[1.3, 0.7, 1]} ink={0.015} />)}
  </group>);
};

export const Palem: React.FC<{ p: V3; h?: number }> = ({ p, h = 4.5 }) => (<group position={p}>
  <Cyl p={[0, h / 2, 0]} rt={0.14} rb={0.24} h={h} color="#8a5a34" />
  {Array.from({ length: 8 }, (_, i) => <group key={i} position={[0, h, 0]} rotation={[0, i * Math.PI / 4, -0.35]}><Ball p={[0.95, 0, 0]} r={0.2} color={i % 2 ? "#3f8a4a" : "#2f7040"} s={[5, 0.35, 1.5]} ink={0.02} /></group>)}
</group>);

const Unta: React.FC<{ p: V3; t: number; yaw?: number }> = ({ p, t, yaw = 0 }) => { const c = "#b9854f"; return (<group position={p} rotation={[0, yaw, 0]}>
  <Ball p={[0, 1.35, 0]} r={0.55} color={c} s={[1.5, 0.85, 0.8]} /><Ball p={[-0.1, 1.82, 0]} r={0.33} color={c} s={[1.2, 1, 0.8]} />
  {[[-0.55, 0.22], [-0.55, -0.22], [0.5, 0.22], [0.5, -0.22]].map(([x, z], i) => <Cyl key={i} p={[x, 0.5, z]} rt={0.08} h={1.0} color="#9a6c3e" />)}
  <Cyl p={[0.95, 1.75, 0]} rt={0.11} rb={0.17} h={0.95} color={c} rot={[0, 0, -0.55]} /><Ball p={[1.25, 2.18 + Math.sin(t * 1.5) * 0.04, 0]} r={0.2} color={c} s={[1.5, 0.9, 0.9]} />
  <Box p={[-0.1, 1.85, 0]} s={[0.55, 0.1, 0.95]} color="#c0453a" line={2} /></group>); };
const Tenda: React.FC<{ p: V3; warna: string }> = ({ p, warna }) => (<group position={p}>
  <mesh position={[0, 0.8, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.5, 1.6, 4]} /><meshStandardMaterial color={warna} flatShading /></mesh>
  <mesh position={[0, 0.45, 1.0]} rotation={[-0.55, 0, 0]}><planeGeometry args={[0.55, 0.9]} /><meshBasicMaterial color="#3a2418" /></mesh>
  <Cyl p={[0, 1.75, 0]} rt={0.03} h={0.35} color="#5a3a22" /></group>);
export const Gentong: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}>
  <Ball p={[0, 0.3, 0]} r={0.3} color="#b8643c" s={[1, 1.15, 1]} ink={0.02} /><Cyl p={[0, 0.68, 0]} rt={0.15} rb={0.11} h={0.16} color="#a2522f" /></group>);
const Semak: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (<group position={p} scale={s}>
  {Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.23 + Math.sin(t * 1.8 + i + p[0]) * 0.05; return <mesh key={i} position={[-Math.sin(a) * 0.22, Math.cos(a) * 0.22, (i % 3) * 0.05]} rotation={[0, 0, a]}><coneGeometry args={[0.035, 0.48, 5]} /><meshStandardMaterial color={i % 2 ? "#7d9a48" : "#99a95a"} /></mesh>; })}</group>);
export const Rumah: React.FC<{ p: V3; w: number; h: number }> = ({ p, w, h }) => (<group position={p}>
  <Box p={[0, h / 2, 0]} s={[w, h, 1.6]} color="#d8b58a" line={3} /><Box p={[0, h + 0.08, 0]} s={[w + 0.2, 0.16, 1.8]} color="#b98d62" line={2} />
  <Box p={[0, 0.55, 0.82]} s={[0.55, 1.1, 0.06]} color="#6b4228" line={2} />{[-0.32, 0.32].map((k) => <Box key={k} p={[k * w, h * 0.68, 0.82]} s={[0.32, 0.36, 0.05]} color="#40586a" line={2} />)}</group>);
/** Ornamen latar per lokasi: "kosong" (padang sepi), "sumur" (sumur terpencil), "ramai" (dekat permukiman). */
export const Hiasan: React.FC<{ t: number; latar?: "kosong" | "sumur" | "ramai" }> = ({ t, latar = "sumur" }) => (<group>
  {latar === "ramai" ? <><Rumah p={[-4.6, 0, -13]} w={2.6} h={2.2} /><Rumah p={[-6.9, 0, -11]} w={1.8} h={1.6} /><Rumah p={[2.6, 0, -15]} w={2.2} h={1.9} />
    <Tenda p={[3.8, 0, -10]} warna="#b5533c" /><Tenda p={[5.9, 0, -12.5]} warna="#e3cfa4" /><Unta p={[-4.4 + Math.sin(t * 0.12) * 0.6, 0, -8]} t={t} />
    <Gentong p={[2.35, 0, -2.6]} /><Gentong p={[2.85, 0, -2.3]} s={0.7} /><Gentong p={[-2.9, 0, -4]} /><Palem p={[4.6, 0, -6.5]} h={4.2} /></> : null}
  {latar === "sumur" ? <><Palem p={[-3.6, 0, -7]} h={3.6} /><Palem p={[-4.4, 0, -9]} h={4.6} /><Palem p={[7, 0, -15]} h={5} /></> : null}
  {latar === "kosong" ? <><Unta p={[2.5 - t * 0.02, 0, -22]} t={t} yaw={Math.PI} /><Unta p={[4.8 - t * 0.02, 0, -23]} t={t + 2} yaw={Math.PI} /><Palem p={[-8, 0, -18]} h={5} /></> : null}
  {[[-2.1, -1.2], [2.0, -0.6], [-2.7, -3], [3.1, -4.5], [-1.9, -6], [1.7, -7]].map(([x, z], i) => <Semak key={i} p={[x, 0, z]} t={t} s={0.6 + (i % 3) * 0.2} />)}
  {[[-1.35, 2.7, 0.9], [1.5, 2.3, 0.75], [0.7, 4.0, 0.5], [-0.6, 3.6, 0.4], [-2.2, 1.4, 0.8], [2.3, 3.3, 0.7]].map(([x, z, k], i) => <React.Fragment key={i}><Semak p={[x, 0, z]} t={t} s={k} /><Ball p={[x + 0.28, 0.05, z + 0.15]} r={0.1 * k} color="#a87752" s={[1.4, 0.7, 1]} ink={0.012} /></React.Fragment>)}
  {[0, 1].map((i) => { const x = [-1.9, 1.9][i] + Math.sin(t * 0.8 + i * 2) * 0.5, y = 2.3 + i * 0.5 + Math.sin(t * 2 + i) * 0.2, f = Math.sin(t * 14 + i) * 0.9; return <group key={i} position={[x, y, -2.5]}>{[1, -1].map((k) => <mesh key={k} rotation={[0, k * f, 0]} position={[k * 0.06, 0, 0]}><circleGeometry args={[0.075, 10]} /><meshBasicMaterial color={["#ffffff", "#ffd23f"][i]} side={THREE.DoubleSide} /></mesh>)}</group>; })}
  {Array.from({ length: 24 }, (_, i) => <Ball key={i} p={[((i * 1.37 + t * 0.7) % 10) - 5, 0.1 + ((i * 0.31) % 0.8), 2 - ((i * 0.83) % 7)]} r={0.014} color="#f6dcae" ink={0} />)}
</group>);
