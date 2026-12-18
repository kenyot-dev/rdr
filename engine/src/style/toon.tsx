import React, { useMemo } from "react";
import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { useThree } from "@react-three/fiber";
import { PUP_W, PUP_H, PUP_PX, PUP_PT } from "./puppet";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useWorld, SUN, shadeChar, rng } from "./world";
import { withMacro } from "./real-tex";
import { surfMatC } from "./real-ground";
export { SUN };

export const INK = "#0b0d1a";
export const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

/** material diorama bersama (cache): warna + kekasaran, dengan variasi/kotoran halus berbasis posisi dunia (kaki dinding lebih gelap) agar permukaan tidak "plastik polos". */
const dmCache = new Map<string, THREE.MeshStandardMaterial>();
export const dioMat = (color: string, rough: number, metal: number) => { const k = `${color}|${rough}|${metal}`; let m = dmCache.get(k); if (!m) { m = withMacro(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), { scale: 0.45, amp: 0.045, grime: 0.32 }); dmCache.set(k, m); } return m; };
// Toon box with thick ink outline (fat lines, width in px)
export const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; color: string; rot?: [number, number, number]; line?: number; opacity?: number }> = ({ p, s, color, rot = [0, 0, 0], line = 4 }) => {
  const { size } = useThree();
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const edges = useMemo(() => { const g = new LineSegmentsGeometry(); g.setPositions(new THREE.EdgesGeometry(geo).attributes.position.array as Float32Array); return g; }, [geo]);
  const mat = useMemo(() => new LineMaterial({ color: new THREE.Color(INK).getHex(), linewidth: line, resolution: new THREE.Vector2(size.width, size.height) }), [size, line]);
  const seg = useMemo(() => new LineSegments2(edges, mat), [edges, mat]);
  const wd = useWorld(), rgeo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(0.05, Math.min(s[0], s[1], s[2]) * 0.18)), [s[0], s[1], s[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  if (wd.style === "diorama") return <group position={p} rotation={rot}><mesh geometry={rgeo} castShadow={wd.shadows} receiveShadow={false}><primitive object={dioMat(color, 0.72, 0.03)} attach="material" /></mesh></group>;
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geo}><meshToonMaterial color={color} gradientMap={ramp} /></mesh>
      <primitive object={seg} />
    </group>
  );
};

// Tiled brick wall as one plane with canvas texture (grout lines in ink)
export const BrickWall: React.FC<{ p: [number, number, number]; rot?: [number, number, number]; s: [number, number]; a: string; b: string; repeat?: [number, number] }> = ({ p, rot = [0, 0, 0], s, a, b, repeat = [6, 10] }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { g.fillStyle = (r + k) % 2 ? a : b; g.fillRect(k * 128 + (r % 2) * 64, r * 64, 128, 64); }
    g.strokeStyle = INK; g.lineWidth = 5; for (let r = 0; r <= 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const x = k * 128 + (r % 2) * 64; g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [a, b, repeat]);
  return <mesh position={p} rotation={rot}><planeGeometry args={s} /><meshBasicMaterial map={tex} /></mesh>;
};

// Generic canvas-textured plane (text signs, charts, calendars); redrawn every frame
export const CanvasPlane: React.FC<{ p: [number, number, number]; s: [number, number]; rot?: [number, number, number]; px?: [number, number]; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void; face?: boolean; frame?: string; additive?: boolean }> = ({ p, s, rot = [0, 0, 0], px = [512, 512], draw, face, frame, additive }) => {
  const { camera } = useThree();
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = px[0]; cv.height = px[1]; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return { cv, tex }; }, []);
  draw(cv.getContext("2d")!, px[0], px[1]); tex.needsUpdate = true;
  const ref = React.useRef<THREE.Group>(null);
  React.useLayoutEffect(() => { if (face && ref.current) ref.current.quaternion.copy(camera.quaternion); });
  return (<group ref={ref} position={p} rotation={rot}>
    <mesh><planeGeometry args={s} /><meshBasicMaterial map={tex} transparent alphaTest={additive ? 0 : 0.02} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} depthWrite={!additive} /></mesh>
    {frame ? <Box p={[0, 0, -0.03]} s={[s[0] + 0.12, s[1] + 0.12, 0.05]} color={frame} line={4} /> : null}
  </group>);
};

