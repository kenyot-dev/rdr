// real-flora.tsx (v24) — POHON, PALEM, PISANG, BAMBU, SEMAK, PAGAR TANAMAN, BUNGA KERTAS, RUMPUT, TANAMAN POT. Daun = ratusan kartu daun bertekstur (InstancedMesh, alphaTest) di volume tajuk,
// batang = tabung bertekstur kulit kayu dengan akar melebar & cabang. Bergoyang pelan oleh angin (waktu = frame Remotion). Semua deterministik (seed) — pohon yang sama selalu tampil sama.
//  <Pohon kind="trembesi|mangga|cemara|jambu" p h seed />   <Palem p h lean seed />   <Pisang p h />   <Bambu p h n />
//  <Semak p r kind="small|broad|flower|bamboo" />   <PagarTanaman p len h w rotY />   <Rumput p area n h />   <TanamanPot p h />
// h = tinggi total (satuan dunia; tokoh ±3,4 = 1,7 m, jadi pohon 18-26 = 9-13 m).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { realTex, leafTex, LeafKind, withMacro } from "./real-tex";
import { rng, useWorld } from "./world";

type V3 = [number, number, number];
const Z = new THREE.Vector3(0, 0, 1);

/** goyang daun oleh angin: uniform waktu bersama (di-update tiap render). */
const DENS = 1.7; // kepadatan kartu daun (naik = lebih lebat, lebih berat)
const SWAY = { uT: { value: 0 } };
function swayMat(m: THREE.MeshStandardMaterial, amp: number) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = SWAY.uT;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
#ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.45 + instanceMatrix[3].y * 0.3;
  float k = (position.y + 0.5);
  transformed.x += sin(uT * 2.1 + ph) * ${amp.toFixed(3)} * k; transformed.y += sin(uT * 1.7 + ph * 1.3) * ${(amp * 0.6).toFixed(3)} * k;
#endif`);
  };
  m.customProgramCacheKey = () => `sway${amp}`; return m;
}
const useWind = () => { const f = useCurrentFrame(); SWAY.uT.value = f / 30 + 3; return f; };

type Lump = { c: V3; r: V3; n: number };
export type CardOpts = { kind: LeafKind; base: string; lumps: Lump[]; size: [number, number]; seed: number; shell?: number; hue?: number; light?: number; amp?: number; flat?: boolean };
/** kartu daun di dalam/sekitar ellipsoid (lump); kartu menghadap keluar. Mengembalikan InstancedMesh siap pakai. */
export function cardsMesh(o: CardOpts): THREE.InstancedMesh {
  const R = rng(o.seed * 7 + 1), total = o.lumps.reduce((s, l) => s + Math.round(l.n * DENS), 0);
  const mat = swayMat(new THREE.MeshStandardMaterial({ map: leafTex(o.kind, o.base, o.seed % 5), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.78, metalness: 0, envMapIntensity: 0.8 }), o.amp ?? 0.05);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, total), obj = new THREE.Object3D(), col = new THREE.Color(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), nrm = new THREE.Vector3();
  const sh = o.shell ?? 0.55; let i = 0;
  for (const L of o.lumps) for (let k = 0, nn = Math.round(L.n * DENS); k < nn; k++, i++) {
    const u = R() * 2 - 1, th = R() * 6.2832, s = Math.sqrt(1 - u * u), dx = s * Math.cos(th), dy = o.flat ? Math.abs(u) * 0.2 : u, dz = s * Math.sin(th);
    const rr = R() < sh ? 0.9 + 0.1 * R() : 0.3 + 0.6 * R();
    obj.position.set(L.c[0] + dx * L.r[0] * rr, L.c[1] + dy * L.r[1] * rr, L.c[2] + dz * L.r[2] * rr);
    nrm.set(dx / L.r[0], dy / L.r[1], dz / L.r[2]).normalize(); q.setFromUnitVectors(Z, nrm); q2.setFromAxisAngle(nrm, R() * 6.2832); q.premultiply(q2);
    obj.quaternion.copy(q); const sz = (o.size[0] + R() * (o.size[1] - o.size[0])) * 1.12; obj.scale.set(sz, sz, sz); obj.updateMatrix(); im.setMatrixAt(i, obj.matrix);
    const l = 0.78 + R() * 0.4 + (o.light ?? 0) + (dy > 0.2 ? 0.1 * dy : 0) - (rr < 0.7 ? 0.18 : 0); col.setRGB(l, l * (0.97 + R() * 0.06), l * (0.92 + R() * 0.1)); im.setColorAt(i, col);
  }
  im.frustumCulled = false; return im;
}
const coreMat = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
const Cards: React.FC<{ o: CardOpts; p?: V3; deps: unknown[]; core?: boolean }> = ({ o, p = [0, 0, 0], deps, core = true }) => {
  const wd = useWorld(), mesh = useMemo(() => cardsMesh(o), deps), cm = useMemo(() => coreMat(new THREE.Color(o.base).multiplyScalar(0.42).getStyle()), [o.base]); // eslint-disable-line react-hooks/exhaustive-deps
  mesh.castShadow = wd.shadows; mesh.receiveShadow = wd.shadows;
  return (<group position={p}><primitive object={mesh} />{core ? o.lumps.map((L, i) => <mesh key={i} position={L.c} scale={[L.r[0] * 0.8, L.r[1] * 0.8, L.r[2] * 0.8]} material={cm} castShadow={wd.shadows}><icosahedronGeometry args={[1, 1]} /></mesh>) : null}</group>);
};

