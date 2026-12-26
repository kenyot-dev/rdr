// TIGA YANG MENGANTARMU, CUMA SATU YANG TINGGAL. Tanpa subtitle. Nabi tidak digambar; keranda tertutup; amal = cahaya.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene, Ctx } from "../Main";
import { Person, V3, clamp, lerp } from "../style/kit";
import { clampHandTarget } from "../style/puppet";
import { CineLights, Atmos } from "../style/cine";
import { Cam, Key } from "../style/extra";
import { shot } from "../style/shots";
import { Ball, Cyl } from "../style/toon";
import { TanahMakam, Makam, Keranda, Uang, Ponsel, Sajadah, Amal } from "../style/makam";
import { KELUARGA, WARGA } from "../style/characters";
import { Kampung, HalamanMasjid } from "../style/real-env";
import { Mobil, Motor } from "../style/real-build";
import { MasjidLuarReal } from "../style/real-masjid";
import { Box } from "../style/toon";

export const meta = { id: "TigaMengantar", durationInFrames: Math.ceil(60.9 * 30) };
const H = 3.1;
const C = { kamu: KELUARGA.bapak, saudara: KELUARGA.remaja, teman: WARGA.hadi, miskin: WARGA.nur, istri: KELUARGA.ibu, anak: KELUARGA.balita };
type Who = keyof typeof C;
const u = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const tangan = (p: V3, x: number, y: number, h = H): V3 => { const [a, b] = clampHandTarget([x, y]); return [p[0] + a * h, p[1] + b * h, p[2] + 0.22]; };
const jalan = (t: number) => ({ walk: t * 6, speed: 0.45 });
const O: React.FC<{ w: Who; p: V3; f: number; h?: number; pose?: any; yaw?: number }> = ({ w, p, f, h = H, pose, yaw }) =>
  <Person p={p} h={h} sy={0} look={C[w]} f={f} yaw={yaw} pose={{ mood: "sad", arms: "down", idle: 0, lookX: 0, lookY: 0, ...pose }} />;
type Latar = "makam" | "rumah" | "masjid";
const Dunia: React.FC<{ latar?: Latar; children?: React.ReactNode }> = ({ latar = "makam", children }) => (<><CineLights mood="warm" /><Atmos color="#e8eef2" near={30} far={110} />
  {latar === "makam" ? <><Kampung p={[-5, 0, -26]} /><TanahMakam /></> : latar === "masjid" ? <><HalamanMasjid p={[0, 0, -12]} /><MasjidLuarReal p={[0, 0, -20]} teks="MASJID" /></> : <Kampung p={[-4, 0, -9]} />}
  {children}</>);
/** harta: motor, mobil, dan uang */
const Harta: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}><Motor p={[0, 0, -0.3]} rotY={-0.25} color="#d9402e" /><Uang p={[0, 0, 0.9]} n={9} s={1.2} /></group>);
const Sinar: React.FC<{ t: number; x?: number }> = ({ t, x = 0 }) => (<group position={[x, 0, 0]}>
  {[-1.6, -0.8, 0, 0.8, 1.6].map((a, i) => <mesh key={i} position={[a, 6, -2]} rotation={[0, 0, a * -0.09]}><cylinderGeometry args={[0.06, 0.5 + 0.08 * Math.sin(t + i), 14, 16, 1, true]} /><meshBasicMaterial color="#ffe27a" transparent opacity={0.13} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}</group>);
const Usung: React.FC<{ z: number; f: number; t: number; x?: number }> = ({ z, f, t, x = 0 }) => (<group>
  <O w="saudara" p={[x - 1.15, 0, z]} f={f} h={2.6} pose={{ ...jalan(t), armR: [0.22, 0.62] }} /><O w="teman" p={[x + 1.15, 0, z]} f={f} h={2.6} pose={{ ...jalan(t + 1), armL: [-0.22, 0.62] }} />
  <Keranda p={[x, 2.72 + Math.abs(Math.sin(t * 5)) * 0.05, z - 0.05]} /></group>);

const Antar: React.FC<Ctx> = ({ t, f }) => (<Dunia><Usung z={lerp(-2.5, 0, u(t, 0, 3.2))} f={f} t={t} /><O w="istri" p={[-1.5, 0, -3.4]} f={f} h={2.6} pose={jalan(t + 2)} /><O w="anak" p={[1.4, 0, -3.6]} f={f} h={1.9} pose={jalan(t + 3)} /></Dunia>);
const Ditinggal: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 3.3, 5.8); return (<Dunia><Makam p={[0, 0, 0.6]} s={1.15} />
  <O w="istri" p={[lerp(-1.4, -2, k), 0, lerp(-0.8, -6, k)]} f={f} h={2.6} yaw={Math.PI} pose={jalan(t)} /><O w="saudara" p={[lerp(1.4, 2, k), 0, lerp(-1, -6.5, k)]} f={f} h={2.7} yaw={Math.PI} pose={jalan(t + 1)} /><O w="anak" p={[lerp(-0.4, -1, k), 0, lerp(-1.4, -6.8, k)]} f={f} h={1.9} yaw={Math.PI} pose={jalan(t + 2)} /></Dunia>); };
