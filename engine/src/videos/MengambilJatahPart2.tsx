// MENGAMBIL JATAH WARGA MISKIN — Part 2 "Jawaban Ketua RT". Tokoh: Bu Nur, Pak Darman, Bu Lilis, Riko (cast WARGA v1.3.0).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3 } from "../style/kit";
import { CineLights } from "../style/cine";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { shot } from "../style/shots";
import { Kampung } from "../style/real-env";
import { Mobil } from "../style/real-build";
import { Box, Cyl } from "../style/toon";
import { Txt, Wallet } from "../style/minimarket";
import { JATAH, JATAH_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart2", durationInFrames: Math.ceil(50.64 * 30) };
const W = words as { start: number; end: number }[];
const talk = (t: number, ...r: [number, number][]) => talking(t, r.map(([a, b]) => talkWin(W, a, b)));
const H = JATAH_H;

/* ---------- dunia bersama ---------- */
const Held: React.FC<{ p: V3; h: number; tgt: [number, number]; children: React.ReactNode }> = ({ p, h, tgt, children }) => { const o = hand(h, tgt); return <FaceGroup p={[p[0] + o[0], o[1], p[2] + 0.25]}>{children}</FaceGroup>; };
const Dunia: React.FC<{ mood: Mood; children?: React.ReactNode }> = ({ mood, children }) => (<><CineLights mood={mood} /><Kampung p={[-8, 0, -6]} seed={4} /><Mobil p={[6.6, 0, -4.2]} rotY={-0.5} kind="sedan" color="#d7dbe2" />{children}</>);
const Tokoh: React.FC<{ look: keyof typeof JATAH; p: V3; f: number; yaw?: number; ft?: number; pose?: any }> = ({ look, p, f, yaw, ft, pose }) => <Person p={p} h={H[look]} look={JATAH[look]} f={f} yaw={yaw} pose={{ mood: "smile", arms: "down", faceTurn: ft, ...pose }} />;
// papan berdiri berisi teks (dipakai untuk insert KK, data penerima, label paket)
const Papan: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => (<group position={p}>
  <Cyl p={[-1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" /><Cyl p={[1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" />
  <Box p={[0, 2.1, 0]} s={[3.4, 1.9, 0.18]} color="#f4efe2" />{children}</group>);
const PapanKK: React.FC = () => (<Papan p={[-4.4, 0, -1.2]}>
  <Txt p={[0, 2.75, 0.11]} s={[3.0, 0.5]} text="KARTU KELUARGA" bg="#1f3a78" fs={0.24} />
  <Txt p={[0, 2.15, 0.11]} s={[3.0, 0.45]} text="Bu Nur - Buruh Cuci" bg="#f4efe2" fg="#1a1a1a" fs={0.2} />
  <Txt p={[0, 1.6, 0.11]} s={[3.0, 0.45]} text="Penghasilan tidak tetap" bg="#f4efe2" fg="#c0262d" fs={0.17} /></Papan>);
const PapanData: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="DATA PENERIMA TERBARU" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.25, 0.11]} s={[2.8, 0.4]} text="1. Pak Darman" bg="#2e9f55" fs={0.3} />
  <Txt p={[0, 1.75, 0.11]} s={[2.8, 0.4]} text="2. Bu Lilis" bg="#2e9f55" fs={0.3} />
  <Txt p={[0, 1.25, 0.11]} s={[2.8, 0.4]} text="3. Riko" bg="#2e9f55" fs={0.3} /></Papan>);