/** tabung mengikuti kurva (batang/cabang). rad(t) 0..1 -> radius. uRep harus bilangan bulat. */
export function tubeGeo(pts: THREE.Vector3[], rad: (t: number) => number, sides = 10, segs = 14, uRep = 2, vLen = 3): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5), P: number[] = [], U: number[] = [], I: number[] = []; let len = 0, prev = curve.getPoint(0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, c = curve.getPoint(t), T = curve.getTangent(t).normalize(); len += c.distanceTo(prev); prev = c;
    const ref = Math.abs(T.z) < 0.9 ? Z : new THREE.Vector3(1, 0, 0), sd = new THREE.Vector3().crossVectors(T, ref).normalize(), bn = new THREE.Vector3().crossVectors(T, sd).normalize(), r = rad(t);
    for (let j = 0; j <= sides; j++) { const a = (j / sides) * 6.2832, cx = Math.cos(a) * r, cy = Math.sin(a) * r; P.push(c.x + sd.x * cx + bn.x * cy, c.y + sd.y * cx + bn.y * cy, c.z + sd.z * cx + bn.z * cy); U.push((j / sides) * uRep, len / vLen); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const barkMat = (a: string, b: string, seed = 1, grime = 0.5) => { const T = realTex("bark", a, b, seed), m = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 3, roughness: 0.96 }); return withMacro(m, { scale: 0.25, amp: 0.2, grime }); };
const Bark: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material }> = ({ geo, mat }) => { const wd = useWorld(); return <mesh geometry={geo} material={mat} castShadow={wd.shadows} receiveShadow={wd.shadows} />; };

type Species = { trunkH: number; r0: number; r1: number; lumps: Lump[]; leaf: LeafKind; base: string; size: [number, number]; bark: [string, string]; limbs: boolean };
const SPECIES: Record<string, Species> = {
  trembesi: { trunkH: 0.36, r0: 0.036, r1: 0.024, leaf: "small", base: "#4f8c38", size: [0.1, 0.17], bark: ["#4b3a2c", "#7a6650"], limbs: true, lumps: [
    { c: [0, 0.72, 0], r: [0.38, 0.19, 0.38], n: 120 }, { c: [0.3, 0.62, 0.1], r: [0.26, 0.16, 0.26], n: 70 }, { c: [-0.32, 0.64, -0.08], r: [0.27, 0.17, 0.27], n: 70 }, { c: [0.06, 0.65, 0.32], r: [0.25, 0.15, 0.23], n: 60 }, { c: [-0.08, 0.63, -0.32], r: [0.25, 0.15, 0.25], n: 60 }] },
  mangga: { trunkH: 0.3, r0: 0.04, r1: 0.026, leaf: "mango", base: "#2f6d2d", size: [0.09, 0.15], bark: ["#3f3128", "#6c5a48"], limbs: true, lumps: [
    { c: [0, 0.66, 0], r: [0.3, 0.27, 0.3], n: 150 }, { c: [0.19, 0.54, 0.08], r: [0.2, 0.19, 0.2], n: 55 }, { c: [-0.2, 0.56, -0.06], r: [0.2, 0.19, 0.2], n: 55 }, { c: [0, 0.88, 0], r: [0.18, 0.15, 0.18], n: 45 }] },
  jambu: { trunkH: 0.32, r0: 0.03, r1: 0.02, leaf: "small", base: "#58a040", size: [0.1, 0.16], bark: ["#6a5440", "#a08a6c"], limbs: true, lumps: [
    { c: [0, 0.66, 0], r: [0.28, 0.26, 0.28], n: 120 }, { c: [0.16, 0.54, 0.05], r: [0.18, 0.17, 0.18], n: 45 }, { c: [-0.17, 0.56, -0.05], r: [0.18, 0.17, 0.18], n: 45 }] },
  cemara: { trunkH: 0.22, r0: 0.026, r1: 0.008, leaf: "needle", base: "#2d6a40", size: [0.07, 0.11], bark: ["#4a382a", "#7a6450"], limbs: false, lumps: [0, 1, 2, 3, 4, 5, 6].map((k) => ({ c: [0, 0.3 + k * 0.105, 0] as V3, r: [0.3 * (1 - k / 7.5), 0.08, 0.3 * (1 - k / 7.5)] as V3, n: 70 - k * 6 })) },
};

