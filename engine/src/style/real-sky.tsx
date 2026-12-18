// real-sky.tsx (v24) — LANGIT, AWAN, MATAHARI, KABUT UDARA, CAKRAWALA, PANTULAN LINGKUNGAN.
//  <SkyDome mood weather />   kubah langit shader: gradasi atmosfer, cakram matahari/bulan, awan kumulus berlapis (fbm, bergeser pelan, bayangan-diri ke arah matahari), awan tipis tinggi, bintang malam.
//  <Horizon mood kind />      siluet jauh berlapis (gunung/gunung api, garis pohon, kampung/kota) berkabut -> kedalaman.
//  <SkyFog mood />            kabut jarak selaras warna cakrawala (latar jauh memudar ke langit, tanpa "tepi dunia").
//  <SkyEnv mood />            peta lingkungan (PMREM dari langit yang sama) -> permukaan mengkilap memantulkan langit.
//  <Langit mood weather />    paket: SkyDome + Horizon + SkyFog + SkyEnv sekaligus (dipakai otomatis oleh <Scene> pada gaya realistis).
// weather: "clear" | "cloudy" | "overcast" | "storm" (menimpa cover bawaan mood). Mood: warm | cool | night | dusk | tense (sama dengan CineLights/Diorama).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { Mood, SUN, rng, useWorld } from "./world";

export type Weather = "clear" | "cloudy" | "overcast" | "storm";
type SkyCfg = { zen: string; hor: string; gnd: string; sun: string; lit: string; shade: string; cover: number; elev: number; haze: number; stars: number; dark: number; sunBoost: number };
export const SKY: Record<Mood, SkyCfg> = {
  warm:  { zen: "#1f64cc", hor: "#a6cdf0", gnd: "#9aa890", sun: "#fff0cc", lit: "#ffffff", shade: "#8fa6c8", cover: 0.5,  elev: 0.82, haze: 1.5, stars: 0,   dark: 0,    sunBoost: 1.0 },
  cool:  { zen: "#4f86cf", hor: "#c3dbee", gnd: "#8fa0b0", sun: "#eef4ff", lit: "#f3f7fb", shade: "#8fa1b8", cover: 0.62, elev: 0.95, haze: 1.6, stars: 0,   dark: 0.05, sunBoost: 0.5 },
  dusk:  { zen: "#34478f", hor: "#ffb37e", gnd: "#6a4f5e", sun: "#ff9d55", lit: "#ffd0a4", shade: "#7a5584", cover: 0.55, elev: 0.14, haze: 1.1, stars: 0.1, dark: 0.1,  sunBoost: 1.6 },
  night: { zen: "#050921", hor: "#18234d", gnd: "#0a0e24", sun: "#cdd8ff", lit: "#5b6ca8", shade: "#151c40", cover: 0.38, elev: 0.62, haze: 1.3, stars: 1,   dark: 0.4,  sunBoost: 0.7 },
  tense: { zen: "#3f4b5e", hor: "#9aa3ae", gnd: "#59606b", sun: "#e6dccb", lit: "#a9b1bc", shade: "#454d5a", cover: 0.82, elev: 0.7,  haze: 1.9, stars: 0,   dark: 0.35, sunBoost: 0.3 },
};
const WEATHER_COVER: Record<Weather, number | null> = { clear: 0.26, cloudy: null, overcast: 0.92, storm: 0.97 };
/** arah ke matahari/bulan (satuan): horizontal = arah key light di world.ts (-SUN), tinggi dari mood. */
export const sunDir = (mood: Mood): THREE.Vector3 => { const n = Math.hypot(SUN.dx, SUN.dz), e = SKY[mood].elev; return new THREE.Vector3((-SUN.dx / n) * Math.cos(e), Math.sin(e), (-SUN.dz / n) * Math.cos(e)).normalize(); };
/** mood terakhir yang dipakai CineLights/Diorama pada render ini -> <Langit> yang dirender SETELAH isi scene ikut selaras tanpa edit video lama. */
/** penanda per-adegan (diisi saat render anak, dibaca DuniaReal yang dirender SESUDAH anak): indoor = ada <Ruang>, outdoor = ada set luar */
export const sceneFlags = { indoor: false, outdoor: false };
export const moodStore = { mood: "warm" as Mood };
export const horizonColor = (mood: Mood, weather?: Weather) => { const c = new THREE.Color(SKY[mood].hor); if (weather === "storm" || weather === "overcast") c.lerp(new THREE.Color("#8d96a1"), weather === "storm" ? 0.55 : 0.35); return c; };