const SatuTinggal: React.FC<Ctx> = ({ t }) => (<Dunia><Makam p={[0, 0, 0]} s={1.25} /><Sinar t={t} /><Amal p={[0, lerp(3.4, 1.7, u(t, 5.8, 7.6)), 0]} t={t} /></Dunia>);
/* sabda: halaman masjid tanpa tokoh */
const Riwayat: React.FC<Ctx> = ({ t }) => (<Dunia latar="masjid"><Sinar t={t} /></Dunia>);
const Tiga: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="rumah">
  {t >= 13.6 ? <><O w="istri" p={[-1.35, 0, 0]} f={f} h={2.5} /><O w="anak" p={[-0.65, 0, 0.5]} f={f} h={1.7} /></> : null}
  {t >= 14.8 ? <Harta p={[0.35, 0, 0.3]} s={0.33} /> : null}
  {t >= 15.8 ? <Amal p={[1.35, 1.4, 0.2]} t={t} /> : null}</Dunia>);
const DuaKembali: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 17, 18.6); return (<Dunia latar="rumah">
  <O w="istri" p={[lerp(-1.35, -3.8, k), 0, -k]} f={f} h={2.5} yaw={-Math.PI / 2} pose={jalan(t)} /><O w="anak" p={[lerp(-0.65, -3, k), 0, 0.5 - k]} f={f} h={1.7} yaw={-Math.PI / 2} pose={jalan(t + 1)} />
  <Harta p={[lerp(0.35, 4.5, k), 0, 0.3 - k]} s={0.33} /><Amal p={[lerp(1.35, 0, u(t, 18, 19)), 1.5, 0.2]} t={t} s={1.15} /></Dunia>); };
const Mengantar: React.FC<Ctx> = ({ t, f }) => (<Dunia><Usung z={-1} f={f} t={t} x={lerp(-1.2, 0.6, u(t, 19.3, 21))} /><O w="istri" p={[-1.1, 0, 0.9]} f={f} h={2.7} pose={jalan(t)} /><O w="anak" p={[-0.1, 0, 1.2]} f={f} h={2} pose={jalan(t + 1)} /></Dunia>);
const Doa: React.FC<Ctx> = ({ f }) => (<Dunia><Makam p={[0, 0, -0.6]} s={1.1} /><O w="istri" p={[-1.1, -0.45, 0.5]} f={f} h={2.8} pose={{ mood: "cry", arms: "chest", hunch: 0.35 }} /><O w="anak" p={[0.1, -0.25, 0.9]} f={f} h={2} pose={{ arms: "chest", hunch: 0.3 }} /><O w="saudara" p={[1.25, 0, 0.3]} f={f} h={3} pose={{ mood: "relief", arms: "chest", hunch: 0.15 }} /></Dunia>);
const Pulang: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 24.7, 28.8); return (<Dunia latar="rumah">
  <O w="istri" p={[lerp(-1, -0.9, k), 0, lerp(1, -4, k)]} f={f} h={2.7} yaw={Math.PI} pose={jalan(t)} /><O w="anak" p={[0, 0, lerp(1.4, -3.6, k)]} f={f} h={2} yaw={Math.PI} pose={jalan(t + 1)} /><O w="saudara" p={[lerp(1.1, 1, k), 0, lerp(0.6, -4.6, k)]} f={f} h={2.9} yaw={Math.PI} pose={jalan(t + 2)} /></Dunia>); };
