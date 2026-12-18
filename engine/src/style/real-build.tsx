// real-build.tsx (v24) — RUMAH KOMPLEK, RUKO, WARUNG, PAGAR & GERBANG, TIANG LISTRIK + KABEL, LAMPU JALAN, MOBIL, MOTOR. Dinding berlubang jendela/pintu sungguhan (extrude), atap genteng 3D bertekstur,
// kusen + kaca memantulkan langit, teralis, teras berpilar, talang, AC luar, tandon. Variasi warna otomatis dari seed. Konvensi: muka bangunan menghadap +z; p = titik tengah muka di tanah; rotY memutar.
//  <Rumah p w d floors seed wall roof porch hip />   <Ruko p w floors seed text buka />   <Warung p w seed />   <Tenda p r color />
//  <Pagar p len gate rotY seed />   <TiangListrik p h />   <Kabel a b sag />   <LampuJalan p h on flip />   <Mobil p rotY color kind />   <Motor p rotY color />
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { realTex, TexKind, withMacro } from "./real-tex";
import { surfMat } from "./real-ground";
import { Glow } from "./props";
import { Txt } from "./minimarket";
import { rng, useWorld } from "./world";

type V3 = [number, number, number];
const MC = new Map<string, THREE.Material>();
export const std = (color: string, o: { rough?: number; metal?: number; env?: number; emissive?: string; ei?: number; side?: boolean } = {}) => {
  const k = JSON.stringify([color, o]); let m = MC.get(k) as THREE.MeshStandardMaterial | undefined;
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 1, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 0, side: o.side ? THREE.DoubleSide : THREE.FrontSide }); MC.set(k, m); } return m;
};
const paint = (color: string) => { const k = "paint" + color; let m = MC.get(k); if (!m) { m = new THREE.MeshPhysicalMaterial({ color, metalness: 0.5, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.3 }); MC.set(k, m); } return m; };
const glass = () => std("#7f9fb4", { rough: 0.05, metal: 0.35, env: 1.9 });
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };

const Bx: React.FC<{ p: V3; s: V3; m: THREE.Material; rot?: V3 }> = ({ p, s, m, rot }) => { const wd = useWorld(); return <mesh position={p} rotation={rot} material={m} castShadow={wd.shadows} receiveShadow={false}><boxGeometry args={s} /></mesh>; };
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; m: THREE.Material; rot?: V3; seg?: number }> = ({ p, r, r2, h, m, rot, seg = 16 }) => { const wd = useWorld(); return <mesh position={p} rotation={rot} material={m} castShadow={wd.shadows} receiveShadow={false}><cylinderGeometry args={[r, r2 ?? r, h, seg]} /></mesh>; };
const Rb: React.FC<{ p: V3; s: V3; m: THREE.Material; rad?: number; rot?: V3 }> = ({ p, s, m, rad = 0.15, rot }) => { const wd = useWorld(), g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(rad, Math.min(...s) * 0.45)), [s[0], s[1], s[2], rad]); /* eslint-disable-line react-hooks/exhaustive-deps */ return <mesh position={p} rotation={rot} geometry={g} material={m} castShadow={wd.shadows} receiveShadow={false} />; };

export const WALLS = ["#ecdcbc", "#d9dcd8", "#d4e0c8", "#efcfae", "#f2efe6", "#c9d8e4", "#e8d2c4", "#e6e0b8"];
export const ROOFS: [string, string][] = [["#a14a2c", "#c06a3e"], ["#4a3428", "#6a4a3a"], ["#3c3d42", "#5a5c64"], ["#7a3c2c", "#9a5a40"], ["#4c6a4c", "#6a8a5c"], ["#8a3a2a", "#b0583a"]];

/** dinding berlubang (extrude): lubang = jendela/pintu sungguhan -> terlihat ketebalan. Muka depan di z=0, tebal ke -z. */
type Hole = { x: number; y: number; w: number; h: number };
const Facade: React.FC<{ w: number; h: number; holes: Hole[]; mat: THREE.Material; th?: number; p?: V3 }> = ({ w, h, holes, mat, th = 0.5, p = [0, 0, 0] }) => {
  const wd = useWorld();
  const geo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); for (const o of holes) { const q = new THREE.Path(); q.moveTo(o.x - o.w / 2, o.y); q.lineTo(o.x + o.w / 2, o.y); q.lineTo(o.x + o.w / 2, o.y + o.h); q.lineTo(o.x - o.w / 2, o.y + o.h); q.closePath(); s.holes.push(q); } const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th); return g; }, [w, h, JSON.stringify(holes), th]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={p} geometry={geo} material={mat} castShadow={wd.shadows} receiveShadow={false} />; // v1.3.1: dinding tidak menerima bayangan (shadow acne bikin warna kedip tiap frame)
};
const wallMat = (c: string, seed: number, grime = 0.8) => surfMat("plaster", c, shade(c, 0.93), [0.25, 0.25], { seed, rough: 0.95, bump: 0.8, macro: { scale: 0.18, amp: 0.07, grime } });

