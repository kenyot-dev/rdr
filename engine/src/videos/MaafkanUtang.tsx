// PEDAGANG YANG SUKA MEMAAFKAN UTANG. Tanpa subtitle. Nabi tidak digambar; "bertemu Allah" hanya cahaya.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene, Ctx } from "../Main";
import { Person, V3, clamp, lerp } from "../style/kit";
import { clampHandTarget, talking } from "../style/puppet";
import { CineLights, Atmos } from "../style/cine";
import { Cam, Key } from "../style/extra";
import { shot } from "../style/shots";
import { Ball, Cyl } from "../style/toon";
import { Palem, Gentong, Rumah } from "../style/hewan";
import { Lapak, Kantong, Koin, Gulungan, Karung, Lantai, Pasar, Gang } from "../style/pasar";
import { UTANG } from "../style/characters";

export const meta = { id: "MaafkanUtang", durationInFrames: Math.ceil(54.6 * 30) };
const H = 3.1;
type Who = keyof typeof UTANG;
const u = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const tangan = (p: V3, x: number, y: number): V3 => { const [a, b] = clampHandTarget([x, y]); return [p[0] + a * H, p[1] + b * H, p[2] + 0.22]; };
const jalan = (t: number) => ({ walk: t * 6, speed: 0.45 });
const Orang: React.FC<{ who: Who; p: V3; f: number; h?: number; pose?: any; yaw?: number }> = ({ who, p, f, h = H, pose, yaw }) =>
  <Person p={p} h={h} sy={0} look={UTANG[who]} f={f} yaw={yaw} pose={{ mood: "relief", arms: "down", idle: 0, lookX: 0, lookY: 0, ...pose }} />;
type Latar = "pasar" | "gang" | "hening";
const Lalu: React.FC = () => { const f = useCurrentFrame(), t = f / 30; return (<>{(["anakBuah1", "penghutang", "anakBuah2", "pedagang", "anakBuah1"] as Who[]).map((w, i) => { const arah = i % 2 ? -1 : 1, x = (((t * 0.55 * arah + i * 2.6) % 11) + 11) % 11 - 5.5; return <Person key={i} p={[x, 0, -5.8 - (i % 3) * 0.7]} h={2.5} sy={0} look={UTANG[w]} f={f + i * 7} yaw={arah * Math.PI / 2} pose={{ mood: "smile", ...jalan(t + i) }} />; })}</>); };
const Dunia: React.FC<{ latar?: Latar; children?: React.ReactNode }> = ({ latar = "pasar", children }) => (<><CineLights mood="warm" /><Atmos color="#efdcb8" near={16} far={60} />
  <Lantai warna={latar === "gang" ? "#c9a983" : "#c7a27a"} />{latar === "pasar" ? <><Pasar /><Lalu /></> : latar === "gang" ? <Gang /> : <><Palem p={[-4, 0, -9]} h={4.6} /><Palem p={[4.2, 0, -10]} h={5} /></>}{children}</>);