const Kejar: React.FC<Ctx> = ({ t, f }) => { const p: V3 = [-0.75, 0, 0.3], g = Math.sin(t * 9) * 0.04; const h = tangan(p, 0.25, 0.42 + g); return (<Dunia latar="rumah"><group position={[2.4, 0, -5]} scale={0.65}><Mobil p={[0, 0, 0]} rotY={-0.35} color="#3f6fb8" /></group>
  <O w="kamu" p={p} f={f} pose={{ mood: "deadpan", armR: [0.25, 0.42 + g] }} /><Ponsel p={[h[0], h[1] + 0.1, h[2]]} /><Harta p={[1.0, 0, -0.2]} s={0.42} />
  <Uang p={[0.2, 0, 1.2]} n={Math.floor(u(t, 29, 31) * 15) + 3} /></Dunia>); };
const HartaKembali: React.FC<Ctx> = ({ t }) => { const k = u(t, 31.4, 32.4); return (<Dunia latar="rumah"><group position={[lerp(0, 9, k), 0, -7]} scale={0.6}><Mobil p={[0, 0, 0]} rotY={0} color="#c9ccd2" /></group><Harta p={[lerp(0, 3.5, k), 0, 0.3]} s={0.55} /></Dunia>); };
const Waris: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 34.3, 35.4); return (<Dunia latar="rumah">
  {t < 34.2 ? <O w="teman" p={[0, 0, lerp(0.6, -2.6, u(t, 32.6, 34.2))]} f={f} h={2.8} yaw={Math.PI} pose={jalan(t)} />
    : <><O w="saudara" p={[-1.15, 0, -0.2]} f={f} h={2.8} pose={{ mood: "deadpan", armR: [0.3, 0.4] }} /><O w="teman" p={[1.15, 0, -0.2]} f={f} h={2.8} pose={{ mood: "deadpan", armL: [-0.3, 0.4] }} />
      <Uang p={[-lerp(0.15, 0.95, k), 0, 0.9]} n={9} /><Uang p={[lerp(0.15, 0.95, k), 0, 0.9]} n={9} /></>}</Dunia>); };
const Tanya: React.FC<Ctx> = ({ t }) => (<Dunia><Makam p={[0, 0, 0]} s={1.25} />{t > 38.1 ? <><Sinar t={t} /><Amal p={[0, 1.8, 0]} t={t} s={lerp(0.2, 1.6, u(t, 38.1, 38.8))} /></> : null}</Dunia>);
const Sujud: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="masjid"><Sajadah p={[0, 0, 0]} /><O w="kamu" p={[0, lerp(0, -0.4, u(t, 39.4, 40.3)), 0]} f={f} pose={{ mood: "relief", hunch: lerp(0.2, 0.7, u(t, 39.4, 40.3)), arms: "chest" }} /><Amal p={[1.2, 2.4, -0.3]} t={t} s={0.55} /></Dunia>);
const Sedekah: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 41.9, 43), a: V3 = [-0.8, 0, 0], h = tangan(a, 0.3, 0.42), b: V3 = [0.75, -0.3, 0.1]; return (<Dunia latar="rumah">
  <O w="kamu" p={a} f={f} pose={{ mood: "smile", armR: [0.3, 0.42] }} /><O w="miskin" p={b} f={f} h={2.8} pose={{ mood: k > 0.6 ? "smile" : "sad", armL: [-0.3, 0.42] }} /><Box p={[lerp(h[0], h[0] + 0.45, k), h[1], h[2] + 0.05]} s={[0.36, 0.24, 0.03]} color="#f4f1e6" line={2} /><Amal p={[1.3, 2.9, -0.4]} t={t} s={0.55} /></Dunia>); };