/** jendela berkusen: kaca memantulkan langit, sirip tengah, tirai, ambang, teralis opsional. Pusat (x,y) dalam koordinat muka; z=0 = muka dinding. */
export const Jendela: React.FC<{ p: V3; w: number; h: number; frame?: string; teralis?: boolean; curtain?: string; seed?: number }> = ({ p, w, h, frame = "#f2efe8", teralis = true, curtain = "#e6d9bf", seed = 1 }) => {
  const f = std(frame, { rough: 0.55 }), gs = glass(), nb = Math.max(3, Math.round(w / 0.5));
  return (<group position={p}>
    <Bx p={[0, 0, -0.5]} s={[w - 0.1, h - 0.1, 0.04]} m={std(curtain, { rough: 1 })} />
    <Bx p={[0, 0, -0.34]} s={[w - 0.2, h - 0.2, 0.03]} m={gs} />
    {[[-1, 0], [1, 0]].map(([s], i) => <Bx key={"v" + i} p={[s * (w / 2 - 0.09), 0, -0.2]} s={[0.18, h, 0.34]} m={f} />)}
    {[-1, 1].map((s) => <Bx key={"h" + s} p={[0, s * (h / 2 - 0.09), -0.2]} s={[w, 0.18, 0.34]} m={f} />)}
    <Bx p={[0, 0, -0.22]} s={[0.12, h - 0.2, 0.12]} m={f} /><Bx p={[0, h * 0.12, -0.22]} s={[w - 0.2, 0.1, 0.12]} m={f} />
    <Bx p={[0, -h / 2 - 0.1, 0.14]} s={[w + 0.5, 0.2, 0.7]} m={std("#bdb7ab", { rough: 0.9 })} />
    {teralis ? <>{Array.from({ length: nb }, (_, i) => <Bx key={i} p={[-w / 2 + 0.2 + (i * (w - 0.4)) / (nb - 1), 0, 0.12]} s={[0.07, h - 0.1, 0.07]} m={std("#2a2d30", { rough: 0.5, metal: 0.4 })} />)}<Bx p={[0, h * 0.18, 0.12]} s={[w - 0.2, 0.07, 0.07]} m={std("#2a2d30", { rough: 0.5, metal: 0.4 })} /><Bx p={[0, -h * 0.18, 0.12]} s={[w - 0.2, 0.07, 0.07]} m={std("#2a2d30", { rough: 0.5, metal: 0.4 })} /></> : null}
    <Bx p={[0, 0, 0]} s={[0.001, 0.001, 0.001]} m={f} />{seed ? null : null}
  </group>);
};
/** pintu rumah dua panil, kusen, gagang. Pusat bawah (x, y0). */
export const Pintu: React.FC<{ p: V3; w: number; h: number; wood?: string; frame?: string; seed?: number; glassPanel?: boolean }> = ({ p, w, h, wood = "#6a3f24", frame = "#f2efe8", seed = 2, glassPanel }) => {
  const wd = useWorld(), T = useMemo(() => realTex("woodPlank", wood, shade(wood, 1.25), seed), [wood, seed]), mm = useMemo(() => { const m = new THREE.MeshStandardMaterial({ map: T.map.clone(), bumpMap: T.bump, bumpScale: 1.4, roughness: 0.6 }); m.map!.repeat.set(w / 3, h / 4); m.map!.needsUpdate = true; return m; }, [T, w, h]);
  const f = std(frame, { rough: 0.55 });
  return (<group position={p}>
    <mesh position={[0, h / 2, -0.28]} material={mm} castShadow={wd.shadows}><boxGeometry args={[w - 0.3, h - 0.15, 0.14]} /></mesh>
    {[-1, 1].map((s) => <Bx key={s} p={[s * (w / 2 - 0.1), h / 2, -0.2]} s={[0.2, h, 0.32]} m={f} />)}<Bx p={[0, h - 0.1, -0.2]} s={[w, 0.2, 0.32]} m={f} />
    {[0.28, 0.72].map((k) => <Bx key={k} p={[0, h * k, -0.19]} s={[w * 0.56, h * (k < 0.5 ? 0.3 : 0.34), 0.03]} m={std(shade(wood, 0.8), { rough: 0.7 })} />)}
    {glassPanel ? <Bx p={[0, h * 0.72, -0.18]} s={[w * 0.5, h * 0.3, 0.03]} m={glass()} /> : null}
    <Bx p={[0, h / 2, -0.28]} s={[0.04, h - 0.2, 0.16]} m={std("#2a1a10")} />
    {[-0.22, 0.22].map((x) => <Cy key={x} p={[x, h * 0.48, -0.1]} r={0.07} h={0.2} rot={[Math.PI / 2, 0, 0]} m={std("#d9b45a", { metal: 0.9, rough: 0.3 })} />)}
  </group>);
};

