// MENGAMBIL JATAH WARGA MISKIN — Part 1 "Jatah Bantuan untuk Orang Kaya". Tokoh: Bu Nur, Pak Darman, Bu Lilis, Riko (alias keluarga).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3, facing, clamp, lerp } from "../style/kit";
import { CineLights } from "../style/cine";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { shot } from "../style/shots";
import { Kampung } from "../style/real-env";
import { Box, Cyl } from "../style/toon";
import { Txt, Pop, popK, Wallet } from "../style/minimarket";
import { KarungBeras } from "../style/toko";
import { JATAH, JATAH_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart1", durationInFrames: Math.ceil(41.02 * 30) };
const W = words as { start: number; end: number }[];
const talk = (t: number, ...r: [number, number][]) => talking(t, r.map(([a, b]) => talkWin(W, a, b)));
const H = JATAH_H;

/* ---------- dunia bersama ---------- */
const Papan: React.FC<{ t: number }> = ({ t }) => (<group position={[0, 0, -3.2]}>
  <Cyl p={[-1.9, 1.65, 0]} rt={0.1} h={3.3} color="#5a3a22" /><Cyl p={[1.9, 1.65, 0]} rt={0.1} h={3.3} color="#5a3a22" />
  <Box p={[0, 3.7, 0]} s={[4.4, 3.5, 0.22]} color="#d9c9a3" />
  <Txt p={[0, 5.05, 0.13]} s={[3.9, 0.6]} text="DAFTAR PENERIMA" bg="#1f3a78" fs={0.6} />
  <Txt p={[0, 4.3, 0.13]} s={[3.6, 0.55]} text="Pak Darman - TERIMA" bg="#2e9f55" fs={0.55} />
  <Txt p={[0, 3.6, 0.13]} s={[3.6, 0.55]} text="Bu Lilis - TERIMA" bg="#2e9f55" fs={0.55} />
  <Txt p={[0, 2.9, 0.13]} s={[3.6, 0.55]} text="Riko - TERIMA" bg="#2e9f55" fs={0.55} />
  <Txt p={[0, 2.2, 0.13]} s={[3.6, 0.55]} text="Bu Nur - BELUM" bg="#f3e9d2" fg="#c0262d" fs={0.55} />
</group>);
const Paket: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.45, 0]} s={[1.3, 0.9, 0.9]} color="#e9dcb5" /><Box p={[0, 0.92, 0]} s={[1.3, 0.06, 0.9]} color="#c9ba8d" line={2} />
  <Txt p={[0, 0.45, 0.46]} s={[1.1, 0.62]} text={"BANTUAN\nSEMBAKO"} bg="#1f5fbf" fs={0.4} /></group>);
const Jemuran: React.FC = () => (<group position={[0, 0, -1.4]}>
  <Cyl p={[-6, 1.7, 0]} rt={0.1} h={3.4} color="#5a3a22" /><Cyl p={[6, 1.7, 0]} rt={0.1} h={3.4} color="#5a3a22" /><Cyl p={[0, 3.35, 0]} rt={0.04} h={12} color="#2b2f3a" rot={[0, 0, Math.PI / 2]} />
  {["#d9402e", "#2c64b5", "#f2c230", "#3f9a5a", "#e8e0d0", "#8a4a6e", "#2c64b5"].map((c, i) => <Box key={i} p={[-5 + i * 1.7, 2.7, 0]} s={[1.0, 1.3, 0.05]} color={c} line={2} />)}</group>);
const Held: React.FC<{ p: V3; h: number; tgt: [number, number]; children: React.ReactNode }> = ({ p, h, tgt, children }) => { const o = hand(h, tgt); return <FaceGroup p={[p[0] + o[0], o[1], p[2] + 0.25]}>{children}</FaceGroup>; };

const Dunia: React.FC<{ mood: Mood; off: number; children?: React.ReactNode }> = ({ mood, off, children }) => (<><CineLights mood={mood} /><Kampung p={[off, 0, -6]} seed={4} />{children}</>);
const Tokoh: React.FC<{ look: keyof typeof JATAH; p: V3; f: number; yaw?: number; ft?: number; pose?: any; k?: number }> = ({ look, p, f, yaw, ft, pose, k = 1 }) => <Person p={p} h={H[look] * k} look={JATAH[look]} f={f} yaw={yaw} pose={{ mood: "smile", arms: "down", faceTurn: ft, ...pose }} />;