const VS = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; gl_Position.z = gl_Position.w; }`;
const FS = `
uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGnd; uniform vec3 uSun; uniform vec3 uSunDir; uniform vec3 uLit; uniform vec3 uShade;
uniform float uTime; uniform float uCover; uniform float uHaze; uniform float uStars; uniform float uDark; uniform float uSunBoost;
varying vec3 vDir;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.07 + vec2(1.7, 9.2); a *= 0.5; } return s; }
float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * vn(p); p = p * 2.1 + vec2(3.1, 1.3); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  float up = clamp(y, 0.0, 1.0);
  vec3 col = mix(uHor, uZen, pow(smoothstep(0.0, 0.8, up), 0.62));
  col = mix(col, uHor, 0.2 * exp(-up * 9.0));
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSun * (pow(sd, 6.0) * 0.18 + pow(sd, 48.0) * 0.35) * uSunBoost;
  float disc = smoothstep(0.9993, 0.9997, sd);
  if (y < 0.0) col = mix(uHor, uGnd, smoothstep(0.0, -0.18, y));
  // bintang (malam)
  if (uStars > 0.01 && y > 0.02) { vec2 sp = d.xz / (y + 0.35) * 70.0; vec2 ci = floor(sp), cf = fract(sp) - 0.5; float r = h21(ci); float tw = 0.65 + 0.35 * sin(uTime * 2.0 + r * 40.0); float st = step(0.965, r) * smoothstep(0.22, 0.0, length(cf - (vec2(h21(ci + 7.0), h21(ci + 3.0)) - 0.5) * 0.5)) * tw; col += vec3(0.85, 0.9, 1.0) * st * uStars * smoothstep(0.02, 0.25, y); }
  // awan
  if (y > 0.0) {
    vec2 uv = d.xz / (y + 0.22); vec2 wind = vec2(uTime * 0.010, uTime * 0.004);
    float cov = uCover;
    float base = fbm(uv * 0.42 + wind);
    float lo = 1.0 - cov;
    float mask = smoothstep(lo, lo + 0.22, base);
    float det = fbm(uv * 1.5 + wind * 2.0 + 7.3);
    float dens = clamp(mask * smoothstep(0.12, 0.62, base * 0.55 + det * 0.62), 0.0, 1.0);
    // bayangan-diri: contoh kerapatan ke arah matahari
    vec2 sdir = normalize(uSunDir.xz + vec2(1e-4)) * 0.16;
    float b2 = fbm((uv + sdir) * 0.42 + wind); float m2 = smoothstep(lo, lo + 0.22, b2);
    float lit = clamp(1.0 - (m2 * 0.85 - (1.0 - dens) * 0.2) + 0.12 + dens * 0.0, 0.0, 1.0);
    lit = mix(lit, 1.0, clamp((1.0 - dens) * 1.6, 0.0, 1.0) * 0.6); // tepi tipis lebih terang (silver lining)
    vec3 cc = mix(uShade, uLit, lit);
    cc += uSun * pow(sd, 5.0) * 0.5 * (1.0 - dens * 0.6) * uSunBoost;
    cc *= 1.0 - uDark * (0.35 + 0.65 * dens);
    float fade = smoothstep(0.0, 0.07, y);
    col = mix(col, cc, dens * fade * 0.96);
    // awan tipis tinggi (cirrus)
    float ci = fbm3(vec2(uv.x * 0.25 + uTime * 0.004, uv.y * 1.6) + 20.0);
    float cirr = smoothstep(0.55, 0.85, ci) * 0.38 * smoothstep(0.05, 0.4, y) * (1.0 - dens) * (1.0 - uStars * 0.6);
    col = mix(col, uLit * (0.9 + 0.1 * lit), cirr);
  }
  col = mix(col, uHor, exp(-max(y, 0.0) * 22.0 * uHaze * 0.35) * 0.3);
  col += uSun * disc * 3.0 * uSunBoost * (1.0 - clamp(uCover - 0.45, 0.0, 0.5));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function skyMaterial(mood: Mood, weather?: Weather, cover?: number) {
  const c = SKY[mood], wc = weather ? WEATHER_COVER[weather] : null, cv = cover ?? wc ?? c.cover, storm = weather === "storm" ? 0.35 : weather === "overcast" ? 0.12 : 0;
  const col = (h: string) => new THREE.Color(h);
  const hor = horizonColor(mood, weather), zen = col(c.zen).lerp(col("#4d5764"), weather === "storm" ? 0.6 : weather === "overcast" ? 0.4 : 0), shade = col(c.shade);
  return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: {
    uZen: { value: zen }, uHor: { value: hor }, uGnd: { value: col(c.gnd) }, uSun: { value: col(c.sun) }, uSunDir: { value: sunDir(mood) }, uLit: { value: col(c.lit) }, uShade: { value: shade },
    uTime: { value: 0 }, uCover: { value: cv }, uHaze: { value: c.haze }, uStars: { value: c.stars }, uDark: { value: Math.min(0.7, c.dark + storm) }, uSunBoost: { value: c.sunBoost } } });
}