/** atap pelana/perisai bergenteng: geometri sendiri (UV mengikuti jarak lereng) */
function hipGeo(W: number, D: number, rise: number, rl: number, tile = 4): THREE.BufferGeometry {
  const P: number[] = [], U: number[] = []; const Ls = Math.hypot(rise, D / 2), Ls2 = Math.hypot(rise, W / 2 - rl);
  const tri = (a: V3, b: V3, c: V3, ua: (v: V3) => [number, number]) => { for (const v of [a, b, c]) { P.push(...v); const [u, vv] = ua(v); U.push(u / tile, vv / tile); } };
  const fb = (v: V3): [number, number] => [v[0], (v[1] / rise) * Ls], sd = (v: V3): [number, number] => [v[2], (v[1] / rise) * Ls2];
  tri([-W / 2, 0, D / 2], [W / 2, 0, D / 2], [rl, rise, 0], fb); tri([-W / 2, 0, D / 2], [rl, rise, 0], [-rl, rise, 0], fb);
  tri([W / 2, 0, -D / 2], [-W / 2, 0, -D / 2], [-rl, rise, 0], fb); tri([W / 2, 0, -D / 2], [-rl, rise, 0], [rl, rise, 0], fb);
  tri([W / 2, 0, D / 2], [W / 2, 0, -D / 2], [rl, rise, 0], sd); tri([-W / 2, 0, -D / 2], [-W / 2, 0, D / 2], [-rl, rise, 0], sd);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
const Edge: React.FC<{ a: V3; b: V3; t: number; m: THREE.Material }> = ({ a, b, t, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), mid = va.clone().add(vb).multiplyScalar(0.5), len = va.distanceTo(vb), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), vb.clone().sub(va).normalize());
  const wd = useWorld(); return <mesh position={mid} quaternion={q} material={m} castShadow={wd.shadows}><boxGeometry args={[t, t * 0.7, len]} /></mesh>;
};
/** Atap perisai genteng. Pusat di (0, y, 0) lokal; W,D sudah termasuk overhang. */
export const Atap: React.FC<{ p?: V3; W: number; D: number; rise?: number; colors?: [string, string]; seed?: number; fascia?: string }> = ({ p = [0, 0, 0], W, D, rise, colors = ROOFS[0], seed = 1, fascia = "#f2efe8" }) => {
  const wd = useWorld(), rs = rise ?? D * 0.3, rl = Math.max(0.8, (W - D) / 2 + 0.4);
  const geo = useMemo(() => hipGeo(W, D, rs, rl, 4), [W, D, rs, rl]), mat = useMemo(() => { const T = realTex("roofTile", colors[0], colors[1], seed), m = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 2.6, roughness: 0.78, side: THREE.DoubleSide }); return withMacro(m, { scale: 0.1, amp: 0.1 }); }, [colors[0], colors[1], seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const cap = std(shade(colors[0], 0.8), { rough: 0.7 }), fm = std(fascia, { rough: 0.6 });
  return (<group position={p}>
    <mesh geometry={geo} material={mat} castShadow={wd.shadows} receiveShadow={false} />
    <Edge a={[-rl, rs, 0]} b={[rl, rs, 0]} t={0.55} m={cap} />
    {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => <Edge key={i} a={[sx * rl, rs, 0]} b={[sx * W / 2, 0.0, sz * D / 2]} t={0.45} m={cap} />)}
    <Bx p={[0, -0.18, D / 2]} s={[W, 0.36, 0.22]} m={fm} /><Bx p={[0, -0.18, -D / 2]} s={[W, 0.36, 0.22]} m={fm} /><Bx p={[W / 2, -0.18, 0]} s={[0.22, 0.36, D]} m={fm} /><Bx p={[-W / 2, -0.18, 0]} s={[0.22, 0.36, D]} m={fm} />
    <Bx p={[0, -0.34, 0]} s={[W - 0.3, 0.06, D - 0.3]} m={std("#eeeae0", { rough: 1 })} />
  </group>);
};

/** Pilar teras bulat bergaris + alas + kepala. */
const Pilar: React.FC<{ p: V3; h: number; r?: number; c?: string }> = ({ p, h, r = 0.38, c = "#efe9dc" }) => { const m = std(c, { rough: 0.85 }); return (<group position={p}><Bx p={[0, 0.3, 0]} s={[r * 2.8, 0.6, r * 2.8]} m={m} /><Cy p={[0, h / 2, 0]} r={r} r2={r * 1.05} h={h - 0.9} m={m} /><Bx p={[0, h - 0.3, 0]} s={[r * 2.8, 0.6, r * 2.8]} m={m} /></group>); };