const Maaf: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="rumah"><O w="kamu" p={[-0.72, 0, 0]} f={f} pose={{ mood: t < 45.4 ? "sad" : "relief", armR: [0.3, 0.42] }} /><O w="teman" p={[0.72, 0, 0]} f={f} h={3} pose={{ mood: t < 45.4 ? "sad" : "smile", armL: [-0.3, 0.42] }} /><Amal p={[0, 3.5, -0.4]} t={t} s={0.55} /></Dunia>);
const Ikut: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="rumah"><Sinar t={t} /><O w="kamu" p={[0, 0, 0]} f={f} pose={{ mood: "relief" }} />
  {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + t * 2.2; return <Amal key={i} p={[Math.cos(a) * 1.35, 1.6 + Math.sin(a * 1.3) * 0.8, Math.sin(a) * 0.9]} t={t + i} s={0.35} />; })}</Dunia>);
const Tunda: React.FC<Ctx> = ({ t, f }) => { const p: V3 = [0, -0.35, 0.25], h = tangan(p, 0.18, 0.42); return (<Dunia latar="rumah"><O w="kamu" p={p} f={f} pose={{ mood: "deadpan", hunch: 0.4, headTilt: 0.14, armR: [0.18, 0.42] }} /><Ponsel p={[h[0], h[1] + 0.1, h[2]]} /><Sajadah p={[2, 0, -0.6]} /><Amal p={[1.7, 2.2, -0.3]} t={t} s={0.6} /></Dunia>); };
const Bangkit: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 52.6, 53.6); return (<Dunia latar="rumah"><O w="kamu" p={[-0.4, lerp(-0.45, 0, k), 0]} f={f} pose={{ mood: "relief", hunch: lerp(0.45, 0, k) }} /><Sinar t={t} x={-0.4} /><Sajadah p={[1.9, 0, -0.4]} /></Dunia>); };
const Kerjakan: React.FC<Ctx> = ({ t, f }) => { const a: V3 = [-0.8, 0, 0], h = tangan(a, 0.3, 0.44), k = u(t, 55.4, 56.4); return (<Dunia latar="rumah"><O w="kamu" p={a} f={f} pose={{ mood: "smile", armR: [0.3, 0.44] }} /><O w="anak" p={[0.7, 0, 0.2]} f={f} h={2.2} pose={{ mood: "smile", armL: [-0.3, 0.44] }} />
  <group position={[lerp(h[0], h[0] + 0.55, k), h[1], h[2] + 0.1]}><Box p={[0, 0, 0]} s={[0.46, 0.2, 0.3]} color="#c99a5a" line={2} /><Box p={[0, 0.11, 0]} s={[0.48, 0.04, 0.32]} color="#f1e3c2" line={1.5} /></group></Dunia>); };
const Bagikan: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="rumah"><Sinar t={t} /><O w="kamu" p={[-0.9, 0, 0]} f={f} pose={{ mood: "smile" }} /><O w="istri" p={[0.5, 0, 0]} f={f} h={2.8} pose={{ mood: "smile" }} /><O w="anak" p={[1.45, 0, 0.5]} f={f} h={2} pose={{ mood: "smile" }} /><Amal p={[0, 3.6, -0.5]} t={t} s={0.8} />
  {Array.from({ length: Math.floor(u(t, 57, 60) * 28) }, (_, i) => { const x = ((i * 0.77) % 4.2) - 2.1, z = 1.2 + ((i * 0.53) % 2); return <group key={i} position={[x, 0, z]}><Cyl p={[0, 0.12, 0]} rt={0.022} h={0.24} color="#4f8a3c" line={1} /><Ball p={[0, 0.27, 0]} r={0.11} color={["#ffffff", "#ff4f6d", "#8a5ad8"][i % 3]} s={[1, 0.65, 1]} ink={0.013} /></group>; })}</Dunia>);