const Paket: React.FC<{ p: V3; label?: boolean }> = ({ p, label }) => (<group position={p}><Box p={[0, 0.45, 0]} s={[1.3, 0.9, 0.9]} color="#e9dcb5" /><Box p={[0, 0.92, 0]} s={[1.3, 0.06, 0.9]} color="#c9ba8d" line={2} />
  {label ? <>
    <Txt p={[0, 0.7, 0.46]} s={[1.1, 0.28]} text={"BANTUAN SEMBAKO"} bg="#1f5fbf" fs={0.12} />
    <Txt p={[0, 0.3, 0.46]} s={[1.1, 0.5]} text={"BU LILIS\nKELUARGA MISKIN"} bg="#ffffff" fg="#16213a" fs={0.105} /></>
  : <Txt p={[0, 0.62, 0.46]} s={[1.1, 0.4]} text={"BANTUAN\nSEMBAKO"} bg="#1f5fbf" fs={0.26} />}</group>);
const Folder: React.FC = () => <Box p={[0, 0, 0]} s={[0.5, 0.65, 0.06]} color="#e8d9a8" line={2} />;
const Buku: React.FC = () => <Box p={[0, 0, 0]} s={[0.55, 0.7, 0.08]} color="#3c5a8a" line={2} />;

/* ---------- babak ---------- */
const Senja: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="dusk">
  <Tokoh look="darman" p={[1.1, 0, 0.4]} f={f} ft={t < 6 ? -0.5 + 0.35 * Math.sin(t * 6) : -0.5} pose={{ mood: "deadpan", arms: "chest" }} />
  <Tokoh look="nur" p={[-0.8, 0, 0.9]} f={f} ft={0.5} pose={{ mood: "sad", hunch: 0.35, armR: [0.18 + 0.03 * Math.sin(t * 7), 0.4], armL: [-0.18 - 0.03 * Math.sin(t * 7), 0.4], armRK: 1, armLK: 1 }} />
  {t > 3.4 ? <Held p={[-0.8, 0, 0.9]} h={H.nur} tgt={[0.1, 0.3]}><Wallet p={[0, 0, 0]} s={1.2} open={1} /></Held> : null}</Dunia>);
const Pagi: React.FC<Ctx> = ({ t, f }) => {
  const nx = Math.min(-0.9, -6.9 + (t - 6.98) * 1.3), walkN = t > 6.98 && t < 10.9 && nx < -0.9; // Bu Nur datang
  const leave = t > 33.84, lx = -0.9 - Math.max(0, t - 33.84) * 1.2; // Bu Nur pergi
  const rx = t < 29.6 ? 11 : Math.max(7.2, 11 - (t - 29.6) * 1.4), walkR = t >= 29.6 && rx > 7.2; // Riko lewat dan berhenti mendengar
  const angry = t > 25.68, point = t > 20.6 && t < 25.68;
  return (<Dunia mood="warm">{t > 13.4 && t < 15.9 ? <PapanKK /> : null}{t > 18.0 && t < 20.7 ? <PapanData /> : null}
    <Tokoh look="darman" p={[1.0, 0, 0.3]} f={f} ft={-0.5} pose={{ mood: angry ? "angry" : t > 15.78 ? "deadpan" : "smirk", arms: angry && t > 28 ? "point" : "chest", talk: talk(t, [38, 47], [64, 73]) }} />
    <Tokoh look="nur" p={[leave ? lx : nx, 0, 0.9]} f={f} yaw={walkN ? Math.PI / 2 : leave ? -Math.PI / 2 : undefined} ft={walkN || leave ? 0 : 0.5}
      pose={walkN || leave ? { mood: leave ? "sad" : "worry", hunch: leave ? 0.5 : 0.2, walk: t * 6, speed: 0.5 } : { mood: t > 25 ? "worry" : "sad", hunch: 0.25, arms: point ? "point" : "down", talk: talk(t, [30, 34], [50, 61]) }} />
    {!walkN && !leave && t > 10.9 ? <Held p={[-0.9, 0, 0.9]} h={H.nur} tgt={[0.1, 0.3]}><Folder /></Held> : null}
    {t > 15.78 && t < 33 ? <Held p={[1.0, 0, 0.3]} h={H.darman} tgt={[-0.12, 0.3]}><Buku /></Held> : null}
    <Tokoh look="riko" p={[rx, 0, -0.4]} f={f} yaw={walkR ? -Math.PI / 2 : undefined} ft={walkR ? 0 : 0.7} pose={walkR ? { mood: "worry", walk: t * 6, speed: 0.5 } : { mood: "suspicious", arms: "down" }} /></Dunia>);
};
const Teras: React.FC<Ctx> = ({ t, f }) => {
  const rx = Math.min(-0.4, -3.6 + (t - 35.5) * 1.3), walk = t > 35.5 && rx < -0.4;
  return (<Dunia mood="warm">
    <Tokoh look="lilis" p={[1.8, 0, 0.2]} f={f} ft={-0.5} pose={{ mood: t > 39.3 ? "smirk" : "smile", arms: t > 39.3 ? "chest" : "down", talk: talk(t, [100, 106]) }} />
    <Paket p={[3.3, 0, -1.4]} /><Paket p={[4.6, 0, -0.5]} label />
    <Tokoh look="riko" p={[rx, 0, 0.5]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.55} pose={walk ? { mood: "worry", walk: t * 6, speed: 0.5 } : { mood: t > 42.86 ? "suspicious" : "think", arms: "down", talk: talk(t, [88, 96]) }} /></Dunia>);
};