/** RUMAH KOMPLEK. w x d (satuan dunia; 1 = 0,5 m). floors 1|2. porch: teras berpilar di kiri. hip: atap perisai. car: carport di kanan. */
export const Rumah: React.FC<{ p: V3; rotY?: number; w?: number; d?: number; floors?: 1 | 2; seed?: number; wall?: string; roof?: number; porch?: boolean; carport?: boolean; flip?: boolean; ac?: boolean; tandon?: boolean }> = ({ p, rotY = 0, w = 18, d = 18, floors = 1, seed = 1, wall, roof, porch = true, carport = false, flip = false, ac = true, tandon = true }) => {
  const wd = useWorld(), R = useMemo(() => rng(seed * 97 + 5), [seed]), wc = wall ?? WALLS[Math.floor(R() * WALLS.length)], rc = ROOFS[roof ?? Math.floor(R() * ROOFS.length)];
  const fh = 5.7, H = fh * floors, ps = flip ? -1 : 1, pw = w * 0.5, pd = 4.2, ox = -ps * (w / 2 - pw / 2); // teras di sisi kiri (atau kanan bila flip)
  const doorX = ox + ps * pw * 0.12, winX = -ox * 0.0 + ps * w * 0.27;
  const holes: Hole[] = [{ x: doorX, y: 0.25, w: 2.8, h: 4.5 }, { x: winX, y: 1.5, w: 4.6, h: 3.4 }];
  if (floors === 2) holes.push({ x: ox, y: fh + 1.4, w: 4.2, h: 3.4 }, { x: ps * w * 0.27, y: fh + 1.4, w: 4.2, h: 3.4 });
  const wm = useMemo(() => wallMat(wc, seed), [wc, seed]), curt = ["#e6d9bf", "#d6e0e8", "#e9cfcf", "#ddd4c0"][seed % 4], tr = std(shade(wc, 0.86), { rough: 0.9 }), trimc = "#f2efe8", fl = useMemo(() => surfMat("tileFloor", "#d8d2c4", "#c8c0ae", [pw / 4, pd / 4], { seed: seed + 3, rough: 0.5, bump: 1, macro: { scale: 0.1, amp: 0.08 } }), [pw, seed]);
  const bm = useMemo(() => wallMat(shade(wc, 0.97), seed + 1, 0.7), [wc, seed]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Facade w={w} h={H} holes={holes} mat={wm} />
    <mesh position={[0, H / 2, -d]} rotation={[0, Math.PI, 0]} material={bm} receiveShadow={false}><planeGeometry args={[w, H]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * w / 2, H / 2, -d / 2]} rotation={[0, s * Math.PI / 2, 0]} material={bm} castShadow={wd.shadows} receiveShadow={false}><planeGeometry args={[d, H]} /></mesh>)}
    <Bx p={[0, 0.3, 0.05]} s={[w + 0.3, 0.6, 0.35]} m={std(shade(wc, 0.62), { rough: 0.95 })} /> {/* plint */}
    <Bx p={[0, H - 0.3, 0.12]} s={[w + 0.4, 0.5, 0.4]} m={std(trimc, { rough: 0.8 })} />
    {floors === 2 ? <Bx p={[0, fh, 0.1]} s={[w + 0.3, 0.45, 0.4]} m={std(trimc, { rough: 0.8 })} /> : null}
    {[-1, 1].map((s) => <Bx key={s} p={[s * (w / 2 - 0.1), H / 2, 0.08]} s={[0.55, H, 0.35]} m={std(shade(wc, 0.9), { rough: 0.9 })} />)}
    {/* jendela & pintu */}
    <Pintu p={[doorX, 0.25, 0]} w={2.8} h={4.5} seed={seed} wood={["#6a3f24", "#4a2f20", "#7a5a3a"][seed % 3]} glassPanel={seed % 2 === 0} />
    <Jendela p={[winX, 1.5 + 1.7, 0]} w={4.6} h={3.4} curtain={curt} teralis seed={seed} />
    {floors === 2 ? <><Jendela p={[ox, fh + 1.4 + 1.7, 0]} w={4.2} h={3.4} curtain={curt} teralis={false} seed={seed} /><Jendela p={[ps * w * 0.27, fh + 1.4 + 1.7, 0]} w={4.2} h={3.4} curtain={curt} teralis={false} seed={seed} /></> : null}
    {/* teras */}
    <Bx p={[ox, 0.12, pd / 2]} s={[pw + 0.3, 0.24, pd]} m={fl} />
    <Bx p={[ox, 0.05, pd + 0.5]} s={[pw * 0.8, 0.1, 1.0]} m={std("#bdb7ab", { rough: 0.9 })} />
    {[-1, 1].map((s) => <Pilar key={s} p={[ox + s * (pw / 2 - 0.7), 0.24, pd - 0.5]} h={fh - 0.5} />)}
    {floors === 1 ? <>
      <Bx p={[ox, fh - 0.3, pd / 2 + 0.2]} s={[pw + 0.6, 0.4, pd + 0.6]} m={std(trimc, { rough: 0.8 })} />
      <Atap p={[ox, fh - 0.1, pd / 2 + 0.4]} W={pw + 2.4} D={pd + 2.6} rise={1.6} colors={rc} seed={seed + 2} />
    </> : <>
      <Bx p={[ox, fh - 0.25, pd / 2 + 0.2]} s={[pw + 0.6, 0.5, pd + 0.8]} m={std(trimc, { rough: 0.8 })} />
      {Array.from({ length: 12 }, (_, i) => <Bx key={i} p={[ox - pw / 2 + 0.2 + (i * (pw - 0.4)) / 11, fh + 0.55, pd + 0.25]} s={[0.07, 1.0, 0.07]} m={std("#2a2d30", { rough: 0.5, metal: 0.4 })} />)}
      <Bx p={[ox, fh + 1.08, pd + 0.25]} s={[pw, 0.1, 0.1]} m={std("#2a2d30", { rough: 0.5, metal: 0.4 })} />
    </>}
    <Atap p={[0, H, -d / 2]} W={w + 2.4} D={d + 2.4} rise={Math.min(5.6, d * 0.3)} colors={rc} seed={seed} />
    {/* detail: lampu teras, nomor, AC, tandon, talang */}
    <Cy p={[doorX + ps * 2.6, 4.2, 0.15]} r={0.2} h={0.5} m={std("#f3ecd0", { rough: 0.4, emissive: "#ffe8a0", ei: wd.mood === "night" || wd.mood === "dusk" ? 1.4 : 0.1 })} />
    <Bx p={[doorX - ps * 2.3, 3.4, 0.04]} s={[0.8, 0.5, 0.05]} m={std("#1c3a5a")} />
    {ac ? <group><Bx p={[-ps * w * 0.3, 1.4, 0.35 - 0.0]} s={[1.6, 1.2, 0.5]} m={std("#e9ecee", { rough: 0.5 })} /><Cy p={[-ps * w * 0.3, 1.4, 0.64]} r={0.46} h={0.06} rot={[Math.PI / 2, 0, 0]} m={std("#4a4f54", { metal: 0.6, rough: 0.5 })} /></group> : null}
    {tandon ? <group position={[-ps * w * 0.28, H + 1.1, -d * 0.62]}><Cy p={[0, 1.1, 0]} r={1.3} h={2.2} m={std("#2d6fb8", { rough: 0.4 })} /><Cy p={[0, 2.3, 0]} r={1.0} r2={1.0} h={0.3} m={std("#2d6fb8", { rough: 0.4 })} />{[-1, 1].map((s) => <Bx key={s} p={[s * 0.9, -0.2, 0]} s={[0.15, 0.8, 1.8]} m={tr} />)}</group> : null}
    <Cy p={[ps * (w / 2 + 0.05), H / 2 + 0.2, 0.3]} r={0.13} h={H - 0.2} m={std("#d8d6cf", { rough: 0.6 })} />
    {carport ? <group position={[-ox * 0.0 + ps * (w / 2 + 5.2), 0, 0]}>
      <Bx p={[0, 0.06, 3.5]} s={[10, 0.12, 7]} m={std("#a8a59d", { rough: 0.95 })} />
      {[-1, 1].map((s) => [0, 1].map((z) => <Bx key={s + "" + z} p={[s * 4.6, 2.5, 6.4 * z + 0.4]} s={[0.4, 5, 0.4]} m={std("#2d3033", { metal: 0.5, rough: 0.5 })} />))}
      <Bx p={[0, 5.1, 3.4]} s={[10.4, 0.25, 7.4]} m={std("#d9d5cc", { rough: 0.7 })} />
    </group> : null}
  </group>);
};

