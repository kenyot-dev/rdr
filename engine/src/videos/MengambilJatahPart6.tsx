// MENGAMBIL JATAH WARGA MISKIN — Part 6 "Pengakuan di Hadapan Warga". Tokoh: Pak Darman, Pak Hadi, Riko, Bu Lilis, Bu Nur (+ kang, gadis, anak). Cast WARGA v1.3.0.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3 } from "../style/kit";
import { CineLights } from "../style/cine";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { shot } from "../style/shots";
import { Kampung } from "../style/real-env";
import { Box, Cyl } from "../style/toon";
import { Txt } from "../style/minimarket";
import { WARGA, WARGA_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart6", durationInFrames: Math.ceil(52.152 * 30) };
const W = words as { start: number; end: number }[];
const talk = (t: number, ...r: [number, number][]) => talking(t, r.map(([a, b]) => talkWin(W, a, b)));

const Held: React.FC<{ p: V3; h: number; tgt: [number, number]; children: React.ReactNode }> = ({ p, h, tgt, children }) => { const o = hand(h, tgt); return <FaceGroup p={[p[0] + o[0], o[1], p[2] + 0.25]}>{children}</FaceGroup>; };
const Dunia: React.FC<{ mood: Mood; children?: React.ReactNode }> = ({ mood, children }) => (<><CineLights mood={mood} /><Kampung p={[-8, 0, -6]} seed={4} />{children}</>);
const Tokoh: React.FC<{ look: keyof typeof WARGA; p: V3; f: number; yaw?: number; ft?: number; pose?: any }> = ({ look, p, f, yaw, ft, pose }) => <Person p={p} h={WARGA_H[look]} look={WARGA[look]} f={f} yaw={yaw} pose={{ mood: "smile", arms: "down", faceTurn: ft, ...pose }} />;
const Papan: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => (<group position={p}>
  <Cyl p={[-1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" /><Cyl p={[1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" />
  <Box p={[0, 2.1, 0]} s={[3.4, 1.9, 0.18]} color="#f4efe2" />{children}</group>);
const Ponsel: React.FC = () => (<group><Box p={[0, 0, 0]} s={[0.34, 0.6, 0.05]} color="#16181f" line={2} /><Box p={[0, 0, 0.03]} s={[0.28, 0.5, 0.01]} color="#dfe8f5" /></group>);
const Buku: React.FC = () => <Box p={[0, 0, 0]} s={[0.55, 0.7, 0.08]} color="#3c5a8a" line={2} />;
const PapanDaftar: React.FC = () => (<Papan p={[7.2, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="DAFTAR PENERIMA" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Pak Darman" bg="#ffe14a" fg="#c0262d" fs={0.24} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Bu Lilis" bg="#ffe14a" fg="#c0262d" fs={0.24} />
  <Txt p={[0, 1.25, 0.11]} s={[2.9, 0.4]} text="Riko" bg="#ffe14a" fg="#c0262d" fs={0.24} /></Papan>);
const PapanBukti: React.FC = () => (<Papan p={[7.2, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="BUKTI PERUBAHAN DATA" bg="#1f3a78" fs={0.17} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Bu Nur - dicoret" bg="#f4efe2" fg="#1a1a1a" fs={0.22} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Pak Joko - ditambah" bg="#f4efe2" fg="#1a1a1a" fs={0.22} />
  <Txt p={[0, 1.2, 0.11]} s={[3.0, 0.45]} text="Diubah oleh Ketua RT" bg="#f4efe2" fg="#c0262d" fs={0.19} /></Papan>);
const Kertas: React.FC = () => <Box p={[0, 0, 0]} s={[0.5, 0.65, 0.04]} color="#f4efe2" line={2} />;

/* ---------- babak: pertemuan warga di halaman balai ---------- */
const Pertemuan: React.FC<Ctx> = ({ t, f }) => {
  const mood = t < 6 ? "tense" : "warm";
  const dm = t < 3.55 ? "sad" : t < 16 ? "worry" : t < 21.2 ? "gulp" : t < 31.8 ? "worry" : t < 38.6 ? "sad" : t < 43.4 ? "gulp" : "sad";
  const armsD = t >= 16 && t < 21.2 ? "shrug" : t >= 38.6 && t < 43.4 ? "hold" : "down";
  const rz = t >= 21.2 ? 0.4 : 0.8;
  return (<Dunia mood={mood as Mood}>{t > 3.55 && t < 6.42 ? <PapanDaftar /> : null}{t > 23.5 && t < 25.8 ? <PapanBukti /> : null}
    <Tokoh look="kang" p={[-4.6, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t > 34 && t < 38.6 ? "angry" : "sad", arms: t > 34 && t < 38.6 ? "up" : "down", talk: talk(t, [80, 90]) }} />
    <Tokoh look="gadis" p={[-3.4, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t > 34 && t < 38.6 ? "angry" : "worry", arms: "down", talk: talk(t, [80, 90]) }} />
    <Tokoh look="anak" p={[-2.7, 0, 0.9]} f={f} ft={0.5} pose={{ mood: "sad", arms: "down" }} />
    <Tokoh look="nur" p={[-1.9, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "sad", hunch: 0.3, arms: "down", talk: talk(t, [28, 37]) }} />
    <Tokoh look="hadi" p={[-0.5, 0, 0.8]} f={f} ft={0.4} pose={{ mood: t > 43.4 ? "angry" : "deadpan", arms: t > 44.8 && t < 49.4 ? "point" : "chest", talk: talk(t, [18, 24], [102, 115]) }} />
    <Held p={[-0.5, 0, 0.8]} h={WARGA_H.hadi} tgt={[0.1, 0.3]}><Buku /></Held>
    <Tokoh look="riko" p={[0.7, 0, rz]} f={f} ft={-0.3} pose={{ mood: t >= 21.2 && t < 25.8 ? "angry" : "worry", arms: "down", talk: talk(t, [52, 60]) }} />
    {t >= 21.2 ? <Held p={[0.7, 0, rz]} h={WARGA_H.riko} tgt={[0.2, 0.32]}><Kertas /></Held> : null}
    <Tokoh look="darman" p={[2.1, 0, 0.6]} f={f} ft={-0.5} pose={{ mood: dm, hunch: t > 31.8 ? 0.35 : 0.15, arms: armsD, talk: talk(t, [0, 14], [38, 50], [92, 101]) }} />
    <Tokoh look="lilis" p={[3.3, 0, 0.7]} f={f} ft={-0.5} pose={{ mood: t >= 25.8 && t < 33 ? "cry" : "sad", hunch: 0.2, arms: "chest", talk: talk(t, [61, 73]) }} /></Dunia>);
};

/* ---------- 15 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 3.55, B: Pertemuan, k: shot.close(0.0, 3.55, { x: 2.1, ly: 2.0 }) },
  { a: 3.55, b: 6.42, B: Pertemuan, k: shot.insert(3.55, 6.42, { x: 7.2, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 6.42, b: 10.6, B: Pertemuan, k: shot.drone(6.42, 10.6, { x: -0.3, ly: 1.7 }) },
  { a: 10.6, b: 13.5, B: Pertemuan, k: shot.close(10.6, 13.5, { x: -1.9, ly: 2.0 }) },
  { a: 13.5, b: 16.0, B: Pertemuan, k: shot.pan(13.5, 16.0, { x0: -4.4, x1: -2.4, ly: 1.7 }) },
  { a: 16.0, b: 18.6, B: Pertemuan, k: shot.dutch(16.0, 18.6, { x: 2.1, ly: 1.9 }) },
  { a: 18.6, b: 21.2, B: Pertemuan, k: shot.push(18.6, 21.2, { x: 2.1, ly: 2.0 }) },
  { a: 21.2, b: 23.5, B: Pertemuan, k: shot.track(21.2, 23.5, { x0: -0.8, x1: 1.0, ly: 1.8 }) },
  { a: 23.5, b: 25.8, B: Pertemuan, k: shot.insert(23.5, 25.8, { x: 7.2, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 25.8, b: 28.8, B: Pertemuan, k: shot.close(25.8, 28.8, { x: 3.3, ly: 2.0 }) },
  { a: 28.8, b: 31.8, B: Pertemuan, k: shot.dutch(28.8, 31.8, { x: 2.7, ly: 1.8 }) },
  { a: 31.8, b: 33.9, B: Pertemuan, k: shot.low(31.8, 33.9, { x: 2.1, ly: 2.3 }) },
  { a: 33.9, b: 36.3, B: Pertemuan, k: shot.pan(33.9, 36.3, { x0: -4.4, x1: -2.0, ly: 1.8 }) },
  { a: 36.3, b: 38.6, B: Pertemuan, k: shot.crane(36.3, 38.6, { x: -1.5, ly: 1.9 }) },
  { a: 38.6, b: 43.4, B: Pertemuan, k: shot.push(38.6, 43.4, { x: 2.1, ly: 2.0 }) },
  { a: 43.4, b: 46.0, B: Pertemuan, k: shot.close(43.4, 46.0, { x: -0.5, ly: 2.0 }) },
  { a: 46.0, b: 49.4, B: Pertemuan, k: shot.low(46.0, 49.4, { x: -0.3, ly: 2.3 }) },
  { a: 49.4, b: 52.152, B: Pertemuan, k: shot.hold(49.4, 52.152, { x: 1.4, ly: 1.9 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
