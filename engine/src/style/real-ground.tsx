// real-ground.tsx (v24) — TANAH, JALAN, TROTOAR, SELOKAN, ZEBRA CROSS, GENANGAN, SAMPAH DAUN. Semua bertekstur prosedural PBR (bump + variasi warna skala besar), bukan kotak polos.
//  <Tanah kind="grass|dirt|concrete|asphalt|gravel|paving|marble" p s unit a b />    bidang tanah besar (default 700x700, ujungnya hilang dalam kabut).
//  <Jalan p len w sw rotY sides marks wear puddles ... />     jalan aspal + marka + jejak ban + trotoar + selokan (sumbu panjang = X lokal; rotY memutar).
//  <Aspal/> <Trotoar/> <Selokan/> <Zebra/> <Genangan/> <DaunJatuh/>    bagian-bagian terpisah.
// Konvensi tinggi: tanah y=-0.02, aspal y=0, bekas ban 0.006, marka 0.012, genangan 0.016; trotoar atas = SW_H (0.28). Lantai set lama (Surface) tetap di y=0.
import React, { useMemo } from "react";
import * as THREE from "three";
import { realTex, roadMarkTex, leafTex, TexKind, withMacro } from "./real-tex";
import { rng, useWorld } from "./world";

type V3 = [number, number, number];
export const SW_H = 0.28;
export function surfMat(kind: TexKind, a: string, b: string, rep: [number, number], o: { seed?: number; bump?: number; rough?: number; metal?: number; macro?: { scale?: number; amp?: number; grime?: number; tint?: string }; env?: number } = {}) {
  const T = realTex(kind, a, b, o.seed ?? 1), map = T.map.clone(), bump = T.bump.clone(); map.repeat.set(rep[0], rep[1]); bump.repeat.set(rep[0], rep[1]); map.needsUpdate = true; bump.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: o.bump ?? 1.5, roughness: o.rough ?? 0.92, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 1 });
  return withMacro(m, o.macro ?? { scale: 0.05, amp: 0.2 });
}
const smCache = new Map<string, THREE.MeshStandardMaterial>();
/** surfMat dengan cache (aman dipanggil tiap render, mis. dari <Surface>). */
export function surfMatC(kind: TexKind, a: string, b: string, rep: [number, number], o: { seed?: number; bump?: number; rough?: number; metal?: number; macro?: { scale?: number; amp?: number; grime?: number; tint?: string }; env?: number } = {}) {
  const k = `${kind}|${a}|${b}|${rep[0].toFixed(3)},${rep[1].toFixed(3)}|${JSON.stringify(o)}`; let m = smCache.get(k); if (!m) { m = surfMat(kind, a, b, rep, o); smCache.set(k, m); } return m;
}
const PRESET: Record<string, { a: string; b: string; unit: number; rough: number; bump: number; macro: { scale: number; amp: number } }> = {
  grass: { a: "#3d6a26", b: "#86a043", unit: 5, rough: 0.97, bump: 2.6, macro: { scale: 0.03, amp: 0.38 } },
  dirt: { a: "#7a5a3a", b: "#a07c52", unit: 5, rough: 1, bump: 2.0, macro: { scale: 0.05, amp: 0.28 } },
  gravel: { a: "#8a8478", b: "#b0a898", unit: 4, rough: 0.95, bump: 2.6, macro: { scale: 0.06, amp: 0.2 } },
  concrete: { a: "#b4b0a6", b: "#cfcbc0", unit: 4, rough: 0.88, bump: 1.0, macro: { scale: 0.06, amp: 0.2 } },
  asphalt: { a: "#4a4c52", b: "#6c6e74", unit: 8, rough: 0.9, bump: 1.4, macro: { scale: 0.04, amp: 0.22 } },
  paving: { a: "#9a9a96", b: "#b8856a", unit: 4, rough: 0.9, bump: 1.4, macro: { scale: 0.05, amp: 0.16 } },
  marble: { a: "#e4e0d6", b: "#8c8a86", unit: 6, rough: 0.35, bump: 0.3, macro: { scale: 0.04, amp: 0.1 } },
};
const kindTex = (k: string): TexKind => (k === "grass" ? "grass" : k === "dirt" ? "dirt" : k === "gravel" ? "gravel" : k === "asphalt" ? "asphalt" : k === "paving" ? "paving" : k === "marble" ? "marble" : "concrete");