// Upright (yaw-only) billboard: never tilts with camera pitch, so feet stay on the floor
/** yaw = arah hadap tokoh di dunia (0 = menghadap +z / kamera default; π = membelakangi). draw menerima rel = sudut kamera relatif terhadap arah hadap (0 = dari depan, π = dari belakang). Tanpa yaw -> selalu dari depan. */
export const Billboard: React.FC<{ p: [number, number, number]; h: number; yaw?: number; cast?: number; draw: (c: CanvasRenderingContext2D, W: number, H: number, rel: number) => void }> = ({ p, h, yaw, cast = 0, draw }) => {
  const { camera } = useThree();
  const W = PUP_W + 2 * PUP_PX, H = PUP_H + PUP_PT; // satu sumber kebenaran di puppet.ts: margin untuk tangan terangkat/terentang
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, tex }; }, []);
  const wd = useWorld(), tmp = useMemo(() => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; }, [W, H]);
  const th0 = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]), rel = yaw === undefined ? 0 : th0 - yaw;
  draw(cv.getContext("2d")!, W, H, rel); if (wd.style === "diorama") shadeChar(cv.getContext("2d")!, W, H, th0, wd.mood, tmp, PUP_W * 0.36); tex.needsUpdate = true;
  const ref = React.useRef<THREE.Group>(null), shRef = React.useRef<THREE.Mesh>(null);
  const qw = h * W / PUP_H, qh = h * H / PUP_H, foot = p[1] - 0.017 * h;
  React.useLayoutEffect(() => {
    const th = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]);
    if (ref.current) ref.current.rotation.y = th;
    if (shRef.current) { // bayangan siluet: kuadran billboard diproyeksikan ke lantai searah SUN (X = sumbu kanan kamera, Y = arah bayangan * len, Z = normal lantai)
      const n = Math.hypot(SUN.dx, SUN.dz), yx = SUN.dx / n * SUN.len, yz = SUN.dz / n * SUN.len;
      shRef.current.matrixAutoUpdate = false; shRef.current.matrix.set(Math.cos(th), yx, 0, p[0], 0, 0, 1, foot + 0.025, -Math.sin(th), yz, 0, p[2], 0, 0, 0, 1); shRef.current.matrixWorldNeedsUpdate = true;
    }
  });
  const shGeo = useMemo(() => { const g = new THREE.PlaneGeometry(qw, qh); g.translate(0, qh / 2, 0); return g; }, [qw, qh]);
  return (<>
    {cast > 0 ? <mesh ref={shRef} geometry={shGeo} frustumCulled={false} renderOrder={-1}><meshBasicMaterial map={tex} color="#05060f" transparent opacity={cast} alphaTest={0.02} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} /></mesh> : null}
    <group ref={ref} position={[p[0], p[1] + h * (H / (2 * PUP_H) - 0.017), p[2]]}><mesh><planeGeometry args={[qw, qh]} /><meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} /></mesh></group>
  </>);
};

// soft contact shadow on the floor
export const Shadow: React.FC<{ p: [number, number, number]; r: number; o?: number }> = ({ p, r, o = 0.45 }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62); rg.addColorStop(0, `rgba(0,0,0,${o})`); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; }, [o]);
  return <mesh position={[p[0], p[1] + 0.02, p[2]]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[r * 2, r * 1.2]} /><meshBasicMaterial map={tex} transparent depthWrite={false} /></mesh>;
};