/** Pohon berdaun lebat. kind: trembesi (peneduh payung), mangga (kubah rapat), jambu (kecil, halaman rumah), cemara (kerucut). */
export const Pohon: React.FC<{ p: V3; h?: number; kind?: keyof typeof SPECIES; seed?: number; lean?: number; tint?: string; scale?: V3 }> = ({ p, h = 20, kind = "trembesi", seed = 1, lean = 0.02, tint, scale }) => {
  useWind(); const S = SPECIES[kind];
  const { trunk, limbs, mat, opts } = useMemo(() => {
    const R = rng(seed * 17 + 3), tl = S.trunkH * h, lx = (R() - 0.5) * lean * h * 2, lz = (R() - 0.5) * lean * h * 2;
    const pts = [new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(lx * 0.1, tl * 0.25, lz * 0.1), new THREE.Vector3(lx * 0.6, tl * 0.65, lz * 0.6), new THREE.Vector3(lx, tl, lz)];
    const r0 = S.r0 * h, r1 = S.r1 * h, trunk = tubeGeo(pts, (t) => (r0 * (1 + 0.55 * Math.pow(1 - t, 6)) * (1 - t) + r1 * t) * (1 + 0.05 * Math.sin(t * 19 + seed)), 12, 16, 2, h * 0.2);
    const mat = barkMat(S.bark[0], S.bark[1], seed), limbs: THREE.BufferGeometry[] = [];
    if (S.limbs) S.lumps.slice(0, 4).forEach((L, i) => { const e = new THREE.Vector3(L.c[0] * h * 0.75, L.c[1] * h * 0.86, L.c[2] * h * 0.75), mid = new THREE.Vector3(e.x * 0.4 + lx, (tl + e.y) * 0.5 - 0.0, e.z * 0.4 + lz); limbs.push(tubeGeo([new THREE.Vector3(lx, tl * 0.88, lz), mid, e], (t) => r1 * (0.8 - 0.65 * t) * (i === 0 ? 1.1 : 1), 8, 8, 2, h * 0.2)); });
    const lumps = S.lumps.map((L) => ({ c: [L.c[0] * h + lx, L.c[1] * h, L.c[2] * h + lz] as V3, r: [L.r[0] * h, L.r[1] * h, L.r[2] * h] as V3, n: L.n }));
    return { trunk, limbs, mat, opts: { kind: S.leaf, base: tint ?? S.base, lumps, size: [S.size[0] * h, S.size[1] * h] as [number, number], seed, shell: kind === "cemara" ? 0.8 : 0.5, amp: 0.04 * (h / 20) } as CardOpts };
  }, [h, kind, seed, lean, tint]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<group position={p} scale={scale}><Bark geo={trunk} mat={mat} />{limbs.map((g, i) => <Bark key={i} geo={g} mat={mat} />)}<Cards o={opts} deps={[h, kind, seed, tint]} /></group>);
};