/** Hamparan tanah. y default -0.02 (di bawah lantai set). unit = satuan dunia per ubin tekstur. */
export const Tanah: React.FC<{ kind?: "grass" | "dirt" | "concrete" | "asphalt" | "gravel" | "paving" | "marble"; p?: V3; s?: [number, number]; unit?: number; a?: string; b?: string; seed?: number; rot?: number }> = ({ kind = "concrete", p = [0, -0.02, 0], s = [700, 700], unit, a, b, seed = 1, rot = 0 }) => {
  const P = PRESET[kind], wd = useWorld(), u = unit ?? P.unit;
  const mat = useMemo(() => surfMat(kindTex(kind), a ?? P.a, b ?? P.b, [s[0] / u, s[1] / u], { seed, rough: P.rough, bump: P.bump, macro: P.macro }), [kind, a, b, s[0], s[1], u, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={p} rotation={[-Math.PI / 2, 0, rot]} material={mat} receiveShadow={wd.shadows}><planeGeometry args={s} /></mesh>;
};

const bandTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = 8; c.height = 64; const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(0,0,0,0.30)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const softTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();
const flat: [number, number, number] = [-Math.PI / 2, 0, 0], along: [number, number, number] = [-Math.PI / 2, 0, Math.PI / 2];
const decalProps = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } as const;

/** Aspal (panjang len sepanjang X lokal, lebar w sepanjang Z). */
export const Aspal: React.FC<{ p?: V3; len: number; w: number; rotY?: number; seed?: number; wear?: boolean; marks?: "tengah" | "ganda" | "tanpa"; edge?: boolean; patches?: number }> = ({ p = [0, 0, 0], len, w, rotY = 0, seed = 2, wear = true, marks = "tengah", edge = true, patches = 3 }) => {
  const wd = useWorld(), mat = useMemo(() => surfMat("asphalt", "#4a4c52", "#6c6e74", [len / 8, w / 8], { seed, rough: 0.88, bump: 1.6, macro: { scale: 0.045, amp: 0.24 } }), [len, w, seed]);
  const R = useMemo(() => rng(seed * 31 + 7), [seed]);
  const pat = useMemo(() => Array.from({ length: patches }, () => ({ x: (R() - 0.5) * len * 0.9, z: (R() - 0.5) * w * 0.7, sx: 1.6 + R() * 3.4, sz: 1.2 + R() * 2.2, r: R() * 0.3 })), [patches, len, w]); // eslint-disable-line react-hooks/exhaustive-deps
  const cm = useMemo(() => { const t = roadMarkTex("center").clone(); t.repeat.set(1, len / 8); t.needsUpdate = true; return t; }, [len]);
  const em = useMemo(() => { const t = roadMarkTex("edge").clone(); t.repeat.set(1, len / 8); t.needsUpdate = true; return t; }, [len]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh rotation={flat} material={mat} receiveShadow={wd.shadows}><planeGeometry args={[len, w]} /></mesh>
    {wear ? [-1, 1].map((s) => <mesh key={s} position={[0, 0.006, s * w * 0.2]} rotation={flat} renderOrder={1}><planeGeometry args={[len, w * 0.2]} /><meshBasicMaterial map={bandTex()} color="#000" {...decalProps} opacity={0.9} /></mesh>) : null}
    {pat.map((q, i) => <mesh key={i} position={[q.x, 0.007, q.z]} rotation={[-Math.PI / 2, 0, q.r]} renderOrder={1}><planeGeometry args={[q.sx, q.sz]} /><meshBasicMaterial color="#26272b" map={softTex()} {...decalProps} opacity={0.55} /></mesh>)}
    {marks === "tengah" ? <mesh position={[0, 0.012, 0]} rotation={along} renderOrder={2}><planeGeometry args={[0.4, len]} /><meshBasicMaterial map={cm} {...decalProps} /></mesh> : null}
    {marks === "ganda" ? [-0.28, 0.28].map((z) => <mesh key={z} position={[0, 0.012, z]} rotation={along} renderOrder={2}><planeGeometry args={[0.16, len]} /><meshBasicMaterial map={em} {...decalProps} /></mesh>) : null}
    {edge ? [-1, 1].map((s) => <mesh key={s} position={[0, 0.012, s * (w / 2 - 0.55)]} rotation={along} renderOrder={2}><planeGeometry args={[0.22, len]} /><meshBasicMaterial map={em} {...decalProps} opacity={0.9} /></mesh>) : null}
  </group>);
};

/** Trotoar + kerb (tepi jalan). side = +1 (z+) / -1 (z-) terhadap sumbu jalan. Atas = SW_H. */
export const Trotoar: React.FC<{ p?: V3; len: number; sw?: number; rotY?: number; kind?: "paving" | "concrete"; a?: string; b?: string; seed?: number }> = ({ p = [0, 0, 0], len, sw = 5, rotY = 0, kind = "paving", a = "#9c9a94", b = "#b78a6c", seed = 3 }) => {
  const wd = useWorld(), top = useMemo(() => surfMat(kind === "paving" ? "paving" : "concrete", a, b, [len / 4, sw / 4], { seed, rough: 0.88, bump: 1.6, macro: { scale: 0.06, amp: 0.2 } }), [len, sw, kind, a, b, seed]);
  const side = useMemo(() => surfMat("concrete", "#a5a29a", "#bdb9ae", [len / 4, 0.3 / 4], { seed: seed + 1, rough: 0.9, bump: 0.8, macro: { scale: 0.08, amp: 0.2, grime: 0.7 } }), [len, seed]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, SW_H, 0]} rotation={flat} material={top} receiveShadow={wd.shadows}><planeGeometry args={[len, sw]} /></mesh>
    <mesh position={[0, SW_H / 2, -sw / 2 + 0.02]} material={side} castShadow={wd.shadows} receiveShadow={wd.shadows}><boxGeometry args={[len, SW_H, 0.04]} /></mesh>
    <mesh position={[0, SW_H / 2, sw / 2 - 0.02]} material={side}><boxGeometry args={[len, SW_H, 0.04]} /></mesh>
    <mesh position={[0, SW_H - 0.02, -sw / 2 + 0.16]} material={side} receiveShadow={wd.shadows}><boxGeometry args={[len, 0.05, 0.32]} /></mesh>
  </group>);
};