const useMood = (mood?: Mood): Mood => { const w = useWorld(); return mood ?? moodStore.mood ?? w.mood; };
/** kubah langit mengikuti kamera (jarak tak hingga). Letakkan di dalam <ThreeCanvas>/<Scene>. t = detik (geser awan); default dari frame Remotion. */
export const SkyDome: React.FC<{ mood?: Mood; weather?: Weather; cover?: number; t?: number }> = ({ mood: m0, weather, cover, t }) => {
  const mood = useMood(m0), f = useCurrentFrame(), { camera } = useThree(), ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => skyMaterial(mood, weather, cover), [mood, weather, cover]);
  mat.uniforms.uTime.value = (t ?? f / 30) + 40;
  useLayoutEffect(() => { if (ref.current) ref.current.position.copy(camera.position); });
  return <mesh ref={ref} material={mat} renderOrder={-100} frustumCulled={false}><sphereGeometry args={[100, 40, 24]} /></mesh>;
};

/** kabut jarak: warna = cakrawala langit. near/far dalam satuan dunia. Menimpa <Atmos> lama (dipasang paling akhir). */
export const SkyFog: React.FC<{ mood?: Mood; weather?: Weather; near?: number; far?: number }> = ({ mood: m0, weather, near = 38, far = 150 }) => {
  const mood = useMood(m0), { scene } = useThree();
  useLayoutEffect(() => { scene.fog = new THREE.Fog(horizonColor(mood, weather), near, far); scene.background = horizonColor(mood, weather); return () => { scene.fog = null; }; }, [scene, mood, weather, near, far]);
  return null;
};

/** peta lingkungan dari langit yang sama (PMREM, dibuat sekali per mood). strength 0..1. */
export const SkyEnv: React.FC<{ mood?: Mood; weather?: Weather; strength?: number }> = ({ mood: m0, weather, strength = 0.55 }) => {
  const mood = useMood(m0), { gl, scene } = useThree();
  const env = useMemo(() => {
    const s = new THREE.Scene(), mat = skyMaterial(mood, weather); mat.uniforms.uTime.value = 40; s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat));
    const pm = new THREE.PMREMGenerator(gl); const rt = pm.fromScene(s, 0.02, 0.1, 150); pm.dispose(); return rt.texture;
  }, [gl, mood, weather]);
  useLayoutEffect(() => { scene.environment = env; scene.environmentIntensity = strength; return () => { scene.environment = null; }; }, [scene, env, strength]);
  return null;
};