const Cahaya: React.FC<{ t: number; x?: number }> = ({ t, x = 0 }) => (<group position={[x, 0, 0]}>
  {[-2.2, -1.1, 0, 1.1, 2.2].map((a, i) => <mesh key={i} position={[a, 6, -2.5]} rotation={[0, 0, a * -0.09]}><cylinderGeometry args={[0.08, 0.65 + 0.1 * Math.sin(t + i), 14, 16, 1, true]} /><meshBasicMaterial color="#ffe6a0" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
  {Array.from({ length: 36 }, (_, i) => <Ball key={i} p={[Math.sin(i * 7.3) * 2.6, (i * 0.37 + t * 0.6) % 6, -1 + Math.cos(i * 3.1) * 2]} r={0.028} color="#fff0b0" ink={0} />)}</group>);
const Hook: React.FC<Ctx> = ({ t, f }) => { const p: V3 = [-0.75, 0, 0]; const h = tangan(p, 0.3, 0.42); return (<Dunia><Cahaya t={t} x={-0.7} />
  <Orang who="pedagang" p={p} f={f} pose={{ armR: [0.3, 0.42] }} /><Gulungan p={[h[0] + 0.12, h[1], h[2]]} coret={u(t, 0.4, 1.6)} /><Orang who="penghutang" p={[0.95, -0.25, 0]} f={f} pose={{ hunch: 0.3, arms: "chest" }} /></Dunia>); };
const Maaf: React.FC<Ctx> = ({ t, f }) => (<Dunia><Orang who="pedagang" p={[-0.7, 0, 0]} f={f} pose={{ mood: "relief", armR: [0.3, 0.45] }} /><Orang who="penghutang" p={[0.75, 0, 0.1]} f={f} pose={{ mood: t < 4 ? "sad" : "smile", arms: "chest" }} /></Dunia>);
/* riwayat: suasana pasar dahulu, tanpa tokoh utama */
const Riwayat: React.FC<Ctx> = () => (<Dunia />);
const Lapakku: React.FC<Ctx> = ({ t, f }) => (<Dunia><Lapak p={[-0.2, 0, 0]} warna="#2f6f62" /><Orang who="pedagang" p={[0, 0.15, -0.65]} f={f} pose={{ mood: "smile" }} />
  <Orang who="penghutang" p={[lerp(3, 1.5, u(t, 8.8, 11.5)), 0, 0.9]} f={f} h={2.9} pose={{ mood: "sad", ...(t < 11.5 ? jalan(t) : {}) }} /><Karung p={[-1.9, 0, 0.5]} /></Dunia>);
const Pinjam: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 12.3, 13.6), a: V3 = [-0.8, 0, 0], b: V3 = [0.8, 0, 0]; const h = tangan(a, 0.3, 0.43); return (<Dunia>
  <Orang who="pedagang" p={a} f={f} pose={{ mood: "smile", armR: [0.3, 0.43] }} /><Orang who="penghutang" p={b} f={f} pose={{ mood: "relief", armL: [-0.3, 0.43] }} /><Kantong p={[lerp(h[0], -h[0], k), h[1], h[2] + 0.05]} /></Dunia>); };
const Utus: React.FC<Ctx> = ({ t, f }) => (<Dunia>
  <Orang who="pedagang" p={[-0.95, 0, 0]} f={f} pose={{ mood: "smile", armR: [0.34, 0.5] }} /><Orang who="anakBuah1" p={[0.35, 0, 0.2]} f={f} h={2.8} /><Orang who="anakBuah2" p={[1.4, 0, -0.3]} f={f} h={2.9} /></Dunia>);