type S = { a: number; b: number; B: React.FC<any>; k: Key[] };
const L = 0.9;
const SH: S[] = [
  { a: 0, b: 3.2, B: Antar, k: shot.push(0, 3.2, { ly: 1.3, z0: 9.5, z1: 8 }) },
  { a: 3.2, b: 5.75, B: Ditinggal, k: shot.crane(3.2, 5.75, { ly: 0.6, z: 9 }) },
  { a: 5.75, b: 8.55, B: SatuTinggal, k: shot.orbit(5.75, 8.55, { r: 7.5, ly: 1.2 }) },
  { a: 8.55, b: 13.6, B: Riwayat, k: shot.track(8.55, 13.6, { x0: -0.8, x1: 0.8, z: 10.5, ly: 1.4 }) },
  { a: 13.6, b: 16.8, B: Tiga, k: shot.pull(13.6, 16.8, { ly: 1.0, z0: 7.5, z1: 9 }) },
  { a: 16.8, b: 19.3, B: DuaKembali, k: shot.high(16.8, 19.3, { ly: 0.8, z: 9 }) },
  { a: 19.3, b: 22.2, B: Mengantar, k: shot.pan(19.3, 22.2, { x0: -0.5, x1: 0.4, z: 9.5, ly: 1.2 }) },
  { a: 22.2, b: 24.7, B: Doa, k: shot.close(22.2, 24.7, { x: 0, ly: 0.9, z0: 8.5, z1: 7.2 }) },
  { a: 24.7, b: 28.85, B: Pulang, k: shot.low(24.7, 28.85, { ly: 1.3, z: 9 }) },
  { a: 28.85, b: 31.1, B: Kejar, k: shot.dutch(28.85, 31.1, { ly: 1.1, z0: 8.5, z1: 7 }) },
  { a: 31.1, b: 32.45, B: HartaKembali, k: shot.insert(31.1, 32.45, { y: 0.8, d0: 8, d1: 6.8 }) },
  { a: 32.45, b: 35.85, B: Waris, k: shot.drone(32.45, 35.85, { ly: 0.9, z0: 14, z1: 8.5, y0: 5, y1: 2.2 }) },
  { a: 35.85, b: 39.3, B: Tanya, k: shot.push(35.85, 39.3, { ly: 1.1, z0: 9, z1: 6.5 }) },
  { a: 39.3, b: 41.3, B: Sujud, k: shot.high(39.3, 41.3, { ly: 0.5, z: 8 }) },
  { a: 41.3, b: 43.7, B: Sedekah, k: shot.track(41.3, 43.7, { x0: -0.4, x1: 0.3, z: 8.5, ly: L }) },
  { a: 43.7, b: 46.75, B: Maaf, k: shot.close(43.7, 46.75, { x: 0, ly: 1.3, z0: 8.5, z1: 7 }) },
  { a: 46.75, b: 48.1, B: Ikut, k: shot.orbit(46.75, 48.1, { r: 9, ly: 1.2 }) },
  { a: 48.1, b: 52.55, B: Tunda, k: shot.rack(48.1, 52.55, { x0: -0.3, x1: 0.8, z: 8.5, ly: 0.9 }) },
  { a: 52.55, b: 54.15, B: Bangkit, k: shot.low(52.55, 54.15, { ly: 1.3, z: 8 }) },
  { a: 54.15, b: 56.5, B: Kerjakan, k: shot.pan(54.15, 56.5, { x0: -0.4, x1: 0.3, z: 8.5, ly: L }) },
  { a: 56.5, b: 60.9, B: Bagikan, k: shot.pull(56.5, 60.9, { ly: L, z0: 8, z1: 11 }) },
];
const TigaMengantar: React.FC = () => (<AbsoluteFill style={{ background: "#000" }}>
  {SH.map((s, i) => (<Scene key={i} first={i === 0} start={s.a} end={s.b} bg="#cfe0f0" trans={i % 4 === 2 ? "zoom" : "ghost"} env={{ ground: "dirt", horizon: "none", weather: "cloudy" }}>
    {(c) => (<><s.B {...c} /><Cam t={c.t} keys={s.k} /></>)}
  </Scene>))}
</AbsoluteFill>);
export default TigaMengantar;
