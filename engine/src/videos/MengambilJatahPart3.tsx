// MENGAMBIL JATAH WARGA MISKIN — Part 3 "Nama yang Tidak Seharusnya Ada". Tokoh: Riko, Pak Darman, Bu Nur (+ warga: kang, gadis, anak). Cast WARGA v1.3.0.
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
import { Txt } from "../style/minimarket";
import { WARGA, WARGA_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart3", durationInFrames: Math.ceil(48.312 * 30) };
const W = words as { start: number; end: number }[];
const talk = (t: number, ...r: [number, number][]) => talking(t, r.map(([a, b]) => talkWin(W, a, b)));

const Held: React.FC<{ p: V3; h: number; tgt: [number, number]; children: React.ReactNode }> = ({ p, h, tgt, children }) => { const o = hand(h, tgt); return <FaceGroup p={[p[0] + o[0], o[1], p[2] + 0.25]}>{children}</FaceGroup>; };
const Dunia: React.FC<{ mood: Mood; children?: React.ReactNode }> = ({ mood, children }) => (<><CineLights mood={mood} /><Kampung p={[-8, 0, -6]} seed={4} /><Mobil p={[7.4, 0, -4.4]} rotY={-0.5} kind="sedan" color="#d7dbe2" />{children}</>);
const Tokoh: React.FC<{ look: keyof typeof WARGA; p: V3; f: number; yaw?: number; ft?: number; pose?: any }> = ({ look, p, f, yaw, ft, pose }) => <Person p={p} h={WARGA_H[look]} look={WARGA[look]} f={f} yaw={yaw} pose={{ mood: "smile", arms: "down", faceTurn: ft, ...pose }} />;
const Meja: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.85, 0]} s={[2.4, 0.12, 1.3]} color="#7a5232" line={2} /><Box p={[-1.0, 0.4, 0]} s={[0.14, 0.8, 1.1]} color="#5a3a22" /><Box p={[1.0, 0.4, 0]} s={[0.14, 0.8, 1.1]} color="#5a3a22" /><Box p={[-0.4, 0.93, 0.1]} s={[0.9, 0.04, 0.7]} color="#f4efe2" /><Box p={[0.5, 0.93, -0.1]} s={[0.7, 0.04, 0.55]} color="#e8d9a8" /></group>);
const Papan: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => (<group position={p}>
  <Cyl p={[-1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" /><Cyl p={[1.3, 0.8, 0]} rt={0.08} h={1.6} color="#5a3a22" />
  <Box p={[0, 2.1, 0]} s={[3.4, 1.9, 0.18]} color="#f4efe2" />{children}</group>);
const PapanDaftar: React.FC<{ hi: boolean }> = ({ hi }) => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="PENERIMA BANTUAN MISKIN" bg="#1f3a78" fs={0.17} />
  <Txt p={[0, 2.25, 0.11]} s={[2.8, 0.4]} text="1. Pak Hasan" bg="#f4efe2" fg="#1a1a1a" fs={0.26} />
  <Txt p={[0, 1.75, 0.11]} s={[2.8, 0.4]} text="2. Bu Lilis" bg={hi ? "#ffe14a" : "#f4efe2"} fg={hi ? "#c0262d" : "#1a1a1a"} fs={0.26} />
  <Txt p={[0, 1.25, 0.11]} s={[2.8, 0.4]} text="3. Pak Rudi" bg="#f4efe2" fg="#1a1a1a" fs={0.26} /></Papan>);
const PapanKeluarga: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="DATA KELUARGA DARMAN" bg="#1f3a78" fs={0.18} />
  <Txt p={[0, 2.2, 0.11]} s={[3.0, 0.45]} text="Pak Darman - Bu Lilis - Riko" bg="#f4efe2" fg="#1a1a1a" fs={0.15} />
  <Txt p={[0, 1.55, 0.11]} s={[3.0, 0.5]} text="STATUS: PENERIMA BANTUAN" bg="#f4efe2" fg="#c0262d" fs={0.15} /></Papan>);