/** Pohon kelapa/palem: batang melengkung bercincin + pelepah melengkung + buah kelapa. */
export const Palem: React.FC<{ p: V3; h?: number; lean?: number; seed?: number; fronds?: number; base?: string }> = ({ p, h = 22, lean = 0.12, seed = 1, fronds = 13, base = "#4c9440" }) => {
  useWind(); const wd = useWorld();
  const D = useMemo(() => {
    const R = rng(seed * 29 + 5), lx = lean * h * (R() < 0.5 ? -1 : 1), lz = (R() - 0.5) * 0.06 * h;
    const pts = [new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(lx * 0.12, h * 0.33, lz * 0.2), new THREE.Vector3(lx * 0.5, h * 0.68, lz * 0.55), new THREE.Vector3(lx, h, lz)];
    const T = realTex("bark", "#6e604c", "#9a8b72", seed + 2), m = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 2, roughness: 0.95 });
    const trunk = tubeGeo(pts, (t) => (0.03 * h * (1 + 0.5 * Math.pow(1 - t, 8)) * (1 - t * 0.35)) * (1 + 0.075 * Math.max(0, Math.sin(t * 46))), 12, 56, 1, h * 0.35);
    const fg = new THREE.PlaneGeometry(1, 1, 12, 1); const pa = fg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 0.5; pa.setZ(i, -x * x * 0.55 + Math.sin(x * 3) * 0.03); pa.setY(i, pa.getY(i) * (0.55 + 0.9 * Math.sin(Math.min(1, x * 1.15) * 3.14))); } fg.translate(0.5, 0, 0); fg.computeVertexNormals();
    const fm = swayMat(new THREE.MeshStandardMaterial({ map: leafTex("frond", base, seed), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 }), 0.0); fm.onBeforeCompile = () => undefined; // pelepah statis (kartu non-instanced)
    const fl = Array.from({ length: fronds }, (_, i) => ({ yaw: (i / fronds) * 6.2832 + R() * 0.4, pitch: 0.7 - R() * 0.35 - (i % 3 === 0 ? 0.5 : 0), len: h * (0.3 + R() * 0.07), roll: (R() - 0.5) * 0.3 }));
    return { lx, lz, trunk, m, fg, fm, fl };
  }, [h, lean, seed, fronds, base]);
  return (<group position={p}>
    <mesh geometry={D.trunk} material={D.m} castShadow={wd.shadows} receiveShadow={wd.shadows} />
    <group position={[D.lx, h, D.lz]}>
      {D.fl.map((f, i) => <group key={i} rotation={[0, f.yaw, 0]}><group rotation={[f.roll, 0, f.pitch]} scale={[f.len, f.len * 0.42, 1]}><mesh geometry={D.fg} material={D.fm} castShadow={wd.shadows} /></group></group>)}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * h * 0.022, -h * 0.03, Math.sin(i * 1.3) * h * 0.022]}><sphereGeometry args={[h * 0.022, 10, 8]} /><meshStandardMaterial color={i % 2 ? "#6b7a3a" : "#8a7a3a"} roughness={0.7} /></mesh>)}
    </group>
  </group>);
};

/** Rumpun pisang: batang semu hijau muda + daun lebar terkulai. */
export const Pisang: React.FC<{ p: V3; h?: number; n?: number; seed?: number }> = ({ p, h = 9, n = 4, seed = 1 }) => {
  useWind(); const wd = useWorld();
  const D = useMemo(() => {
    const R = rng(seed * 41 + 7), T = realTex("bark", "#8da25c", "#b4c47c", seed), m = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 1, roughness: 0.85 });
    const lg = new THREE.PlaneGeometry(1, 1, 8, 1); const pa = lg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 0.5; pa.setZ(i, -x * x * 0.5); } lg.translate(0.5, 0, 0); lg.computeVertexNormals();
    const lm = new THREE.MeshStandardMaterial({ map: leafTex("banana", "#4c9a3a", seed), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.65 });
    const st = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28 + R(), r = h * (0.08 + R() * 0.1), hh = h * (0.55 + R() * 0.4), top = new THREE.Vector3(Math.cos(a) * r * 1.6, hh, Math.sin(a) * r * 1.6); return { g: tubeGeo([new THREE.Vector3(Math.cos(a) * r, -0.1, Math.sin(a) * r), new THREE.Vector3(Math.cos(a) * r * 1.2, hh * 0.5, Math.sin(a) * r * 1.2), top], (t) => h * 0.045 * (1 - t * 0.4), 9, 10, 1, h * 0.4), top, a, hh }; });
    const lv = st.flatMap((s, i) => Array.from({ length: 4 }, (_, k) => ({ x: s.top.x, y: s.top.y, z: s.top.z, yaw: s.a + (k / 4) * 6.28 + i, pitch: 0.55 - k * 0.12, len: h * (0.58 + R() * 0.18) })));
    return { m, lg, lm, st, lv };
  }, [h, n, seed]);
  return (<group position={p}>{D.st.map((s, i) => <mesh key={i} geometry={s.g} material={D.m} castShadow={wd.shadows} />)}
    {D.lv.map((l, i) => <group key={i} position={[l.x, l.y, l.z]} rotation={[0, l.yaw, 0]}><group rotation={[0, 0, l.pitch]} scale={[l.len, l.len * 0.36, 1]}><mesh geometry={D.lg} material={D.lm} castShadow={wd.shadows} /></group></group>)}</group>);
};