/** siluet cakrawala berlapis. kind: "kampung" (pohon kelapa + atap), "kota" (gedung rendah), "sawah" (hamparan + gunung), "pantai" (laut + awan rendah). */
const horizonCache = new Map<string, THREE.CanvasTexture>();
function horizonTex(layer: "gunung" | "pohon" | "kampung" | "kota", seed: number) {
  const key = `${layer}|${seed}`, hit = horizonCache.get(key); if (hit) return hit;
  const W = 2048, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; const R = rng(seed * 977 + layer.length * 13);
  const wrap = (fn: (dx: number) => void) => { fn(0); fn(-W); fn(W); };
  const grad = (top: string, bot: string) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; };
  if (layer === "gunung") {
    grad("#ffffff", "#d8d8e0"); g.beginPath(); g.moveTo(0, H);
    const hh = (x: number) => { let h = 0.36 + 0.08 * Math.sin((x / W) * 6.283 * 3 + 1.2) + 0.05 * Math.sin((x / W) * 6.283 * 7 + 0.4) + 0.03 * Math.sin((x / W) * 6.283 * 17); const d1 = Math.abs(x - 0.62 * W) / W; if (d1 < 0.12) h += (0.12 - d1) * 2.6; const d2 = Math.abs(x - 0.18 * W) / W; if (d2 < 0.08) h += (0.08 - d2) * 1.8; return h; };
    for (let x = 0; x <= W; x += 4) g.lineTo(x, H * (1 - hh(x))); g.lineTo(W, H); g.fill();
  } else if (layer === "pohon") { // garis pohon rapat: gumpalan tajuk berbagai ukuran + beberapa kelapa; tepi atas bergelombang, tanpa pita datar
    for (let pass = 0; pass < 3; pass++) { grad(pass === 2 ? "#ffffff" : pass ? "#dfe1e8" : "#c3c6d0", pass === 2 ? "#c9ccd6" : "#a4a9b6"); for (let i = 0; i < 150; i++) { const x = R() * W, r = 12 + R() * 30 - pass * 4, y = H - 18 - R() * (70 - pass * 18); wrap((dx) => { g.beginPath(); g.arc(x + dx, y, r, 0, 7); g.fill(); }); } }
    for (let i = 0; i < 30; i++) { const x = R() * W, h = 90 + R() * 60; wrap((dx) => { g.strokeStyle = "#cdd0d8"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + dx, H); g.quadraticCurveTo(x + dx + 8, H - h * 0.5, x + dx + 3, H - h); g.stroke(); g.fillStyle = "#d4d7de"; for (let k = 0; k < 8; k++) { const an = -Math.PI + (k / 7) * Math.PI; g.beginPath(); g.ellipse(x + dx + 3 + Math.cos(an) * 20, H - h + Math.sin(an) * 9 + 4, 22, 3.4, an * 0.5, 0, 7); g.fill(); } }); }
  } else if (layer === "kampung") {
    grad("#d4d6dc", "#a3a8b4"); for (let i = 0; i < 70; i++) { const x = R() * W, w = 30 + R() * 46, h = 24 + R() * 34, y = H - h; wrap((dx) => { g.fillRect(x + dx, y + 10, w, h); g.beginPath(); g.moveTo(x + dx - 6, y + 12); g.lineTo(x + dx + w / 2, y - 12 - R() * 6); g.lineTo(x + dx + w + 6, y + 12); g.fill(); }); }
    for (let i = 0; i < 90; i++) { const x = R() * W, r = 14 + R() * 20; wrap((dx) => { g.beginPath(); g.arc(x + dx, H - 30 - R() * 26, r, 0, 7); g.fill(); }); }
  } else { // kota
    grad("#d0d3dc", "#a0a5b4"); for (let i = 0; i < 90; i++) { const x = R() * W, w = 24 + R() * 54, h = 40 + R() * 150 * (R() < 0.25 ? 1.6 : 0.7); wrap((dx) => { g.fillRect(x + dx, H - h, w, h); }); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = layer === "pohon" ? 3 : layer === "gunung" ? 1 : 2; t.anisotropy = 4; horizonCache.set(key, t); return t;
}
export const Horizon: React.FC<{ mood?: Mood; weather?: Weather; kind?: "kampung" | "kota" | "sawah" | "pantai" | "none"; seed?: number }> = ({ mood: m0, weather, kind = "kampung", seed = 1 }) => {
  const mood = useMood(m0), { camera } = useThree(), ref = useRef<THREE.Group>(null);
  const hor = horizonColor(mood, weather), night = mood === "night";
  const deep = useMemo(() => { const d = new THREE.Color(SKY[mood].zen).multiplyScalar(night ? 0.9 : 0.55); return d; }, [mood, night]);
  useLayoutEffect(() => { if (ref.current) { ref.current.position.x = camera.position.x; ref.current.position.z = camera.position.z; } });
  if (kind === "none") return null;
  const layers: { tex: THREE.CanvasTexture; r: number; h: number; haze: number; y: number }[] = [];
  layers.push({ tex: horizonTex("gunung", seed), r: 135, h: 46, haze: 0.86, y: -2 });
  if (kind === "kota") layers.push({ tex: horizonTex("kota", seed), r: 112, h: 36, haze: 0.74, y: -2 });
  if (kind === "kampung") layers.push({ tex: horizonTex("kampung", seed), r: 108, h: 30, haze: 0.72, y: -2 });
  layers.push({ tex: horizonTex("pohon", seed + 3), r: 94, h: 26, haze: 0.5, y: -1.5 });
  return (<group ref={ref}>{layers.map((L, i) => { const base = hor.clone().lerp(deep, 1 - L.haze).multiplyScalar(night ? 1.2 : 1), isTree = i === layers.length - 1, col = isTree ? base.clone().lerp(new THREE.Color("#3f6a38").multiply(hor.clone().multiplyScalar(1.15)), 0.62) : base; return (
    <mesh key={i} position={[0, L.h / 2 + L.y, 0]} renderOrder={-90 + i} frustumCulled={false}><cylinderGeometry args={[L.r, L.r, L.h, 64, 1, true]} /><meshBasicMaterial map={L.tex} color={col} transparent side={THREE.BackSide} depthWrite={false} fog={false} /></mesh>); })}</group>);
};

/** Paket langit lengkap. env=false mematikan pantulan; horizon: lihat Horizon. */
export const Langit: React.FC<{ mood?: Mood; weather?: Weather; horizon?: "kampung" | "kota" | "sawah" | "pantai" | "none"; env?: boolean; fog?: boolean; fogNear?: number; fogFar?: number; t?: number; seed?: number }> = ({ mood, weather, horizon = "kampung", env = true, fog = true, fogNear, fogFar, t, seed }) => (<>
  <SkyDome mood={mood} weather={weather} t={t} /><Horizon mood={mood} weather={weather} kind={horizon} seed={seed} />
  {env ? <SkyEnv mood={mood} weather={weather} /> : null}{fog ? <SkyFog mood={mood} weather={weather} near={fogNear} far={fogFar} /> : null}
</>);

/** Kawanan burung terbang jauh di langit (siang/senja). Deterministik dari t (detik). n = jumlah burung. */
export const Burung: React.FC<{ t?: number; n?: number; seed?: number }> = ({ t = 0, n = 7, seed = 3 }) => {
  const R = useMemo(() => { const r = rng(seed * 17 + 5); return Array.from({ length: n }, (_, i) => ({ x0: -60 + r() * 120, y: 24 + r() * 22, z: -110 - r() * 50, v: 3 + r() * 2.5, ph: r() * 6.28, sc: 2.6 + r() * 1.6, dir: i % 3 === 0 ? -1 : 1 })); }, [n, seed]);
  const mood = useMood(undefined);
  const wing = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 2.2, 0.5, 0.3, 1.6, 0, -0.5]), 3)); g.computeVertexNormals(); return g; }, []);
  const col = mood === "dusk" ? "#2a1e2a" : "#262b33";
  if (mood === "night") return null;
  return (<group>{R.map((b, i) => { const x = ((b.x0 + b.dir * b.v * t + 80) % 160 + 160) % 160 - 80, fl = Math.sin(t * 9 + b.ph) * 0.55; return (<group key={i} position={[x, b.y + Math.sin(t * 0.6 + b.ph) * 1.5, b.z]} scale={[b.sc * b.dir, b.sc, b.sc]}>
    <mesh geometry={wing} rotation={[0, 0, fl]}><meshBasicMaterial color={col} side={THREE.DoubleSide} fog={false} /></mesh>
    <mesh geometry={wing} rotation={[0, Math.PI, -fl]}><meshBasicMaterial color={col} side={THREE.DoubleSide} fog={false} /></mesh>
  </group>); })}</group>);
};