const PapanGaji: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="SLIP PENGHASILAN" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.2, 0.11]} s={[3.0, 0.45]} text="Pak Darman" bg="#f4efe2" fg="#1a1a1a" fs={0.26} />
  <Txt p={[0, 1.55, 0.11]} s={[3.0, 0.5]} text="Penghasilan TETAP" bg="#f4efe2" fg="#2e7d32" fs={0.2} /></Papan>);
const Kertas: React.FC = () => <Box p={[0, 0, 0]} s={[0.5, 0.65, 0.04]} color="#f4efe2" line={2} />;
const Ponsel: React.FC<{ flash?: boolean }> = ({ flash }) => (<group><Box p={[0, 0, 0]} s={[0.34, 0.6, 0.05]} color="#16181f" line={2} />{flash ? <Box p={[0, 0.34, 0.04]} s={[0.55, 0.3, 0.03]} color="#fffbe0" /> : <Box p={[0, 0, 0.03]} s={[0.28, 0.5, 0.01]} color="#4d7cc8" />}</group>);

/* ---------- babak ---------- */
// 0-20.76: di rumah — Riko membaca daftar, lalu memeriksa dokumen di meja ayahnya
const Rumah: React.FC<Ctx> = ({ t, f }) => {
  const rx = t < 7.68 ? -3.2 : Math.min(1.4, -3.2 + (t - 7.68) * 1.4), walk = t >= 7.68 && rx < 1.4;
  const pap = t > 2.3 && t < 4.5 ? <PapanDaftar hi={t > 3.0} /> : t > 12.9 && t < 14.8 ? <PapanKeluarga /> : t > 15.24 && t < 17.9 ? <PapanGaji /> : null;
  return (<Dunia mood="warm"><Meja p={[3.4, 0, -0.4]} />{pap}
    <Tokoh look="riko" p={[rx, 0, 0.7]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.55}
      pose={walk ? { mood: "worry", walk: t * 6, speed: 0.5 } : { mood: t > 10.9 ? "shock" : t > 4.7 ? "think" : "worry", arms: "down" }} />
    {!walk && t < 7.68 ? <Held p={[-3.2, 0, 0.7]} h={WARGA_H.riko} tgt={[0.1, 0.3]}><Kertas /></Held> : null}</Dunia>);
};
const Rumahwide: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Meja p={[3.4, 0, -0.4]} />
  <Tokoh look="darman" p={[1.7, 0, 0.5]} f={f} ft={-0.4} pose={{ mood: "smile", arms: "chest" }} /></Dunia>);
// 20.76-34: Riko membandingkan daftar dengan tetangga
const Warga: React.FC<Ctx> = ({ t, f }) => {
  const rx = Math.min(-3.6, -9 + (t - 20.6) * 1.4), walk = t > 20.6 && rx < -3.6;
  return (<Dunia mood="cool">
    <Tokoh look="riko" p={[rx, 0, 0.6]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.6} pose={walk ? { mood: "worry", walk: t * 6, speed: 0.5 } : { mood: t > 30.76 ? "suspicious" : "worry", arms: "down" }} />
    {!walk ? <Held p={[-3.6, 0, 0.6]} h={WARGA_H.riko} tgt={[0.1, 0.3]}><Kertas /></Held> : null}
    <Tokoh look="nur" p={[-1.4, 0, 0.9]} f={f} ft={0.3} pose={{ mood: "sad", hunch: 0.4, arms: "down" }} /><Cyl p={[-0.2, 0.35, 1.3]} rt={0.5} rb={0.42} h={0.7} color="#3a78c2" />
    <Tokoh look="kang" p={[1.4, 0, 0.7]} f={f} ft={-0.3} pose={{ mood: "sad", arms: "down" }} />
    <Tokoh look="gadis" p={[3.2, 0, 0.8]} f={f} ft={-0.4} pose={{ mood: "worry", arms: "down" }} /><Tokoh look="anak" p={[4.2, 0, 0.9]} f={f} ft={-0.5} pose={{ mood: "sad", arms: "down" }} /></Dunia>);
};
// 34.18-40.4: bertanya, ayah marah
const Tanya: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="tense"><Meja p={[3.4, 0, -0.4]} />
  <Tokoh look="riko" p={[-0.6, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t > 36.4 ? "worry" : "sad", arms: "down", talk: talk(t, [81, 84]) }} />
  <Tokoh look="darman" p={[1.1, 0, 0.5]} f={f} ft={-0.5} pose={{ mood: t > 35.94 ? "angry" : "deadpan", arms: t > 38.4 ? "point" : "chest", talk: talk(t, [86, 94]) }} /></Dunia>);
