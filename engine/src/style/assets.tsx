// assets.tsx (v22) — pemuat aset 3D CC0 (.glb) + FALLBACK PROSEDURAL otomatis.
// Taruh file di engine/public/assets/cc0/<nama>.glb (lihat engine/public/assets/cc0/README.md + tools/fetch_cc0.sh).
// <Asset name="crate" p={[x,0,z]} h={1.2} />  -> bila crate.glb ada: dimuat, diubah ke gaya toon (MeshToon + outline tinta), diskalakan ke tinggi h, alasnya di y=0.
//                                              -> bila TIDAK ada (atau rusak): memakai prop prosedural dengan nama sama (PROXY), atau kotak placeholder. Tanpa error, render tetap jalan.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useThree } from "@react-three/fiber";
import { delayRender, continueRender, staticFile } from "remotion";
import { Box, Cyl, Ball, INK, ramp } from "./toon";
import { useWorld } from "./world";
import { Pohon, Semak, TanamanPot } from "./real-flora";
import { LampuJalan } from "./real-build";

type V3 = [number, number, number];
const cache = new Map<string, Promise<THREE.Object3D | null>>();
export function loadGlb(name: string): Promise<THREE.Object3D | null> {
  if (!cache.has(name)) cache.set(name, (async () => {
    try {
      const r = await fetch(staticFile(`assets/cc0/${name}.glb`)); if (!r.ok) return null;
      const buf = await r.arrayBuffer(); if (buf.byteLength < 20 || new TextDecoder().decode(buf.slice(0, 4)) !== "glTF") return null; // halaman HTML/404 palsu -> fallback
      const g = await new GLTFLoader().parseAsync(buf, ""); return g.scene;
    } catch { return null; }
  })());
  return cache.get(name)!;
}
/** ubah semua material jadi toon + tambahkan outline tinta (hull terbalik); skala ke tinggi h, alas di y=0, pusat di x/z=0 */
function toonify(src: THREE.Object3D, h: number, ink: number, pbr = false, shadows = false): THREE.Object3D {
  const root = src.clone(true); const wrap = new THREE.Group(); wrap.add(root);
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const k = h / Math.max(size.y, 1e-6); root.position.set(-ctr.x, -box.min.y, -ctr.z); wrap.scale.setScalar(k); wrap.updateMatrixWorld(true);
  if (pbr) { // gaya diorama: material asli (PBR) dipertahankan, hanya diberi bayangan
    root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { const m = o as THREE.Mesh; if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals(); o.castShadow = shadows; o.receiveShadow = shadows; } });
    return wrap;
  }
  const hullMat = (t: number) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uT: { value: t } }, vertexShader: "uniform float uT; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * uT, 1.0); }", fragmentShader: `void main(){ gl_FragColor = vec4(${new THREE.Color(INK).toArray().map((v) => v.toFixed(4)).join(",")}, 1.0); }` });
  const meshes: THREE.Mesh[] = []; root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.Mesh); });
  for (const m of meshes) {
    if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals(); // GLB tanpa normal -> hitung (kalau tidak, hasilnya hitam)
    const old = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    const tm = new THREE.MeshToonMaterial({ color: old.color ? old.color.clone() : new THREE.Color("#bbb"), map: old.map ?? null, gradientMap: ramp, transparent: !!old.transparent, opacity: old.opacity ?? 1, alphaTest: old.alphaTest ?? 0 });
    if (tm.map) tm.map.colorSpace = THREE.SRGBColorSpace; m.material = tm;
    const ws = new THREE.Vector3(); m.getWorldScale(ws); const hull = new THREE.Mesh(m.geometry, hullMat(ink / Math.max(1e-6, (ws.x + ws.y + ws.z) / 3))); m.add(hull);
  }
  return wrap;
}
/** prop prosedural pengganti (tinggi total = h). Nama = nama file .glb yang diinginkan. */
export const PROXY: Record<string, (h: number) => React.ReactNode> = {
  crate: (h) => (<><Box p={[0, h / 2, 0]} s={[h, h, h]} color="#b98348" /><Box p={[0, h / 2, h / 2 + 0.01]} s={[h * 0.92, h * 0.12, 0.02]} color="#8f5f2c" line={2} /><Box p={[0, h * 0.16, h / 2 + 0.01]} s={[h * 0.92, h * 0.12, 0.02]} color="#8f5f2c" line={2} /></>),
  barrel: (h) => (<><Cyl p={[0, h / 2, 0]} rt={h * 0.36} rb={h * 0.3} h={h} color="#8a5a31" /><Cyl p={[0, h * 0.25, 0]} rt={h * 0.375} rb={h * 0.375} h={h * 0.07} color="#3b3f4a" line={2} /><Cyl p={[0, h * 0.75, 0]} rt={h * 0.375} rb={h * 0.375} h={h * 0.07} color="#3b3f4a" line={2} /></>),
  sack: (h) => (<><Ball p={[0, h * 0.42, 0]} r={h * 0.42} s={[1.05, 1, 0.8]} color="#d9c9a0" /><Ball p={[0, h * 0.86, 0]} r={h * 0.14} s={[1, 0.7, 0.8]} color="#cdbb8e" /></>),
  plant: (h) => (<><Cyl p={[0, h * 0.14, 0]} rt={h * 0.17} rb={h * 0.12} h={h * 0.28} color="#c0643a" /><Ball p={[0, h * 0.55, 0]} r={h * 0.27} color="#3f9a4a" /><Ball p={[-h * 0.14, h * 0.74, 0.03]} r={h * 0.17} color="#4aae55" /><Ball p={[h * 0.15, h * 0.7, -0.02]} r={h * 0.16} color="#378a42" /></>),
  bush: (h) => (<><Ball p={[0, h * 0.42, 0]} r={h * 0.45} s={[1.4, 0.95, 1]} color="#3f9a4a" /><Ball p={[h * 0.4, h * 0.3, 0.1]} r={h * 0.3} color="#4aae55" /><Ball p={[-h * 0.42, h * 0.32, 0]} r={h * 0.3} color="#378a42" /></>),
  tree: (h) => (<><Cyl p={[0, h * 0.25, 0]} rt={h * 0.05} rb={h * 0.07} h={h * 0.5} color="#7a4a26" /><Ball p={[0, h * 0.68, 0]} r={h * 0.3} color="#3f9a4a" /><Ball p={[h * 0.18, h * 0.8, 0.05]} r={h * 0.2} color="#4aae55" /><Ball p={[-h * 0.2, h * 0.76, -0.05]} r={h * 0.2} color="#378a42" /></>),
  lamp: (h) => (<><Cyl p={[0, h * 0.5, 0]} rt={h * 0.02} rb={h * 0.03} h={h} color="#3b3f4a" line={2} /><Ball p={[0, h * 0.97, 0]} r={h * 0.07} color="#ffe9a8" /></>),
  bench: (h) => (<><Box p={[0, h * 0.5, 0]} s={[h * 2.2, h * 0.12, h * 0.55]} color="#a8703c" /><Box p={[-h * 0.9, h * 0.25, 0]} s={[h * 0.12, h * 0.5, h * 0.5]} color="#6b4423" line={2} /><Box p={[h * 0.9, h * 0.25, 0]} s={[h * 0.12, h * 0.5, h * 0.5]} color="#6b4423" line={2} /></>),
  table: (h) => (<><Box p={[0, h - 0.06 * h, 0]} s={[h * 1.6, h * 0.1, h * 0.9]} color="#a8703c" /><Box p={[-h * 0.7, h * 0.45, -h * 0.35]} s={[h * 0.1, h * 0.9, h * 0.1]} color="#6b4423" line={2} /><Box p={[h * 0.7, h * 0.45, -h * 0.35]} s={[h * 0.1, h * 0.9, h * 0.1]} color="#6b4423" line={2} /><Box p={[-h * 0.7, h * 0.45, h * 0.35]} s={[h * 0.1, h * 0.9, h * 0.1]} color="#6b4423" line={2} /><Box p={[h * 0.7, h * 0.45, h * 0.35]} s={[h * 0.1, h * 0.9, h * 0.1]} color="#6b4423" line={2} /></>),
  shelf: (h) => (<>{[0.04, 0.34, 0.64, 0.96].map((y, i) => <Box key={i} p={[0, h * y, 0]} s={[h * 0.9, h * 0.05, h * 0.3]} color="#a8703c" />)}<Box p={[-h * 0.43, h / 2, 0]} s={[h * 0.05, h, h * 0.3]} color="#8f5f2c" line={2} /><Box p={[h * 0.43, h / 2, 0]} s={[h * 0.05, h, h * 0.3]} color="#8f5f2c" line={2} /></>),
  cart: (h) => (<><Box p={[0, h * 0.5, 0]} s={[h * 1.5, h * 0.35, h * 0.8]} color="#b98348" /><Cyl p={[-h * 0.55, h * 0.2, h * 0.42]} rt={h * 0.2} h={h * 0.08} color="#3b3f4a" rot={[Math.PI / 2, 0, 0]} line={2} /><Cyl p={[h * 0.55, h * 0.2, h * 0.42]} rt={h * 0.2} h={h * 0.08} color="#3b3f4a" rot={[Math.PI / 2, 0, 0]} line={2} /></>),
};
const REAL: Record<string, (h: number) => React.ReactNode> = {
  tree: (h) => <Pohon p={[0, 0, 0]} h={h} kind="mangga" seed={Math.round(h * 7)} />,
  bush: (h) => <Semak p={[0, 0, 0]} r={h * 0.7} hgt={h} seed={Math.round(h * 5)} />,
  plant: (h) => <TanamanPot p={[0, 0, 0]} h={h} kind="broad" seed={Math.round(h * 3)} />,
  lamp: (h) => <LampuJalan p={[0, 0, 0]} h={h} />,
};
/** <Asset name p h rot ink fallback/> — GLB CC0 bila ada, kalau tidak prop prosedural. onMissing dipanggil sekali bila jatuh ke fallback (mis. untuk log). */
export const Asset: React.FC<{ name: string; p: V3; h: number; rot?: V3; ink?: number; fallback?: React.ReactNode; flip?: boolean }> = ({ name, p, h, rot = [0, 0, 0], ink = 0.03, fallback, flip }) => {
  const [obj, setObj] = useState<THREE.Object3D | null | undefined>(undefined);
  const [hold] = useState(() => delayRender(`aset ${name}`)); const { advance } = useThree();
  useEffect(() => { let ok = true; loadGlb(name).then((o) => { if (ok) setObj(o); }); return () => { ok = false; }; }, [name]);
  useEffect(() => { if (obj !== undefined) { try { advance(performance.now()); } catch { /* mode preview: frameloop jalan sendiri */ } continueRender(hold); } }, [obj, hold, advance]); // gambar ulang canvas (frameloop Remotion = manual) lalu lepas
  const wd = useWorld(), built = useMemo(() => (obj ? toonify(obj, h, ink * h, wd.style === "diorama", wd.shadows) : null), [obj, h, ink, wd.style, wd.shadows]);
  if (obj === undefined) return null;
  const real = wd.style === "diorama" ? REAL[name]?.(h) : null; // v24: dunia realistis -> flora/lampu realistis sebagai pengganti
  const fb = fallback ?? real ?? (PROXY[name] ? PROXY[name](h) : <Box p={[0, h / 2, 0]} s={[h, h, h]} color="#c8c8d0" />);
  return <group position={p} rotation={rot} scale={flip ? [-1, 1, 1] : 1}>{built ? <primitive object={built} /> : fb}</group>;
};