const Berangkat: React.FC<Ctx> = ({ t, f }) => { const x = u(t, 15.9, 17.8); return (<Dunia><Orang who="anakBuah1" p={[lerp(-1.2, 0.2, x), 0, 0]} f={f} h={2.8} pose={t < 17.8 ? jalan(t) : {}} /><Orang who="anakBuah2" p={[lerp(0, 1.3, x), 0, -0.6]} f={f} h={2.9} pose={t < 17.8 ? jalan(t + 1) : {}} /></Dunia>); };
const Pesan: React.FC<Ctx> = ({ t, f }) => (<Dunia><Orang who="pedagang" p={[-0.3, 0, 0]} f={f} pose={{ mood: "relief", armR: [0.3, 0.52], talk: talking(t, [[19.2, 22.0]]) }} /><Orang who="anakBuah1" p={[1.25, 0, -1]} f={f} h={2.8} pose={{ mood: "smile" }} /></Dunia>);
const Harta: React.FC<Ctx> = ({ t }) => (<Dunia><Cyl p={[0, 0.25, 0]} rt={1.2} rb={1.35} h={0.5} color="#9a6a42" /><Kantong p={[-0.55, 0.92, 0]} s={2.6} /><group position={[0.5, 0.5, 0.25]} scale={1.6}><Koin p={[0, 0, 0]} n={4 + Math.floor(u(t, 22.2, 24) * 16)} /></group></Dunia>);
const Hak: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 25.7, 27.4), p: V3 = [0, 0, 0]; const y = lerp(0.52, 0.3, k); const h = tangan(p, 0.22, y); return (<Dunia><Orang who="pedagang" p={p} f={f} pose={{ mood: t < 25.7 ? "sad" : "relief", armR: [0.22, y] }} /><Gulungan p={[h[0] + 0.1, h[1], h[2]]} s={1.1} /></Dunia>); };
const Kenapa: React.FC<Ctx> = ({ f }) => (<Dunia><Orang who="pedagang" p={[0, 0, 0]} f={f} pose={{ mood: "sad", headTilt: 0.14 }} /></Dunia>);
const Harap: React.FC<Ctx> = ({ t, f }) => (<Dunia><Cahaya t={t} /><Orang who="pedagang" p={[0, 0, 0]} f={f} pose={{ mood: "relief", arms: "chest", talk: talking(t, [[29.0, 31.3]]) }} /></Dunia>);
const Sadar: React.FC<Ctx> = ({ t, f }) => (<Dunia><Orang who="pedagang" p={[lerp(-0.6, 0.2, u(t, 31.6, 35.8)), 0, 0]} f={f} pose={{ mood: "sad", hunch: 0.25, ...jalan(t * 0.6) }} /></Dunia>);
const Temu: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="hening"><Cahaya t={t} /><Cahaya t={t + 2} x={0.4} /><Orang who="pedagang" p={[0, -0.45 * u(t, 35.8, 37), 0]} f={f} pose={{ mood: "relief", arms: "chest", hunch: t < 37.6 ? 0.35 : 0.1 }} /></Dunia>);
const RumahSusah: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="gang"><Rumah p={[0.2, 0, -4.2]} w={2.6} h={2.4} /><Karung p={[-1.5, 0, -0.5]} kosong /><Gentong p={[1.5, 0, -0.8]} /><Orang who="penghutang" p={[0, -0.3, 0]} f={f} pose={{ mood: "sad", hunch: 0.35 }} /></Dunia>);
const Susah: React.FC<Ctx> = ({ t, f }) => { const p: V3 = [-0.3, -0.45, 0]; return (<Dunia latar="gang"><Orang who="penghutang" p={p} f={f} pose={{ mood: "sad", hunch: 0.45, armR: [0.12, 0.34], armL: [-0.12, 0.34] }} /><Karung p={[1.1, 0, 0.3]} kosong /><Gentong p={[1.7, 0, -0.6]} /></Dunia>); };
const Tunda: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 46.4, 47.8); return (<Dunia latar="gang"><Orang who="pedagang" p={[-0.75, 0, 0]} f={f} pose={{ mood: "smile", armR: [0.34, 0.44] }} /><Orang who="penghutang" p={[0.8, lerp(-0.35, 0, k), 0]} f={f} pose={{ mood: t < 46.4 ? "sad" : "smile", armL: [-0.34, 0.44], hunch: lerp(0.3, 0, k) }} /></Dunia>); };
const Siapa: React.FC<Ctx> = ({ t, f }) => (<Dunia><Orang who="pedagang" p={[0, 0, 0]} f={f} pose={{ mood: "relief", headTilt: -0.1, arms: "chest" }} /></Dunia>);
const Bagikan: React.FC<Ctx> = ({ t, f }) => (<Dunia><Cahaya t={t} />
  <Orang who="pedagang" p={[-0.8, 0, 0]} f={f} pose={{ mood: "smile" }} /><Orang who="penghutang" p={[0.8, 0, 0]} f={f} pose={{ mood: "smile" }} />
  {Array.from({ length: Math.floor(u(t, 51, 53.5) * 26) }, (_, i) => { const x = ((i * 0.77) % 4) - 2, z = 1 + ((i * 0.53) % 2); return <group key={i} position={[x, 0, z]}><Cyl p={[0, 0.12, 0]} rt={0.022} h={0.24} color="#4f8a3c" line={1} /><Ball p={[0, 0.27, 0]} r={0.11} color={["#ffffff", "#ff4f6d", "#8a5ad8"][i % 3]} s={[1, 0.65, 1]} ink={0.013} /></group>; })}</Dunia>);