/** RUKO (rumah toko) 2 lantai: rolling door, papan nama, kanopi, AC, jendela atas. buka = pintu gulung terbuka (interior gelap berisi rak). */
export const Ruko: React.FC<{ p: V3; rotY?: number; w?: number; d?: number; seed?: number; text?: string; buka?: boolean; wall?: string; sign?: string; signFg?: string }> = ({ p, rotY = 0, w = 14, d = 14, seed = 1, text = "TOKO", buka = false, wall, sign = "#c93a2e", signFg = "#fff" }) => {
  const wd = useWorld(), R = useMemo(() => rng(seed * 71 + 2), [seed]), wc = wall ?? WALLS[Math.floor(R() * WALLS.length)], fh = 6.4, H = fh * 2 + 1.4;
  const holes: Hole[] = [{ x: 0, y: 0.2, w: w - 2.6, h: 5.4 }, { x: -w * 0.24, y: fh + 2.2, w: 3.8, h: 3.2 }, { x: w * 0.24, y: fh + 2.2, w: 3.8, h: 3.2 }];
  const wm = useMemo(() => wallMat(wc, seed, 1), [wc, seed]);
  const sut = useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 256; y += 8) { g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, y, 128, 2); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, y + 2, 128, 1.5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, []);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Facade w={w} h={H} holes={holes} mat={wm} />
    <mesh position={[0, H / 2, -d]} rotation={[0, Math.PI, 0]} material={wm}><planeGeometry args={[w, H]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * w / 2, H / 2, -d / 2]} rotation={[0, s * Math.PI / 2, 0]} material={wm} receiveShadow={false}><planeGeometry args={[d, H]} /></mesh>)}
    <Bx p={[0, 0.07, d / 2 - 0.5]} s={[w - 2.6, 0.14, d - 1]} m={std("#b9b4a8", { rough: 0.6 })} />
    {buka ? <><Bx p={[0, 3, -5]} s={[w - 2.8, 6, 0.3]} m={std("#2b2622", { rough: 1 })} />{[-3, 0, 3].map((x) => <Bx key={x} p={[x * 1.2, 2.2, -4.6]} s={[2.6, 4.4, 1]} m={std(["#8a5a34", "#2f6f55", "#4a5a8a"][((x + 3) / 3) | 0], { rough: 0.8 })} />)}</> :
      <mesh position={[0, 0.2 + 2.7, -0.3]} castShadow={wd.shadows}><boxGeometry args={[w - 2.5, 5.4, 0.16]} /><meshStandardMaterial map={sut} color="#b4bac2" metalness={0.5} roughness={0.5} /></mesh>}
    <Bx p={[0, 5.9, 0.35]} s={[w - 1.6, 1.5, 0.5]} m={std(sign, { rough: 0.6 })} /><Txt p={[0, 5.9, 0.62]} s={[w - 2.2, 1.1]} text={text} fg={signFg} fs={0.62} />
    <Bx p={[0, fh + 0.1, 0.1]} s={[w + 0.3, 0.5, 0.5]} m={std("#efe9dc", { rough: 0.8 })} />
    <Bx p={[0, H + 0.2, 0.1]} s={[w + 0.5, 0.7, 0.8]} m={std("#efe9dc", { rough: 0.8 })} />
    <Jendela p={[-w * 0.24, fh + 2.2 + 1.6, 0]} w={3.8} h={3.2} curtain={["#d6e0e8", "#e9cfcf"][seed % 2]} teralis={false} /><Jendela p={[w * 0.24, fh + 2.2 + 1.6, 0]} w={3.8} h={3.2} curtain="#ddd4c0" teralis={false} />
    <group position={[w * 0.36, fh + 0.9, 0.6]}><Bx p={[0, 0, 0]} s={[1.6, 1.1, 0.6]} m={std("#e9ecee", { rough: 0.5 })} /></group>
    <Bx p={[0, H + 0.25, -d / 2]} s={[w + 0.6, 0.35, d + 0.6]} m={std("#c9c3b6", { rough: 0.9 })} />
  </group>);
};