/** Rumpun bambu: ruas-ruas hijau kekuningan + daun ramping di ujung. */
export const Bambu: React.FC<{ p: V3; h?: number; n?: number; seed?: number; spread?: number }> = ({ p, h = 20, n = 12, seed = 1, spread = 0.12 }) => {
  useWind(); const wd = useWorld();
  const D = useMemo(() => {
    const R = rng(seed * 53 + 11), m = new THREE.MeshStandardMaterial({ color: "#a9b25c", roughness: 0.55, bumpScale: 1 });
    const culms = Array.from({ length: n }, () => { const a = R() * 6.28, d = R() * h * spread, hh = h * (0.75 + R() * 0.3), lean = (R() - 0.3) * h * 0.1; const base = new THREE.Vector3(Math.cos(a) * d, -0.1, Math.sin(a) * d), top = new THREE.Vector3(base.x + Math.cos(a) * lean, hh, base.z + Math.sin(a) * lean), nodes = 11 + Math.floor(R() * 4);
      return { g: tubeGeo([base, new THREE.Vector3(base.x + Math.cos(a) * lean * 0.3, hh * 0.5, base.z + Math.sin(a) * lean * 0.3), top], (t) => h * 0.0125 * (1 - t * 0.5) * (1 + 0.28 * Math.pow(Math.abs(Math.sin(t * nodes * 3.14)), 12)), 8, 56, 1, 5), top, hh }; });
    const lumps = culms.map((c) => ({ c: [c.top.x, c.top.y - h * 0.08, c.top.z] as V3, r: [h * 0.16, h * 0.16, h * 0.16] as V3, n: 26 }));
    return { m, culms, opts: { kind: "bamboo" as LeafKind, base: "#5f9a3c", lumps, size: [h * 0.09, h * 0.14] as [number, number], seed, shell: 0.6, amp: 0.05 } };
  }, [h, n, seed, spread]);
  return (<group position={p}>{D.culms.map((c, i) => <mesh key={i} geometry={c.g} material={D.m} castShadow={wd.shadows} />)}<Cards o={D.opts} deps={[h, n, seed, spread]} core={false} /></group>);
};

/** Semak/perdu. kind: small (daun kecil rapat), broad (daun lebar), flower (bunga kertas magenta), bamboo (daun ramping). r = jari-jari dasar. */
export const Semak: React.FC<{ p: V3; r?: number; hgt?: number; kind?: "small" | "broad" | "flower" | "bamboo" | "needle"; seed?: number; base?: string; n?: number }> = ({ p, r = 1.6, hgt, kind = "small", seed = 1, base, n = 90 }) => {
  useWind(); const hh = hgt ?? r * 0.85, b = base ?? (kind === "flower" ? "#3f8a38" : kind === "broad" ? "#3a8a3c" : "#4a9a3a");
  const opts = useMemo<CardOpts>(() => ({ kind: kind === "flower" ? "flower" : kind, base: b, lumps: [{ c: [0, hh * 0.5, 0], r: [r, hh * 0.55, r], n }, { c: [r * 0.55, hh * 0.38, r * 0.2], r: [r * 0.6, hh * 0.4, r * 0.55], n: Math.floor(n * 0.5) }, { c: [-r * 0.5, hh * 0.4, -r * 0.15], r: [r * 0.6, hh * 0.42, r * 0.55], n: Math.floor(n * 0.5) }], size: [r * 0.38, r * 0.62], seed, shell: 0.5, amp: 0.03 }), [r, hh, kind, seed, b, n]);
  return <Cards o={opts} p={p} deps={[r, hh, kind, seed, b, n]} />;
};