type S = { a: number; b: number; B: React.FC<any>; k: Key[] };
const L = 0.85;
const SH: S[] = [
  { a: 0, b: 2.2, B: Hook, k: shot.push(0, 2.2, { ly: L, z0: 9.5, z1: 8 }) },
  { a: 2.2, b: 5.8, B: Maaf, k: shot.close(2.2, 5.8, { x: 0, ly: 1.3, z0: 8, z1: 6.8 }) },
  { a: 5.8, b: 8.8, B: Riwayat, k: shot.track(5.8, 8.8, { x0: -0.6, x1: 0.6, z: 10.5, ly: 1.4 }) },
  { a: 8.8, b: 12.4, B: Lapakku, k: shot.drone(8.8, 12.4, { ly: 1.0, z0: 18, z1: 9.5, y0: 7, y1: 2.3 }) },
  { a: 12.4, b: 14.3, B: Pinjam, k: shot.insert(12.4, 14.3, { y: 1.3, d0: 10, d1: 8.8 }) },
  { a: 14.3, b: 16.0, B: Utus, k: shot.pan(14.3, 16.0, { x0: -0.5, x1: 0.4, z: 9.5, ly: L }) },
  { a: 16.0, b: 19.2, B: Berangkat, k: shot.low(16.0, 19.2, { ly: 1.1, z: 9 }) },
  { a: 19.2, b: 22.15, B: Pesan, k: shot.push(19.2, 22.15, { ly: 1.3, z0: 8, z1: 6.5 }) },
  { a: 22.15, b: 24.4, B: Harta, k: shot.high(22.15, 24.4, { ly: 0.8, z: 6 }) },
  { a: 24.4, b: 27.7, B: Hak, k: shot.orbit(24.4, 27.7, { r: 8.5, ly: 1.0 }) },
  { a: 27.7, b: 29.0, B: Kenapa, k: shot.dutch(27.7, 29.0, { ly: 1.6, z0: 6.5, z1: 5.8 }) },
  { a: 29.0, b: 31.6, B: Harap, k: shot.crane(29.0, 31.6, { ly: 1.3, z: 8 }) },
  { a: 31.6, b: 35.8, B: Sadar, k: shot.track(31.6, 35.8, { x0: -0.5, x1: 0.2, z: 9.5, ly: L }) },
  { a: 35.8, b: 39.3, B: Temu, k: shot.pull(35.8, 39.3, { ly: 1.3, z0: 7.5, z1: 10.5 }) },
  { a: 39.3, b: 42.9, B: RumahSusah, k: shot.drone(39.3, 42.9, { ly: 0.8, z0: 15, z1: 8.5, y0: 5.5, y1: 2.1 }) },
  { a: 42.9, b: 45.1, B: Susah, k: shot.close(42.9, 45.1, { x: -0.2, ly: 0.9, z0: 7.2, z1: 6.2 }) },
  { a: 45.1, b: 48.8, B: Tunda, k: shot.rack(45.1, 48.8, { x0: -0.5, x1: 0.5, z: 8.8, ly: L }) },
  { a: 48.8, b: 51.0, B: Siapa, k: shot.push(48.8, 51.0, { ly: 1.5, z0: 7, z1: 5.6 }) },
  { a: 51.0, b: 54.6, B: Bagikan, k: shot.pull(51.0, 54.6, { ly: L, z0: 8, z1: 11 }) },
];
const MaafkanUtang: React.FC = () => (<AbsoluteFill style={{ background: "#000" }}>
  {SH.map((s, i) => (<Scene key={i} first={i === 0} start={s.a} end={s.b} bg="#cfe0f0" trans={i % 4 === 2 ? "zoom" : "ghost"} env={{ ground: "dirt", horizon: "none", weather: "cloudy" }}>
    {(c) => (<><s.B {...c} /><Cam t={c.t} keys={s.k} /></>)}
  </Scene>))}
</AbsoluteFill>);
export default MaafkanUtang;