/** WARUNG tenda terpal (ala warung kaki lima / pasar): tiang kayu, atap terpal belang miring, meja jualan, bangku, jajanan menggantung. */
export const Warung: React.FC<{ p: V3; rotY?: number; w?: number; d?: number; seed?: number; terpal?: [string, string]; goods?: boolean }> = ({ p, rotY = 0, w = 12, d = 8, seed = 1, terpal = ["#2c64b5", "#f2f0ea"], goods = true }) => {
  const wd = useWorld(), tt = useMemo(() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? terpal[1] : terpal[0]; g.fillRect(i * 32, 0, 32, 256); } const R = rng(seed + 3); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + R() * 0.05})`; g.fillRect(R() * 256, R() * 256, 2 + R() * 30, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, [terpal[0], terpal[1], seed]);
  const wood = std("#7a5230", { rough: 0.9 }), R = useMemo(() => rng(seed * 11 + 4), [seed]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Bx key={i} p={[sx * (w / 2 - 0.3), 3 + (sz < 0 ? 0.6 : 0), sz * (d / 2 - 0.3)]} s={[0.28, 6 + (sz < 0 ? 1.2 : 0), 0.28]} m={wood} />)}
    <mesh position={[0, 6.4, 0]} rotation={[0.16, 0, 0]} castShadow={wd.shadows}><boxGeometry args={[w + 1.6, 0.12, d + 1.4]} /><meshStandardMaterial map={tt} roughness={0.8} /></mesh>
    <Bx p={[0, 1.4, d / 2 - 1.2]} s={[w - 1, 0.18, 1.8]} m={wood} />{[-1, 0, 1].map((k) => <Bx key={k} p={[k * (w / 2 - 1), 0.7, d / 2 - 1.2]} s={[0.25, 1.4, 1.6]} m={wood} />)}
    <Bx p={[0, 0.9, -d / 2 + 0.4]} s={[w - 0.8, 1.8, 0.4]} m={std("#2d2f33", { rough: 0.8 })} />
    {goods ? <>{Array.from({ length: 9 }, (_, i) => <Bx key={i} p={[-w / 2 + 1.4 + i * ((w - 2.8) / 8), 1.8, d / 2 - 1.2]} s={[0.8, 0.8 + R() * 0.5, 0.8]} m={std(["#e5b43a", "#d94a4a", "#2f9e6a", "#d9d2c0", "#e0743a"][i % 5], { rough: 0.7 })} />)}
      {Array.from({ length: 14 }, (_, i) => <Bx key={"g" + i} p={[-w / 2 + 1 + i * ((w - 2) / 13), 4.6 - (i % 2) * 0.5, d / 2 - 0.8]} s={[0.45, 0.7, 0.05]} m={std(["#e5483f", "#3a6fd8", "#e5b43a", "#2f9e6a", "#f2f2f2"][i % 5], { rough: 0.6 })} />)}</> : null}
  </group>);
};

/** Payung/tenda pasar bundar: tiang + kerucut kain berpanel warna. */
export const Tenda: React.FC<{ p: V3; r?: number; color?: string; h?: number }> = ({ p, r = 4.2, color = "#d9402e", h = 6 }) => {
  const wd = useWorld(), t = useMemo(() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d")!; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4efe2" : color; g.fillRect(i * 32, 0, 32, 64); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; return tx; }, [color]);
  return (<group position={p}><Cy p={[0, h / 2, 0]} r={0.14} h={h} m={std("#6a6f75", { metal: 0.7, rough: 0.5 })} />
    <mesh position={[0, h + 0.55, 0]} castShadow={wd.shadows}><coneGeometry args={[r, 1.5, 16, 1, true]} /><meshStandardMaterial map={t} side={THREE.DoubleSide} roughness={0.85} /></mesh></group>);
};

/** PAGAR rumah: tembok rendah berpilar + jeruji besi + gerbang geser opsional. Sepanjang X lokal. gate = posisi x gerbang (null = tanpa). */
export const Pagar: React.FC<{ p: V3; len?: number; rotY?: number; gate?: number | null; gateW?: number; seed?: number; c?: string; h?: number }> = ({ p, len = 18, rotY = 0, gate = null, gateW = 7, seed = 1, c = "#e6dcc4", h = 3.2 }) => {
  const wd = useWorld(), wm = useMemo(() => wallMat(c, seed + 7, 1), [c, seed]), iron = std("#25282b", { rough: 0.5, metal: 0.5 });
  const segs = gate === null ? [[-len / 2, len / 2]] : [[-len / 2, gate - gateW / 2], [gate + gateW / 2, len / 2]].filter((s) => s[1] - s[0] > 0.5);
  const piers = useMemo(() => { const a: number[] = []; segs.forEach(([x0, x1]) => { const n = Math.max(1, Math.round((x1 - x0) / 7)); for (let i = 0; i <= n; i++) a.push(x0 + (i * (x1 - x0)) / n); }); return a; }, [len, gate, gateW]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<group position={p} rotation={[0, rotY, 0]}>
    {segs.map(([x0, x1], i) => <group key={i}>
      <mesh position={[(x0 + x1) / 2, 0.7, 0]} material={wm} castShadow={wd.shadows} receiveShadow={false}><boxGeometry args={[x1 - x0, 1.4, 0.45]} /></mesh>
      <Bx p={[(x0 + x1) / 2, 1.5, 0]} s={[x1 - x0, 0.14, 0.6]} m={std("#cfc9bb", { rough: 0.9 })} />
      {Array.from({ length: Math.max(2, Math.floor((x1 - x0) / 0.55)) }, (_, k) => <Bx key={k} p={[x0 + 0.3 + (k * (x1 - x0 - 0.6)) / (Math.max(2, Math.floor((x1 - x0) / 0.55)) - 1), 1.55 + (h - 1.55) / 2, 0]} s={[0.07, h - 1.55, 0.07]} m={iron} />)}
      <Bx p={[(x0 + x1) / 2, h - 0.15, 0]} s={[x1 - x0, 0.08, 0.08]} m={iron} /><Bx p={[(x0 + x1) / 2, 1.9, 0]} s={[x1 - x0, 0.08, 0.08]} m={iron} />
    </group>)}
    {piers.map((x, i) => <group key={i} position={[x, 0, 0]}><mesh position={[0, 1.6, 0]} material={wm} castShadow={wd.shadows}><boxGeometry args={[0.9, 3.2, 0.9]} /></mesh><Bx p={[0, 3.3, 0]} s={[1.15, 0.2, 1.15]} m={std("#cfc9bb", { rough: 0.9 })} /></group>)}
    {gate !== null ? <group position={[gate, 0, 0.1]}>{Array.from({ length: Math.round(gateW / 0.6) }, (_, k) => <Bx key={k} p={[-gateW / 2 + 0.3 + k * 0.6, h / 2, 0]} s={[0.1, h - 0.4, 0.1]} m={iron} />)}<Bx p={[0, 0.5, 0]} s={[gateW, 0.14, 0.14]} m={iron} /><Bx p={[0, h - 0.4, 0]} s={[gateW, 0.14, 0.14]} m={iron} /><Bx p={[0, h / 2, 0]} s={[gateW, 0.1, 0.1]} m={iron} /></group> : null}
  </group>);
};

/** kabel menggantung (catenary): a -> b dengan lendutan sag (satuan dunia). */
export const Kabel: React.FC<{ a: V3; b: V3; sag?: number; r?: number; c?: string }> = ({ a, b, sag = 1.2, r = 0.05, c = "#15171a" }) => {
  const g = useMemo(() => { const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 5, false); }, [a.join(), b.join(), sag, r]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} material={std(c, { rough: 0.5, metal: 0.2 })} />;
};
/** tiang listrik beton + palang + isolator + trafo opsional. Kabel: pakai <Kabel> antar ujung palang (x=±2). */
export const TiangListrik: React.FC<{ p: V3; h?: number; rotY?: number; trafo?: boolean }> = ({ p, h = 22, rotY = 0, trafo = false }) => {
  const conc = std("#a9a69e", { rough: 0.95 }), met = std("#3a3f44", { rough: 0.5, metal: 0.6 });
  return (<group position={p} rotation={[0, rotY, 0]}><Cy p={[0, h / 2, 0]} r={0.28} r2={0.42} h={h} m={conc} seg={12} />
    {[h - 1.0, h - 3.6].map((y, i) => <group key={i}><Bx p={[0, y, 0]} s={[i ? 3.2 : 4.4, 0.22, 0.22]} m={met} />{(i ? [-1.2, 0, 1.2] : [-1.9, -0.6, 0.6, 1.9]).map((x) => <Cy key={x} p={[x, y + 0.3, 0]} r={0.12} h={0.4} m={std("#7a4a2a", { rough: 0.4 })} />)}</group>)}
    {trafo ? <><Cy p={[0.9, h - 5.8, 0.5]} r={0.7} h={2} m={std("#6a7078", { rough: 0.6, metal: 0.5 })} /><Cy p={[0.9, h - 4.6, 0.5]} r={0.2} h={0.5} m={std("#222")} /></> : null}
    <Bx p={[0.45, 4.2, 0.2]} s={[0.1, 2.0, 0.04]} m={std("#2f6aa8")} /></group>);
};

/** lampu jalan PJU (tiang baja + lengan melengkung + kepala LED). on 0..1 menyalakan cahaya + halo. flip menghadap sisi lain. */
export const LampuJalan: React.FC<{ p: V3; h?: number; on?: number; flip?: boolean; rotY?: number }> = ({ p, h = 17, on = 0, flip = false, rotY = 0 }) => {
  const wd = useWorld(), pole = std("#8c9298", { rough: 0.45, metal: 0.75 }), arm = useMemo(() => tubeArm(h), [h]);
  const lit = on > 0 || wd.mood === "night" || wd.mood === "dusk"; const e = Math.max(on, wd.mood === "night" ? 1 : wd.mood === "dusk" ? 0.6 : 0);
  return (<group position={p} rotation={[0, rotY + (flip ? Math.PI : 0), 0]}><Cy p={[0, h / 2, 0]} r={0.14} r2={0.26} h={h} m={pole} seg={10} /><Cy p={[0, 0.3, 0]} r={0.4} h={0.6} m={pole} seg={10} />
    <mesh geometry={arm} material={pole} castShadow={wd.shadows} />
    <Bx p={[4.4, h + 0.15, 0]} s={[2.4, 0.32, 0.9]} m={std("#4a4f55", { rough: 0.5, metal: 0.5 })} />
    <Bx p={[4.4, h - 0.04, 0]} s={[2.1, 0.05, 0.7]} m={std(lit ? "#fff1c8" : "#cfd3d8", { rough: 0.3, emissive: "#ffe9a8", ei: 2.2 * e })} />
    {lit ? <Glow p={[4.4, h - 0.5, 0]} r={2.6} color="rgba(255,226,150,1)" o={0.5 * e} /> : null}
  </group>);
};
const tubeArm = (h: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, h - 0.5, 0), new THREE.Vector3(0.2, h + 0.4, 0), new THREE.Vector3(1.6, h + 0.9, 0), new THREE.Vector3(3.4, h + 0.45, 0)]), 16, 0.12, 8, false);

/** MOBIL (MPV/sedan): bodi cat mengkilap (clearcoat), kaca gelap memantul, roda berpelek, lampu depan/belakang menyala, plat nomor. Menghadap +x. */
export const Mobil: React.FC<{ p: V3; rotY?: number; color?: string; kind?: "mpv" | "sedan"; plat?: string; lights?: number }> = ({ p, rotY = 0, color = "#c9ccd2", kind = "mpv", plat = "B 2468 KDR", lights = 0 }) => {
  const L = kind === "mpv" ? 9.2 : 9.6, Wd = 3.6, tire = std("#16171a", { rough: 0.95 }), rim = std("#b9bec6", { metal: 0.9, rough: 0.3 }), blk = std("#1a1c1f", { rough: 0.6 }), pm = paint(color), gl = std("#34424e", { rough: 0.04, metal: 0.6, env: 1.8 });
  const cab = kind === "mpv" ? { l: L * 0.64, h: 1.55, x: -0.35 } : { l: L * 0.5, h: 1.3, x: -0.6 };
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Rb p={[0, 1.45, 0]} s={[L, 1.45, Wd]} m={pm} rad={0.45} />
    <Rb p={[cab.x, 2.15 + cab.h / 2, 0]} s={[cab.l, cab.h, Wd * 0.88]} m={gl} rad={0.4} />
    <Rb p={[cab.x, 2.15 + cab.h + 0.0, 0]} s={[cab.l + 0.1, 0.18, Wd * 0.9]} m={pm} rad={0.1} />
    {[-1, 1].map((s) => <group key={s}>{[-cab.l / 2 + 0.1, 0, cab.l / 2 - 0.1].map((x, i) => <Bx key={i} p={[cab.x + x, 2.15 + cab.h / 2, s * Wd * 0.44]} s={[0.14, cab.h, 0.08]} m={pm} />)}
      <Bx p={[L / 2 - 0.9, 1.9, s * (Wd / 2 + 0.2)]} s={[0.2, 0.55, 0.25]} m={blk} /></group>)}
    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => <group key={i} position={[sx * L * 0.32, 0.72, sz * (Wd / 2 - 0.3)]}><Cy p={[0, 0, 0]} r={0.74} h={0.55} rot={[Math.PI / 2, 0, 0]} m={tire} seg={24} /><Cy p={[0, 0, sz * 0.2]} r={0.46} h={0.2} rot={[Math.PI / 2, 0, 0]} m={rim} seg={16} /></group>)}
    <Bx p={[L / 2 + 0.02, 1.2, 0]} s={[0.12, 0.6, Wd * 0.9]} m={blk} /><Bx p={[-L / 2 - 0.02, 1.2, 0]} s={[0.12, 0.6, Wd * 0.9]} m={blk} />
    {[-1, 1].map((s) => <group key={s}><Bx p={[L / 2 + 0.04, 1.75, s * Wd * 0.33]} s={[0.1, 0.4, 0.8]} m={std("#fdfbf0", { rough: 0.1, emissive: "#fff6d0", ei: 0.4 + lights * 2 })} /><Bx p={[-L / 2 - 0.04, 1.75, s * Wd * 0.38]} s={[0.1, 0.4, 0.7]} m={std("#c8202a", { rough: 0.2, emissive: "#ff2a2a", ei: 0.4 + lights })} /></group>)}
    <Bx p={[-L / 2 - 0.08, 1.2, 0]} s={[0.04, 0.5, 1.5]} m={std("#f4f2ea", { rough: 0.5 })} /><Txt p={[-L / 2 - 0.12, 1.2, 0]} s={[1.4, 0.4]} rot={[0, -Math.PI / 2, 0]} text={plat} fg="#111" bg="#f4f2ea" fs={0.5} />
  </group>);
};

/** MOTOR matic (Indonesia banget): parkir di teras/pinggir jalan. Menghadap +x. */
export const Motor: React.FC<{ p: V3; rotY?: number; color?: string; stand?: boolean }> = ({ p, rotY = 0, color = "#d9402e", stand = true }) => {
  const tire = std("#16171a", { rough: 0.95 }), rim = std("#9aa0a8", { metal: 0.85, rough: 0.35 }), pm = paint(color), blk = std("#1c1d20", { rough: 0.6 }), chrome = std("#c9ced6", { metal: 1, rough: 0.2 });
  return (<group position={p} rotation={[0, rotY, stand ? 0 : 0]}>
    {[-1.75, 1.85].map((x, i) => <group key={i} position={[x, 0.78, 0]}><Cy p={[0, 0, 0]} r={0.78} h={0.36} rot={[Math.PI / 2, 0, 0]} m={tire} seg={24} /><Cy p={[0, 0, 0]} r={0.45} h={0.38} rot={[Math.PI / 2, 0, 0]} m={rim} /></group>)}
    <Rb p={[-0.2, 0.95, 0]} s={[2.6, 0.35, 0.85]} m={blk} rad={0.12} />
    <Rb p={[0.95, 1.55, 0]} s={[1.1, 1.6, 0.8]} m={pm} rad={0.3} rot={[0, 0, -0.28]} />
    <Rb p={[-1.35, 1.65, 0]} s={[1.9, 0.75, 0.95]} m={pm} rad={0.28} />
    <Rb p={[-0.55, 2.1, 0]} s={[1.7, 0.32, 0.95]} m={blk} rad={0.12} />
    <Rb p={[1.35, 2.6, 0]} s={[0.55, 0.7, 0.55]} m={pm} rad={0.15} />
    <Cy p={[1.2, 2.95, 0]} r={0.055} h={2.1} rot={[Math.PI / 2, 0, 0]} m={chrome} /><Rb p={[1.5, 2.65, 0]} s={[0.4, 0.4, 0.55]} m={std("#fff6d6", { rough: 0.1, emissive: "#fff2c0", ei: 0.6 })} rad={0.16} />
    {[-1, 1].map((s) => <group key={s}><Cy p={[1.15, 3.0, s * 1.05]} r={0.1} h={0.55} rot={[Math.PI / 2, 0, 0]} m={blk} /><Rb p={[1.0, 3.55, s * 1.05]} s={[0.36, 0.26, 0.04]} m={std("#aab2ba", { metal: 1, rough: 0.05, env: 2 })} rad={0.05} /></group>)}
    <Rb p={[-2.45, 1.45, 0]} s={[0.35, 0.28, 0.8]} m={std("#c8202a", { rough: 0.2, emissive: "#ff2a2a", ei: 0.5 })} rad={0.1} />
  </group>);
};

/** Tekstur seragam untuk TexKind yang dipakai di luar (re-ekspor kecil). */
export type { TexKind };