/* ---------- 18 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 3.4, B: Senja, k: shot.push(0.0, 3.4, { x: 0.15, ly: 1.9 }) },
  { a: 3.4, b: 6.98, B: Senja, k: shot.pan(3.4, 6.98, { x0: -0.8, x1: 6.0, ly: 1.7 }) },
  { a: 6.98, b: 10.94, B: Pagi, k: shot.track(6.98, 10.94, { x0: -5.5, x1: -0.6, ly: 1.7 }) },
  { a: 10.94, b: 13.5, B: Pagi, k: shot.close(10.94, 13.5, { x: -0.9, ly: 2.0 }) },
  { a: 13.5, b: 15.78, B: Pagi, k: shot.insert(13.5, 15.78, { x: -4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 15.78, b: 18.12, B: Pagi, k: shot.low(15.78, 18.12, { x: 1.0, ly: 2.4 }) },
  { a: 18.12, b: 20.6, B: Pagi, k: shot.insert(18.12, 20.6, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 20.6, b: 23.0, B: Pagi, k: shot.close(20.6, 23.0, { x: -0.9, ly: 2.0 }) },
  { a: 23.0, b: 25.68, B: Pagi, k: shot.pan(23.0, 25.68, { x0: 0.5, x1: 7.0, ly: 1.7 }) },
  { a: 25.68, b: 28.0, B: Pagi, k: shot.close(25.68, 28.0, { x: 1.0, ly: 2.1 }) },
  { a: 28.0, b: 30.46, B: Pagi, k: shot.dutch(28.0, 30.46, { x: 0.05, ly: 1.8 }) },
  { a: 30.46, b: 33.84, B: Pagi, k: shot.rack(30.46, 33.84, { x0: 0.05, x1: 7.0, ly: 1.8 }) },
  { a: 33.84, b: 35.5, B: Pagi, k: shot.track(33.84, 35.5, { x0: -0.9, x1: -4.5, ly: 1.7 }) },
  { a: 35.5, b: 39.3, B: Teras, k: shot.rack(35.5, 39.3, { x0: -2.0, x1: 1.8, ly: 1.7 }) },
  { a: 39.3, b: 42.86, B: Teras, k: shot.close(39.3, 42.86, { x: 1.8, ly: 2.1 }) },
  { a: 42.86, b: 45.4, B: Teras, k: shot.high(42.86, 45.4, { x: -0.4, ly: 1.7 }) },
  { a: 45.4, b: 47.9, B: Teras, k: shot.insert(45.4, 47.9, { x: 4.6, y: 0.5, z: -0.5, d0: 4.2, d1: 3.5 }) },
  { a: 47.9, b: 50.64, B: Teras, k: shot.hold(47.9, 50.64, { x: -0.4, ly: 1.9 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