// 40.36-48.3: malam, Riko memotret diam-diam
const Malam: React.FC<Ctx> = ({ t, f }) => {
  const rx = Math.min(1.9, -3.4 + (t - 40.36) * 1.5), walk = t > 40.36 && rx < 1.9, flash = t > 43.0 && t < 43.14;
  return (<Dunia mood="night"><Meja p={[3.4, 0, -0.4]} />{t > 42.9 && t < 45.58 ? <PapanDaftar hi={false} /> : null}
    <Tokoh look="riko" p={[rx, 0, 0.7]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.6} pose={walk ? { mood: "suspicious", walk: t * 4.5, speed: 0.35 } : { mood: "suspicious", arms: "down" }} />
    {!walk ? <Held p={[1.9, 0, 0.7]} h={WARGA_H.riko} tgt={[0.12, 0.3]}><Ponsel flash={flash} /></Held> : null}</Dunia>);
};

/* ---------- 17 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 2.3, B: Rumah, k: shot.push(0.0, 2.3, { x: -3.2, ly: 1.9 }) },
  { a: 2.3, b: 4.7, B: Rumah, k: shot.insert(2.3, 4.7, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 4.7, b: 7.68, B: Rumah, k: shot.high(4.7, 7.68, { x: -3.2, ly: 1.8 }) },
  { a: 7.68, b: 10.9, B: Rumah, k: shot.track(7.68, 10.9, { x0: -3.6, x1: 1.4, ly: 1.7 }) },
  { a: 10.9, b: 12.9, B: Rumah, k: shot.close(10.9, 12.9, { x: 1.4, ly: 2.0 }) },
  { a: 12.9, b: 15.24, B: Rumah, k: shot.insert(12.9, 15.24, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 15.24, b: 17.9, B: Rumah, k: shot.rack(15.24, 17.9, { x0: 1.4, x1: 4.4, ly: 2.0 }) },
  { a: 17.9, b: 20.76, B: Rumahwide, k: shot.crane(17.9, 20.76, { x: 2.4, ly: 1.8 }) },
  { a: 20.76, b: 24.9, B: Warga, k: shot.track(20.76, 24.9, { x0: -8.0, x1: -3.0, ly: 1.7 }) },
  { a: 24.9, b: 27.6, B: Warga, k: shot.dutch(24.9, 27.6, { x: -2.6, ly: 1.8 }) },
  { a: 27.6, b: 30.76, B: Warga, k: shot.pan(27.6, 30.76, { x0: -1.0, x1: 4.2, ly: 1.7 }) },
  { a: 30.76, b: 34.18, B: Warga, k: shot.push(30.76, 34.18, { x: -3.6, ly: 2.0 }) },
  { a: 34.18, b: 36.4, B: Tanya, k: shot.dutch(34.18, 36.4, { x: -0.6, ly: 1.9 }) },
  { a: 36.4, b: 38.4, B: Tanya, k: shot.close(36.4, 38.4, { x: 1.1, ly: 2.1 }) },
  { a: 38.4, b: 40.36, B: Tanya, k: shot.low(38.4, 40.36, { x: 1.1, ly: 2.3 }) },
  { a: 40.36, b: 42.9, B: Malam, k: shot.track(40.36, 42.9, { x0: -3.0, x1: 1.9, ly: 1.7 }) },
  { a: 42.9, b: 45.58, B: Malam, k: shot.insert(42.9, 45.58, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 45.58, b: 48.312, B: Malam, k: shot.hold(45.58, 48.312, { x: 1.9, ly: 1.9 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
