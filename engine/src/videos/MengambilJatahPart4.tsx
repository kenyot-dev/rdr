// MENGAMBIL JATAH WARGA MISKIN — Part 4 "Data Warga Mulai Diperiksa". Tokoh: Riko, Pak Hadi, Pak Darman, Bu Nur (+ kang). Cast WARGA v1.3.0.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3 } from "../style/kit";
import { CineLights } from "../style/cine";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { shot } from "../style/shots";
import { Kampung } from "../style/real-env";
import { Ruko } from "../style/real-build";
import { Box, Cyl } from "../style/toon";
import { Txt } from "../style/minimarket";
import { WARGA, WARGA_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart4", durationInFrames: Math.ceil(47.04 * 30) };
const W = words as { start: number; end: number }[];
const talk = (t: number, ...r: [number, number][]) => talking(t, r.map(([a, b]) => talkWin(W, a, b)));

const Held: React.FC<{ p: V3; h: number; tgt: [number, number]; children: React.ReactNode }> = ({ p, h, tgt, children }) => { const o = hand(h, tgt); return <FaceGroup p={[p[0] + o[0], o[1], p[2] + 0.25]}>{children}</FaceGroup>; };
const Dunia: React.FC<{ mood: Mood; children?: React.ReactNode }> = ({ mood, children }) => (<><CineLights mood={mood} /><Kampung p={[-8, 0, -6]} seed={4} />{children}</>);
const Tokoh: React.FC<{ look: keyof typeof WARGA; p: V3; f: number; yaw?: number; ft?: number; pose?: any }> = ({ look, p, f, yaw, ft, pose }) => <Person p={p} h={WARGA_H[look]} look={WARGA[look]} f={f} yaw={yaw} pose={{ mood: "smile", arms: "down", faceTurn: ft, ...pose }} />;
const Papan: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => (<group position={p}>
  <Cyl p={[-1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" /><Cyl p={[1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" />
  <Box p={[0, 2.1, 0]} s={[3.4, 1.9, 0.18]} color="#f4efe2" />{children}</group>);
const PapanA: React.FC<{ x: number }> = ({ x }) => (<Papan p={[x, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="DAFTAR PENERIMA" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Bu Nur - DICORET" bg="#e6dccb" fg="#c0262d" fs={0.22} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Pak Dodi - DICORET" bg="#e6dccb" fg="#c0262d" fs={0.22} />
  <Txt p={[0, 1.25, 0.11]} s={[2.9, 0.4]} text="Bu Sari - DICORET" bg="#e6dccb" fg="#c0262d" fs={0.22} /></Papan>);
const PapanB: React.FC<{ x: number }> = ({ x }) => (<Papan p={[x, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="NAMA BARU DITAMBAH" bg="#1f3a78" fs={0.17} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Pak Joko - teman" bg="#2e9f55" fs={0.22} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Bu Rina - kerabat" bg="#2e9f55" fs={0.22} />
  <Txt p={[0, 1.25, 0.11]} s={[2.9, 0.4]} text="Pak Sapto - teman" bg="#2e9f55" fs={0.22} /></Papan>);
const PapanToko: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="DAFTAR PENERIMA" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.2, 0.11]} s={[3.0, 0.45]} text="Pak Anton" bg="#f4efe2" fg="#1a1a1a" fs={0.26} />
  <Txt p={[0, 1.7, 0.11]} s={[3.0, 0.4]} text="Pemilik Toko Maju Jaya" bg="#f4efe2" fg="#1a1a1a" fs={0.15} />
  <Txt p={[0, 1.2, 0.11]} s={[3.0, 0.45]} text="TERCATAT PENERIMA" bg="#2e9f55" fs={0.2} /></Papan>);
const Ponsel: React.FC = () => (<group><Box p={[0, 0, 0]} s={[0.34, 0.6, 0.05]} color="#16181f" line={2} /><Box p={[0, 0, 0.03]} s={[0.28, 0.5, 0.01]} color="#dfe8f5" /></group>);
const Buku: React.FC = () => <Box p={[0, 0, 0]} s={[0.55, 0.7, 0.08]} color="#3c5a8a" line={2} />;
const Karung: React.FC = () => <Box p={[0, 0, 0]} s={[0.7, 0.45, 0.4]} color="#c9ae7a" line={2} />;

/* ---------- babak ---------- */
const Balai: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool"><PapanA x={-2.4} /><PapanB x={2.4} /></Dunia>);
const Jalan: React.FC<Ctx> = ({ t, f }) => {
  const dx = Math.max(0, t - 11.2) * 1.0, walk = t > 11.2 && t < 15.58, hx = Math.min(3.4, -0.4 + dx), rx = Math.min(2.2, -1.7 + dx);
  return (<Dunia mood="cool">
    <Tokoh look="hadi" p={[walk ? hx : t >= 15.58 ? 3.4 : -0.4, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : -0.5} pose={walk ? { mood: "think", walk: t * 5, speed: 0.4 } : { mood: "worry", arms: "chest", talk: talk(t, [16, 23]) }} />
    <Tokoh look="riko" p={[walk ? rx : t >= 15.58 ? 2.2 : -1.7, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "worry", walk: t * 5, speed: 0.4 } : { mood: "sad", arms: "down" }} />
    {!walk && t < 11.2 ? <Held p={[-1.7, 0, 0.8]} h={WARGA_H.riko} tgt={[0.3, 0.32]}><Ponsel /></Held> : null}</Dunia>);
};
const Usaha: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool"><Ruko p={[5.5, 0, -9]} seed={7} w={15} d={14} text="TOKO MAJU JAYA" sign="#2f6bb5" />{t > 18.18 && t < 20.86 ? <PapanToko /> : null}
  <Tokoh look="hadi" p={[-1.5, 0, 0.9]} f={f} ft={0.5} pose={{ mood: "worry", arms: "point" }} /><Tokoh look="riko" p={[-0.2, 0, 0.9]} f={f} ft={0.4} pose={{ mood: "think", arms: "down" }} /></Dunia>);
const Warga: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool">
  <Tokoh look="nur" p={[-1.3, 0, 0.9]} f={f} ft={0.3} pose={{ mood: "sad", hunch: 0.4, arms: "down" }} /><Cyl p={[-0.1, 0.35, 1.3]} rt={0.5} rb={0.42} h={0.7} color="#3a78c2" />
  <Tokoh look="kang" p={[1.2, 0, 0.8]} f={f} ft={-0.3} pose={{ mood: "sad", hunch: 0.3, arms: "down" }} /><Held p={[1.2, 0, 0.8]} h={WARGA_H.kang} tgt={[0.1, 0.5]}><Karung /></Held></Dunia>);
const Pesan: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm">
  <Tokoh look="hadi" p={[-0.4, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t < 27.1 ? "deadpan" : "worry", arms: "chest", talk: talk(t, [56, 76]) }} />
  <Tokoh look="riko" p={[1.0, 0, 0.8]} f={f} ft={-0.5} pose={{ mood: t > 29.84 ? "smile" : "think", arms: "down" }} />
  {t >= 32.56 ? <><Tokoh look="nur" p={[-2.2, 0, 0.8]} f={f} ft={-0.4} pose={{ mood: "sad", arms: "down", talk: talk(t, [79, 84]) }} /><Tokoh look="kang" p={[2.4, 0, 0.9]} f={f} ft={0.4} pose={{ mood: "sad", arms: "down" }} /></> : null}
  {t >= 32.56 ? <Held p={[-0.4, 0, 0.8]} h={WARGA_H.hadi} tgt={[0.1, 0.3]}><Buku /></Held> : null}</Dunia>);
const Panggil: React.FC<Ctx> = ({ t, f }) => {
  const rx = Math.min(-0.2, -4.2 + (t - 39.6) * 1.3), walk = t > 39.6 && rx < -0.2;
  return (<Dunia mood="tense">
    <Tokoh look="darman" p={[1.2, 0, 0.5]} f={f} ft={-0.5} pose={{ mood: t > 39.6 ? "angry" : "deadpan", arms: t > 39.6 && t < 42 ? "point" : "chest", talk: talk(t, [94, 105]) }} />
    <Tokoh look="riko" p={[t < 39.6 ? -7 : rx, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "worry", walk: t * 6, speed: 0.5 } : { mood: "worry", arms: "down" }} /></Dunia>);
};

/* ---------- 17 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 3.78, B: Balai, k: shot.insert(0.0, 3.78, { x: -2.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 3.78, b: 7.88, B: Balai, k: shot.rack(3.78, 7.88, { x0: -2.4, x1: 2.4, ly: 2.0 }) },
  { a: 7.88, b: 11.2, B: Jalan, k: shot.low(7.88, 11.2, { x: -1.0, ly: 2.3 }) },
  { a: 11.2, b: 15.58, B: Jalan, k: shot.track(11.2, 15.58, { x0: -1.0, x1: 3.4, ly: 1.7 }) },
  { a: 15.58, b: 18.18, B: Usaha, k: shot.crane(15.58, 18.18, { x: -0.6, ly: 2.0 }) },
  { a: 18.18, b: 20.86, B: Usaha, k: shot.insert(18.18, 20.86, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 20.86, b: 24.94, B: Warga, k: shot.pan(20.86, 24.94, { x0: -1.3, x1: 1.2, ly: 1.7 }) },
  { a: 24.94, b: 27.1, B: Pesan, k: shot.close(24.94, 27.1, { x: -0.4, ly: 2.1 }) },
  { a: 27.1, b: 29.84, B: Pesan, k: shot.dutch(27.1, 29.84, { x: 0.3, ly: 1.8 }) },
  { a: 29.84, b: 32.56, B: Pesan, k: shot.push(29.84, 32.56, { x: 1.0, ly: 2.0 }) },
  { a: 32.56, b: 36.0, B: Pesan, k: shot.drone(32.56, 36.0, { x: 0.1, ly: 1.7 }) },
  { a: 36.0, b: 39.6, B: Panggil, k: shot.pull(36.0, 39.6, { x: 1.2, ly: 2.0 }) },
  { a: 39.6, b: 41.8, B: Panggil, k: shot.whip(39.6, 41.8, { x0: 1.2, x1: -1.0, ly: 1.8 }) },
  { a: 41.8, b: 44.2, B: Panggil, k: shot.close(41.8, 44.2, { x: -0.2, ly: 2.0 }) },
  { a: 44.2, b: 47.04, B: Panggil, k: shot.low(44.2, 47.04, { x: 0.5, ly: 2.2 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