/** Pagar tanaman (hedge) terpangkas rapi: baris gumpalan daun + inti gelap. Sepanjang X lokal; rotY memutar. */
export const PagarTanaman: React.FC<{ p: V3; len?: number; h?: number; w?: number; rotY?: number; seed?: number; kind?: "small" | "flower" | "broad"; base?: string }> = ({ p, len = 12, h = 2.4, w = 1.6, rotY = 0, seed = 1, kind = "small", base }) => {
  useWind(); const wd = useWorld(), nL = Math.max(2, Math.round(len / (w * 0.9)));
  const opts = useMemo<CardOpts>(() => ({ kind: kind === "flower" ? "flower" : kind, base: base ?? "#3f8a38", lumps: Array.from({ length: nL }, (_, i) => ({ c: [(-len / 2) + (i + 0.5) * (len / nL), h * 0.5, 0] as V3, r: [len / nL * 0.62, h * 0.52, w * 0.55] as V3, n: 44 })), size: [h * 0.2, h * 0.32], seed, shell: 0.65, amp: 0.02 }), [len, h, w, seed, kind, base, nL]);
  return (<group position={p} rotation={[0, rotY, 0]}><mesh position={[0, h * 0.42, 0]} castShadow={wd.shadows}><boxGeometry args={[len, h * 0.8, w * 0.7]} /><meshStandardMaterial color="#1d4a24" roughness={1} /></mesh><Cards o={opts} deps={[len, h, w, seed, kind, base]} /></group>);
};

/** Padang rumput: rumpun rumput berkartu silang (2 bidang) tersebar di area XZ (di tengah p). */
export const Rumput: React.FC<{ p?: V3; area: [number, number]; n?: number; h?: number; seed?: number; base?: string; hole?: [number, number, number, number] }> = ({ p = [0, 0, 0], area, n = 400, h = 1.0, seed = 1, base = "#5a9a38", hole }) => {
  useWind(); const wd = useWorld();
  const mesh = useMemo(() => {
    const R = rng(seed * 61 + 17), mat = swayMat(new THREE.MeshStandardMaterial({ map: leafTex("tuft", base, seed % 4), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), 0.06), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(g, mat, n * 2), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
    for (let k = 0; k < n; k++) { let x = 0, z = 0, tries = 0; do { x = (R() - 0.5) * area[0]; z = (R() - 0.5) * area[1]; tries++; } while (hole && tries < 8 && x > hole[0] && x < hole[1] && z > hole[2] && z < hole[3]); const s = h * (0.55 + R() * 0.8), yaw = R() * 3.14, l = 0.7 + R() * 0.5; c.setRGB(l, l * (0.95 + R() * 0.1), l * 0.85);
      for (let j = 0; j < 2; j++, i++) { o.position.set(x, 0, z); o.rotation.set(0, yaw + j * 1.5708, 0); o.scale.set(s * 1.1, s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c); } }
    im.frustumCulled = false; return im;
  }, [n, area[0], area[1], h, seed, base, hole?.[0], hole?.[1], hole?.[2], hole?.[3]]); // eslint-disable-line react-hooks/exhaustive-deps
  mesh.receiveShadow = wd.shadows; return <group position={p}><primitive object={mesh} /></group>;
};

/** Tanaman dalam pot tanah liat (halaman/teras). */
export const TanamanPot: React.FC<{ p: V3; h?: number; kind?: "broad" | "small" | "flower" | "banana"; pot?: string; seed?: number }> = ({ p, h = 2.4, kind = "broad", pot = "#b5603a", seed = 1 }) => {
  useWind(); const wd = useWorld(), ph = h * 0.32, g = useMemo(() => { const c = new THREE.CylinderGeometry(ph * 0.62, ph * 0.46, ph, 20); return c; }, [ph]);
  const potTex = useMemo(() => realTex("plaster", pot, pot, seed + 5), [pot, seed]);
  const opts = useMemo<CardOpts>(() => ({ kind: kind === "banana" ? "broad" : kind, base: kind === "flower" ? "#3f8a38" : "#3f9040", lumps: [{ c: [0, ph + h * 0.32, 0], r: [h * 0.34, h * 0.32, h * 0.34], n: 46 }], size: [h * 0.2, h * 0.3], seed, shell: 0.5, amp: 0.03 }), [h, kind, seed, ph]);
  return (<group position={p}>
    <mesh position={[0, ph / 2, 0]} geometry={g} castShadow={wd.shadows} receiveShadow={wd.shadows}><meshStandardMaterial map={potTex.map} bumpMap={potTex.bump} bumpScale={1.5} color={pot} roughness={0.85} /></mesh>
    <mesh position={[0, ph, 0]}><cylinderGeometry args={[ph * 0.68, ph * 0.64, ph * 0.12, 20]} /><meshStandardMaterial color={pot} roughness={0.8} /></mesh>
    <mesh position={[0, ph + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[ph * 0.6, 16]} /><meshStandardMaterial color="#2c2118" roughness={1} /></mesh>
    <Cards o={opts} deps={[h, kind, seed, ph]} />
  </group>);
};
