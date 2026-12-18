// cine.tsx (v22) — cahaya & lensa sinematik. Semua opsional; yang berat (Dof) hanya dipakai di close-up.
//  <CineLights mood="warm|cool|night|dusk|tense" />  pengganti <Lights/>: key hangat + rim dingin dari belakang + pantulan lantai + ambient langit/tanah.
//  <Atmos color near far />                          kabut jarak: latar jauh memudar ke warna langit (kedalaman + kesan "buram" murah).
//  <Dof focus={jarakFokus} range blur on />          DEPTH OF FIELD sungguhan (blur latar/depan di luar fokus). Letakkan di dalam <ThreeCanvas>. terukur +0,7-1,5 dtk/frame di CPU 720x1280 -> pakai hanya di shot close-up.
//  <Cine .../>  (overlay HTML, di luar canvas)       vignette, split-tone, glow lembut, grain halus.
import { moodStore, SKY } from "./real-sky";
import React, { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { LIGHT, SUN, WorldCtx, Mood, useWorld } from "./world";

const L = LIGHT;
export const CineLights: React.FC<{ mood?: Mood; keyPos?: [number, number, number] }> = ({ mood = "warm", keyPos }) => {
  if (useWorld().style === "diorama") return <DioramaLights mood={mood} />;   // konteks diorama: cahaya fisik
  const c = L[mood]; const kp = keyPos ?? [-SUN.dx * 9, 8, -SUN.dz * 9];   // arah key = kebalikan arah bayangan (toon.tsx SUN)
  return (<>
    <hemisphereLight args={[c.sky, c.gnd, c.hi]} />
    <directionalLight position={kp} intensity={c.ki} color={c.key} />
    <directionalLight position={[-6, 4, -7]} intensity={c.ri} color={c.rim} />
    <directionalLight position={[2, -2, 6]} intensity={0.28} color={c.fill} />
  </>);
};
export const Atmos: React.FC<{ color: string; near?: number; far?: number }> = ({ color, near = 22, far = 70 }) => <fog attach="fog" args={[color, near, far]} />;

const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const FS = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 texel; uniform float near; uniform float far; uniform float focus; uniform float range; uniform float maxBlur; varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * near * far) / (far + near - z * (far - near)); }
float coc(vec2 uv){ float z = lin(texture2D(tDepth, uv).r); return clamp((abs(z - focus) - range) / max(focus * 0.6, 0.001), 0.0, 1.0) * maxBlur; }
void main(){
  float c0 = coc(vUv); vec4 acc = texture2D(tColor, vUv); float wsum = 1.0;
  if (c0 > 0.35) {
    for (int i = 0; i < 28; i++) {
      float fi = float(i) + 0.5; float r = sqrt(fi / 28.0) * c0; float a = fi * 2.399963;
      vec2 o = vec2(cos(a), sin(a)) * r * texel; vec2 uv = vUv + o;
      float cs = coc(uv); float w = (cs >= r * 0.7) ? 1.0 : 0.12;   // piksel tajam di dekat fokus tidak "bocor" ke latar buram
      acc += texture2D(tColor, uv) * w; wsum += w;
    }
    acc /= wsum;
  }
  gl_FragColor = vec4(acc.rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const Dof: React.FC<{ focus: number; range?: number; blur?: number; on?: boolean }> = ({ focus, range = 1.2, blur = 9, on = true }) => {
  const { gl, size } = useThree(); const dpr = gl.getPixelRatio(); const W = Math.max(2, Math.round(size.width * dpr)), H = Math.max(2, Math.round(size.height * dpr));
  const { rt, quad, mat } = useMemo(() => {
    const dt = new THREE.DepthTexture(W, H); dt.type = THREE.UnsignedIntType;
    const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: dt, colorSpace: THREE.LinearSRGBColorSpace });
    const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false, uniforms: { tColor: { value: rt.texture }, tDepth: { value: dt }, texel: { value: new THREE.Vector2(1 / W, 1 / H) }, near: { value: 0.1 }, far: { value: 160 }, focus: { value: focus }, range: { value: range }, maxBlur: { value: blur } } });
    return { rt, quad: new FullScreenQuad(mat), mat };
  }, [W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ gl, scene, camera }) => {
    if (!on) { gl.render(scene, camera); return; }
    const cam = camera as THREE.PerspectiveCamera; mat.uniforms.near.value = cam.near; mat.uniforms.far.value = cam.far; mat.uniforms.focus.value = focus; mat.uniforms.range.value = range; mat.uniforms.maxBlur.value = blur * dpr;
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, camera); gl.setRenderTarget(null); quad.render(gl);
  }, 1);
  return null;
};

/** overlay HTML (di atas canvas, di bawah caption): vignette + split-tone + glow + grain. Murah (CSS saja). */
export const Cine: React.FC<{ tone?: "warm" | "cool" | "night" | "none"; vignette?: number; glow?: number; grain?: number }> = ({ tone = "warm", vignette = 0.42, glow = 0.16, grain = 0.05 }) => {
  const sh = tone === "cool" ? "rgba(40,90,170,.20)" : tone === "night" ? "rgba(30,40,120,.30)" : "rgba(30,70,130,.14)";
  const hi = tone === "cool" ? "rgba(180,220,255,.10)" : tone === "night" ? "rgba(120,140,255,.10)" : "rgba(255,170,90,.16)";
  const noise = useMemo(() => { try { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d")!; const d = g.createImageData(96, 96); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (((i * 2654435761) >>> 24) & 127) - 64; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c.toDataURL(); } catch { return ""; } }, []);
  return (<>
    {tone !== "none" ? <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${hi} 0%, rgba(0,0,0,0) 45%, ${sh} 100%)`, mixBlendMode: "soft-light", pointerEvents: "none" }} /> : null}
    {glow > 0 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 38%, rgba(255,240,210,${glow}) 0%, rgba(255,240,210,0) 60%)`, mixBlendMode: "screen", pointerEvents: "none" }} /> : null}
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(4,6,24,${vignette}) 100%)`, pointerEvents: "none" }} />
    {grain > 0 && noise ? <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${noise})`, backgroundSize: "96px 96px", opacity: grain, mixBlendMode: "overlay", pointerEvents: "none" }} /> : null}
  </>);
};