export const Ball: React.FC<{ p: [number, number, number]; r: number; color: string; s?: [number, number, number]; ink?: number }> = ({ p, r, color, s = [1, 1, 1], ink = 0.07 }) => {
  const wd = useWorld();
  if (wd.style === "diorama") return <group position={p} scale={s}><mesh castShadow={wd.shadows} receiveShadow={wd.shadows}><sphereGeometry args={[r, 32, 24]} /><primitive object={dioMat(color, 0.55, 0.02)} attach="material" /></mesh></group>;
  return (
    <group position={p} scale={s}>
      <mesh><sphereGeometry args={[r, 20, 16]} /><meshToonMaterial color={color} gradientMap={ramp} /></mesh>
      <mesh><sphereGeometry args={[r + ink, 20, 16]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    </group>
  );
};
export const Cyl: React.FC<{ p: [number, number, number]; rt: number; rb?: number; h: number; color: string; line?: number; rot?: [number, number, number] }> = ({ p, rt, rb, h, color, line = 3, rot = [0, 0, 0] }) => {
  const { size } = useThree();
  const geo = useMemo(() => new THREE.CylinderGeometry(rt, rb ?? rt, h, 20), [rt, rb, h]);
  const edges = useMemo(() => { const g = new LineSegmentsGeometry(); g.setPositions(new THREE.EdgesGeometry(geo, 35).attributes.position.array as Float32Array); return g; }, [geo]);
  const mat = useMemo(() => new LineMaterial({ color: new THREE.Color(INK).getHex(), linewidth: line, resolution: new THREE.Vector2(size.width, size.height) }), [size, line]);
  const seg = useMemo(() => new LineSegments2(edges, mat), [edges, mat]);
  const wd = useWorld();
  if (wd.style === "diorama") return <group position={p} rotation={rot}><mesh geometry={geo} castShadow={wd.shadows} receiveShadow={wd.shadows}><primitive object={dioMat(color, 0.62, 0.05)} attach="material" /></mesh></group>;
  return <group position={p} rotation={rot}><mesh geometry={geo}><meshToonMaterial color={color} gradientMap={ramp} /></mesh><primitive object={seg} /></group>;
};

type Kind = "brick" | "wood" | "plain" | "plank" | "tile" | "carpet" | "marble";
const texCache = new Map<string, THREE.CanvasTexture>();
export function patternTex(kind: Kind, a: string, b: string, rep: [number, number], soft = false) {
  const key = [kind, a, b, rep.join(","), soft ? "s" : "t"].join("|"); const hit = texCache.get(key); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); const LN = soft ? "rgba(28,18,10,0.42)" : INK; g.strokeStyle = LN; g.lineWidth = soft ? 3 : 5;
  if (kind === "brick") { for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { g.fillStyle = (r + k) % 2 ? a : b; g.fillRect(k * 128 + (r % 2) * 64, r * 64, 128, 64); } for (let r = 0; r <= 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); } for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const x = k * 128 + (r % 2) * 64; g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  if (kind === "wood") { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(k * 64, 0, 64, 256); g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 3; for (let y = 10; y < 256; y += 34) { g.beginPath(); g.moveTo(k * 64 + 8, y + (k * 7) % 11); g.bezierCurveTo(k * 64 + 24, y - 8, k * 64 + 40, y + 10, k * 64 + 58, y); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); } }
  if (kind === "plank") { for (let r = 0; r < 4; r++) { g.fillStyle = r % 2 ? a : b; g.fillRect(0, r * 64, 256, 64); g.strokeStyle = "rgba(0,0,0,.16)"; g.lineWidth = 3; for (let x = 8; x < 256; x += 46) { g.beginPath(); g.moveTo(x, r * 64 + 14); g.bezierCurveTo(x + 14, r * 64 + 8, x + 24, r * 64 + 26, x + 38, r * 64 + 20); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); g.beginPath(); const x = (r * 90) % 256; g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  if (kind === "tile" || kind === "marble") { g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = kind === "marble" ? "rgba(0,0,0,.35)" : LN; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }
  if (kind === "carpet") { g.fillStyle = b; for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) if (((x + y) / 64) % 2 === 0) g.fillRect(x, y, 64, 64); g.strokeStyle = "rgba(0,0,30,.35)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); }
  if (soft) { const R = rng(kind.length * 977 + a.length * 31 + b.length); for (let i = 0; i < 3500; i++) { g.fillStyle = R() < 0.5 ? "rgba(0,0,0,0.028)" : "rgba(255,255,255,0.026)"; g.fillRect(R() * 256, R() * 256, 1 + R(), 1 + R()); } } // butiran halus (deterministik)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t;
}
// Textured plane, repeat computed from world size (unit = world units per texture tile)
export const Surface: React.FC<{ p: [number, number, number]; s: [number, number]; rot?: [number, number, number]; kind: Kind; a: string; b: string; unit?: number }> = ({ p, s, rot = [0, 0, 0], kind, a, b, unit = 1.6 }) => {
  const wd = useWorld(), dio = wd.style === "diorama";
  const tex = patternTex(kind, a, b, [s[0] / unit, s[1] / unit], dio);
  if (dio) { // v24: tekstur realistis (bump + variasi + kotoran) menggantikan pola kartun; ukuran ubin dijaga sama dengan versi lama
    const K = { brick: ["brickReal", unit * 2, 0.9, 1.6], wood: ["woodPlank", unit * 1.5, 0.6, 1.2], plank: ["woodPlank", unit * 1.5, 0.5, 1.2], tile: ["tileFloor", unit * 2, 0.32, 0.8], marble: ["marble", unit * 3, 0.3, 0.3], carpet: ["carpetReal", unit * 0.8, 1, 1.4], plain: ["plaster", 4, 0.92, 0.8] }[kind] as [any, number, number, number];
    const m = surfMatC(K[0], a, kind === "plain" || kind === "carpet" ? (b === a ? a : b) : b, [s[0] / K[1], s[1] / K[1]], { seed: kind.length + a.length, rough: K[2], bump: K[3], macro: { scale: 0.07, amp: kind === "tile" || kind === "marble" ? 0.06 : 0.1, grime: 0.7 } });
    return <mesh position={p} rotation={rot} receiveShadow={wd.shadows && !!rot && Math.abs(Math.abs(rot[0]) - Math.PI / 2) < 0.3 && Math.abs(rot[1]) < 0.3} material={m}><planeGeometry args={s} /></mesh>; // v27: hanya lantai (horizontal) menerima bayangan; dinding vertikal TIDAK (anti kedip disko)
  }
  return <mesh position={p} rotation={rot}><planeGeometry args={s} /><meshBasicMaterial map={tex} /></mesh>;
};