/** Selokan tertutup pelat beton (khas komplek/kampung) dengan beberapa lubang masuk air. */
export const Selokan: React.FC<{ p?: V3; len: number; w?: number; rotY?: number; seed?: number }> = ({ p = [0, 0, 0], len, w = 1.0, rotY = 0, seed = 4 }) => {
  const wd = useWorld(), mat = useMemo(() => surfMat("concrete", "#8f8c84", "#a8a59b", [len / 2.5, w / 2.5], { seed, rough: 0.92, bump: 1.4, macro: { scale: 0.1, amp: 0.22, grime: 0.4 } }), [len, w, seed]);
  const n = Math.max(1, Math.floor(len / 9));
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.03, 0]} rotation={flat} material={mat} receiveShadow={wd.shadows}><planeGeometry args={[len, w]} /></mesh>
    {Array.from({ length: n }, (_, i) => { const x = -len / 2 + (i + 0.5) * (len / n); return <mesh key={i} position={[x, 0.045, 0]} rotation={flat}><planeGeometry args={[0.9, w * 0.55]} /><meshStandardMaterial color="#17181a" roughness={0.7} metalness={0.4} /></mesh>; })}
  </group>);
};

/** Zebra cross (lebar w melintasi jalan, panjang `len` sepanjang X lokal). */
export const Zebra: React.FC<{ p?: V3; w: number; len?: number; rotY?: number }> = ({ p = [0, 0, 0], w, len = 5, rotY = 0 }) => {
  const t = useMemo(() => { const x = roadMarkTex("zebra").clone(); x.repeat.set(len / 4.5, 1); x.needsUpdate = true; return x; }, [len]);
  return (<group position={p} rotation={[0, rotY, 0]}><mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}><planeGeometry args={[len, w - 1.4]} /><meshBasicMaterial map={t} {...decalProps} opacity={0.92} /></mesh></group>);
};