/** <Diorama mood shadows area center fog> — bungkus isi scene dalam <ThreeCanvas>: gaya DIORAMA (dunia PBR + bayangan nyata + karakter 2D yang ikut tersinari).
 *  Menyalakan konteks gaya (primitif toon.tsx berganti ke material PBR tanpa outline tebal), cahaya fisik (hemisfer + key bersinar bayangan + rim + pantulan), dan kabut opsional.
 *  shadows=false -> tanpa shadow map (lebih cepat). area = setengah lebar zona bayangan (satuan dunia); center = [x,z] pusat zona. Letakkan SEMUA isi dunia + <Person> di dalamnya. */
/** cahaya fisik gaya diorama (dipakai <Diorama>, <CineLights> dan <Lights> bila konteks = diorama). shadows/area/center bila diisi menimpa konteks. */
export const DioramaLights: React.FC<{ mood?: Mood; shadows?: boolean; area?: number; center?: [number, number]; map?: number }> = ({ mood = "warm", shadows, area = 16, center = [0, -2], map = 1024 }) => {
  const w = useWorld(), sh = shadows ?? w.shadows, c = L[mood], { gl } = useThree();
  React.useLayoutEffect(() => { gl.shadowMap.enabled = sh; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.needsUpdate = true; }, [gl, sh]);
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(center[0], 0, center[1]); return o; }, [center[0], center[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  moodStore.mood = mood; // <Langit> yang dirender setelahnya ikut mood ini
  const n = Math.hypot(SUN.dx, SUN.dz), kd: [number, number, number] = [center[0] - SUN.dx / n * 14, 14 * Math.tan(Math.max(0.42, SKY[mood].elev)), center[1] - SUN.dz / n * 14];
  return (<>
    <hemisphereLight args={[c.sky, c.gnd, c.hi * 1.15]} />
    <primitive object={tgt} />
    <directionalLight position={kd} target={tgt} intensity={c.ki * 2.5} color={c.key} castShadow={sh} shadow-mapSize={[map, map]} shadow-camera-left={-area} shadow-camera-right={area} shadow-camera-top={area} shadow-camera-bottom={-area} shadow-camera-near={1} shadow-camera-far={50} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={3} />
    <directionalLight position={[center[0] - 6, 5, center[1] - 8]} intensity={c.ri * 1.3} color={c.rim} />
    <directionalLight position={[center[0] + 2, -2, center[1] + 8]} intensity={0.35} color={c.fill} />
  </>);
};
/** <Diorama mood shadows area center fog> — bungkus isi scene dalam <ThreeCanvas>: gaya DIORAMA (dunia PBR + bayangan nyata + karakter 2D yang ikut tersinari).
 *  Menyalakan konteks gaya (primitif toon.tsx berganti ke material PBR tanpa outline tebal), cahaya fisik, dan kabut opsional.
 *  shadows=false -> tanpa shadow map (lebih cepat). area = setengah lebar zona bayangan (satuan dunia); center = [x,z] pusat zona. Letakkan SEMUA isi dunia + <Person> di dalamnya.
 *  Cara tanpa edit video: render dengan inputProps {"world":"diorama"} -> Main.tsx <Scene> membungkus otomatis; <CineLights>/<Lights> lama ikut berganti ke cahaya diorama. */
export const Diorama: React.FC<{ mood?: Mood; shadows?: boolean; area?: number; center?: [number, number]; fog?: string; fogNear?: number; fogFar?: number; map?: number; children?: React.ReactNode }> = ({ mood = "warm", shadows = true, area = 16, center = [0, -2], fog, fogNear = 24, fogFar = 80, map = 1024, children }) => (
  <WorldCtx.Provider value={{ style: "diorama", mood, shadows }}>
    {fog ? <Atmos color={fog} near={fogNear} far={fogFar} /> : null}
    <DioramaLights mood={mood} shadows={shadows} area={area} center={center} map={map} />
    {children}
  </WorldCtx.Provider>
);

/** RACK FOCUS: jarak fokus berpindah antar tokoh/benda. keys = [[detik, jarak], ...] (jarak = kamera -> subjek, satuan dunia); halus (smoothstep) di antara kunci.
 *  Contoh: <Dof focus={focusTrack(t, [[1.0, 8.2], [1.6, 8.2], [2.1, 13.5]])} />  = fokus tetap di tokoh dekat lalu pindah ke tokoh jauh. */
export const focusTrack = (t: number, keys: [number, number][]): number => {
  if (t <= keys[0][0]) return keys[0][1]; const last = keys[keys.length - 1]; if (t >= last[0]) return last[1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, d0] = keys[i - 1], [t1, d1] = keys[i], k = (t - t0) / (t1 - t0); return d0 + (d1 - d0) * k * k * (3 - 2 * k); }
  return last[1];
};
/** jarak 3D kamera -> titik (untuk mengisi focus) */
export const focusDist = (cam: [number, number, number], pt: [number, number, number]) => Math.hypot(cam[0] - pt[0], cam[1] - pt[1], cam[2] - pt[2]);