/* ---------- babak ---------- */
const Balai: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool" off={-4}><Papan t={t} />
  <Tokoh look="nur" p={[-1.7, 0, 0.8]} f={f} pose={{ mood: "sad", hunch: 0.25 }} />
  <Tokoh look="darman" p={[3.0, 0, -1.0]} f={f} ft={-0.4} pose={{ mood: "smirk", arms: "chest", talk: talk(t, [5, 7]) }} />
  <Tokoh look="lilis" p={[4.9, 0, -1.2]} f={f} ft={-0.4} pose={{ mood: "smile" }} /><Tokoh look="riko" p={[6.7, 0, -1.0]} f={f} ft={-0.4} pose={{ mood: "grin" }} /></Dunia>);
const RumahNur: React.FC<Ctx> = ({ t, f }) => { const s = Math.sin(t * 7); return (<Dunia mood="tense" off={14}><Jemuran />
  <Cyl p={[2.6, 0.35, 0.5]} rt={0.5} rb={0.42} h={0.7} color="#3a78c2" />
  <Tokoh look="nur" p={[1.2, 0, 0.9]} f={f} pose={{ mood: t > 12.9 ? "worry" : "sad", hunch: 0.35, armR: [0.18 + 0.04 * s, 0.4], armL: [-0.18 - 0.04 * s, 0.4], armRK: t > 12.9 ? 0 : 1, armLK: t > 12.9 ? 0 : 1 }} />
  <KarungBeras p={[4.6, 0, 0.3]} s={0.8} /><Txt p={[4.6, 2.4, 0.9]} s={[1.6, 0.5]} text="HABIS" bg="#c0262d" fs={0.7} />
  {t > 12.9 ? <Held p={[1.2, 0, 0.9]} h={H.nur} tgt={[0.1, 0.3]}><Wallet p={[0, 0, 0]} s={1.2} open={1} /></Held> : null}</Dunia>); };
const RumahDarman: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="tense" off={-8}>
  <Box p={[3.7, 1.0, -0.6]} s={[2.4, 0.2, 1.3]} color="#8a5a32" /><Cyl p={[2.7, 0.5, -0.6]} rt={0.1} h={1} color="#5a3a22" /><Cyl p={[4.7, 0.5, -0.6]} rt={0.1} h={1} color="#5a3a22" />
  <Tokoh look="nur" p={[-1.6, 0, 1.0]} f={f} ft={0.6} pose={{ mood: "worry", hunch: 0.3, talk: talk(t, [33, 40]) }} />
  <Tokoh look="darman" p={[2.0, 0, 0.5]} f={f} ft={-0.6} pose={{ mood: "deadpan", arms: "shrug", talk: talk(t, [41, 52]) }} />
  <Txt p={[4.2, 1.9, -0.2]} s={[3.4, 1.5]} text={"DATA PENERIMA\nSUDAH FINAL"} bg="#fffdf6" fg="#c0262d" fs={0.32} frame="#0b0d1a" /></Dunia>);
const Jalan: React.FC<Ctx> = ({ t, f }) => { const z = -2.5 + (t - 22.88) * 1.5; return (<Dunia mood="dusk" off={-8}>
  <Tokoh look="nur" p={[0.4, 0, z]} f={f} ft={0.25} pose={{ mood: "sad", hunch: 0.5, walk: t * 6.5, speed: 0.5 }} />
</Dunia>); };
const Gerbang: React.FC<Ctx> = ({ t, f }) => { const stop = t > 28.3; const z = stop ? 1.6 : -1.4 + (t - 25.94) * 1.27; return (<Dunia mood="dusk" off={-8}>
  <Tokoh look="nur" p={[-2.2, 0, z]} f={f} ft={stop ? 0.7 : 0.2} pose={stop ? { mood: "shock", hunch: 0.2 } : { mood: "sad", hunch: 0.5, walk: t * 6, speed: 0.5 }} />
  <Tokoh look="lilis" p={[3.5, 0, 0]} f={f} ft={-0.4} pose={{ mood: "smile", arms: "box" }} />
  <Held p={[3.5, 0, 0]} h={H.lilis} tgt={[0.05, 0.27]}><Paket p={[0, -0.45, 0.35]} /></Held><Paket p={[4.6, 0, 0.9]} /><Paket p={[4.6, 0.9, 0.9]} /></Dunia>); };