/** Genangan air: memantulkan langit (butuh <SkyEnv> / <Langit>). */
export const Genangan: React.FC<{ p: V3; r?: number; sx?: number; rot?: number; tint?: string }> = ({ p, r = 1.6, sx = 1.6, rot = 0, tint = "#1b2028" }) => (
  <mesh position={[p[0], p[1] + 0.016, p[2]]} rotation={[-Math.PI / 2, 0, rot]} scale={[sx, 1, 1]} renderOrder={4}><circleGeometry args={[r, 28]} /><meshStandardMaterial color={tint} roughness={0.04} metalness={0.15} transparent opacity={0.9} envMapIntensity={1.7} alphaMap={softTex()} depthWrite={false} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} /></mesh>
);

/** Daun/serasah jatuh bertebaran di area (instanced, datar di tanah). */
export const DaunJatuh: React.FC<{ p?: V3; area: [number, number]; n?: number; seed?: number; color?: string }> = ({ p = [0, 0, 0], area, n = 70, seed = 5, color = "#8a6a2e" }) => {
  const wd = useWorld();
  const mesh = useMemo(() => {
    const R = rng(seed * 101 + 9), g = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshStandardMaterial({ map: leafTex("broad", color, seed), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.95 });
    const im = new THREE.InstancedMesh(g, m, n), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const s = 0.22 + R() * 0.4; o.position.set((R() - 0.5) * area[0], 0.03 + R() * 0.02, (R() - 0.5) * area[1]); o.rotation.set(-Math.PI / 2 + (R() - 0.5) * 0.3, 0, R() * 6.28); o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); c.setHSL(0.08 + R() * 0.07, 0.4, 0.28 + R() * 0.2); im.setColorAt(i, c); }
    im.frustumCulled = false; return im;
  }, [n, area[0], area[1], seed, color]); // eslint-disable-line react-hooks/exhaustive-deps
  mesh.receiveShadow = wd.shadows;
  return <group position={p}><primitive object={mesh} /></group>;
};

/** Jalan lengkap: aspal + marka + jejak ban + trotoar di sisi `sides` + selokan + genangan. p = tengah jalan (garis tengah) di y=0. Panjang sepanjang X lokal (rotY memutar). */
export const Jalan: React.FC<{ p?: V3; len?: number; w?: number; sw?: number; rotY?: number; sides?: ("+z" | "-z")[]; marks?: "tengah" | "ganda" | "tanpa"; wear?: boolean; selokan?: boolean; puddles?: number; zebra?: number | null; walk?: "paving" | "concrete"; seed?: number }> = ({ p = [0, 0, 0], len = 80, w = 12, sw = 5, rotY = 0, sides = ["+z", "-z"], marks = "tengah", wear = true, selokan = true, puddles = 0, zebra = null, walk = "paving", seed = 2 }) => {
  const R = useMemo(() => rng(seed * 13 + 1), [seed]);
  const pud = useMemo(() => Array.from({ length: puddles }, () => ({ x: (R() - 0.5) * len * 0.7, z: (R() - 0.5) * w * 0.6, r: 0.8 + R() * 1.4, sx: 1.4 + R() * 1.2, rot: R() * 3 })), [puddles, len, w]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Aspal len={len} w={w} seed={seed} marks={marks} wear={wear} />
    {sides.map((s) => { const k = s === "+z" ? 1 : -1; return (<React.Fragment key={s}>
      <group scale={[1, 1, k]}>
        <Trotoar p={[0, 0, w / 2 + (selokan ? 1.0 : 0) + sw / 2]} len={len} sw={sw} kind={walk} seed={seed + 2} />
        {selokan ? <Selokan p={[0, 0, w / 2 + 0.5]} len={len} w={1.0} seed={seed + 3} /> : null}
      </group></React.Fragment>); })}
    {pud.map((q, i) => <Genangan key={i} p={[q.x, 0, q.z]} r={q.r} sx={q.sx} rot={q.rot} />)}
    {zebra !== null ? <Zebra p={[zebra, 0, 0]} w={w} len={5} rotY={Math.PI / 2} /> : null}
  </group>);
};