const Akhir: React.FC<Ctx> = ({ t, f }) => { const walk = t > 36.98; const z = walk ? 1.6 - Math.min(t - 36.98, 3.2) * 1.2 : 1.6; return (<Dunia mood="dusk" off={-8}>
  <Tokoh look="nur" p={[-2.2, 0, z]} f={f} yaw={walk ? Math.PI : undefined} ft={walk ? 0 : 0.7} pose={walk ? { mood: "sad", hunch: 0.55, walk: t * 6, speed: t > 40 ? 0 : 0.45 } : { mood: t > 35.6 ? "cry" : "shock", hunch: 0.25 }} />
  <Tokoh look="lilis" p={[3.5, 0, 0]} f={f} ft={-0.4} pose={{ mood: "smile", arms: "box" }} />
  <Held p={[3.5, 0, 0]} h={H.lilis} tgt={[0.05, 0.27]}><Paket p={[0, -0.45, 0.35]} /></Held><Paket p={[4.6, 0, 0.9]} /><Paket p={[4.6, 0.9, 0.9]} /></Dunia>); };

/* ---------- 22 shot (irama dari tools/plan_shots.py; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[]; tag?: boolean };
const SH: S[] = [
  { a: 0.0, b: 3.04, B: Balai, k: shot.push(0.0, 3.04, { x: -0.8, ly: 1.9 }) },
  { a: 3.04, b: 4.9, B: Balai, k: shot.close(3.04, 4.9, { x: 3.0, ly: 2.0 }) },
  { a: 4.9, b: 7.4, B: Balai, k: shot.low(4.9, 7.4, { x: 0.4, ly: 2.4 }) },
  { a: 7.4, b: 9.16, B: RumahNur, k: shot.dutch(7.4, 9.16, { x: 1.2, ly: 1.7 }) },
  { a: 9.16, b: 11.44, B: RumahNur, k: shot.rack(9.16, 11.44, { x0: -3.5, x1: 1.2, ly: 2.0 }) },
  { a: 11.44, b: 12.96, B: RumahNur, k: shot.whip(11.44, 12.96, { x0: 1.2, x1: 4.6, ly: 1.6 }) },
  { a: 12.96, b: 15.22, B: RumahNur, k: shot.orbit360(12.96, 15.22, { cx: 1.2, cz: 0.9, r: 6.5, ly: 1.7 }) },
  { a: 15.22, b: 16.98, B: RumahDarman, k: shot.high(15.22, 16.98, { x: -1.6, ly: 1.7 }) },
  { a: 16.98, b: 18.9, B: RumahDarman, k: shot.insert(16.98, 18.9, { x: 4.2, y: 1.9, z: -0.2, d0: 14, d1: 12.5 }) },
  { a: 18.9, b: 21.14, B: RumahDarman, k: shot.dutch(18.9, 21.14, { x: 1.4, ly: 1.8, z0: 6.8, z1: 5.2 }) },
  { a: 21.14, b: 22.88, B: RumahDarman, k: shot.low(21.14, 22.88, { x: 0.2, ly: 2.2 }) },
  { a: 22.88, b: 24.24, B: Jalan, k: shot.high(22.88, 24.24, { x: 0.4, ly: 1.7 }) },
  { a: 24.24, b: 25.94, B: Jalan, k: shot.insert(24.24, 25.94, { x: 0.4, y: 2.3, z: 1.2, d0: 6.4, d1: 5.0 }) },
  { a: 25.94, b: 28.26, B: Gerbang, k: shot.whip(25.94, 28.26, { x0: -3.5, x1: 3.5, ly: 1.8 }) },
  { a: 28.26, b: 30.88, B: Gerbang, k: shot.ots(28.26, 30.88, { fx: -2.2, fz: 1.6, tx: 3.5, tz: 0.0 }) },
  { a: 30.88, b: 33.04, B: Gerbang, k: shot.close(30.88, 33.04, { x: 3.5, ly: 2.5 }) },
  { a: 33.04, b: 34.22, B: Akhir, k: shot.pull(33.04, 34.22, { x: -2.2, ly: 1.7 }) },
  { a: 34.22, b: 35.56, B: Akhir, k: shot.crane(34.22, 35.56, { x: 3.5, ly: 1.4 }) },
  { a: 35.56, b: 36.98, B: Akhir, k: shot.orbit(35.56, 36.98, { cx: -2.2, cz: 1.6, r: 6, ly: 1.7 }) },
  { a: 36.98, b: 38.42, B: Akhir, k: shot.follow(36.98, 38.42, { x: -2.2, z0: 1.6, z1: -0.2, gap: 8 }) },
  { a: 38.42, b: 39.88, B: Akhir, k: shot.drone(38.42, 39.88, { x: -2.2, ly: 1.5 }) },
  { a: 39.88, b: 41.04, B: Akhir, k: shot.hold(39.88, 41.04, { x: -1.0, ly: 1.7 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
void clamp; void lerp;
