// MENGAMBIL JATAH WARGA MISKIN — Part 5 "Ketua RT Mulai Terdesak". Tokoh: Pak Darman, Riko, Pak Hadi, Bu Lilis (+ Bu Nur, kang). Cast WARGA v1.3.0.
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

export const meta = { id: "MengambilJatahPart5", durationInFrames: Math.ceil(52.872 * 30) };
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
const PapanBukti: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="KETERANGAN WARGA" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Bu Nur - tidak didata" bg="#f4efe2" fg="#c0262d" fs={0.2} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Pak Dodi - tidak didata" bg="#f4efe2" fg="#c0262d" fs={0.2} />
  <Txt p={[0, 1.25, 0.11]} s={[2.9, 0.4]} text="Bu Sari - tidak didata" bg="#f4efe2" fg="#c0262d" fs={0.2} /></Papan>);
const PapanHadi: React.FC = () => (<Papan p={[4.4, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="CATATAN PAK HADI" bg="#1f3a78" fs={0.2} />
  <Txt p={[0, 2.2, 0.11]} s={[3.0, 0.45]} text="Warga memenuhi kriteria" bg="#2e9f55" fs={0.18} />
  <Txt p={[0, 1.6, 0.11]} s={[3.0, 0.5]} text="TIDAK PERNAH DIDATA" bg="#f4efe2" fg="#c0262d" fs={0.2} /></Papan>);
const Kertas: React.FC = () => <Box p={[0, 0, 0]} s={[0.5, 0.65, 0.04]} color="#f4efe2" line={2} />;
const Paket: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.45, 0]} s={[1.3, 0.9, 0.9]} color="#e9dcb5" /><Box p={[0, 0.92, 0]} s={[1.3, 0.06, 0.9]} color="#c9ba8d" line={2} /><Txt p={[0, 0.62, 0.46]} s={[1.1, 0.4]} text={"BANTUAN\nSEMBAKO"} bg="#1f5fbf" fs={0.26} /></group>);

/* ---------- babak ---------- */
// Teras siang: Pak Darman panik, menyuruh Riko menghapus foto, Riko menolak, Pak Darman membela diri
const Teras: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="tense">{t > 3.2 && t < 6.1 ? <PapanBukti /> : null}
  <Tokoh look="darman" p={[1.1, 0, 0.5]} f={f} ft={-0.5} pose={{ mood: t < 3.2 ? "gulp" : t < 11.4 ? "angry" : t > 19 ? "worry" : "deadpan", arms: t < 3.2 ? "head" : t > 6.2 && t < 8.8 ? "point" : t > 19 && t < 25 ? "shrug" : "chest", talk: talk(t, [13, 24], [40, 54]) }} />
  <Tokoh look="riko" p={[-0.6, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t < 11.62 ? "worry" : t < 13.3 ? "angry" : "sad", arms: "down", talk: talk(t, [28, 39]) }} />
  {t > 6 && t < 11.4 ? <Held p={[-0.6, 0, 0.8]} h={WARGA_H.riko} tgt={[0.2, 0.3]}><Ponsel /></Held> : null}</Dunia>);
const Warga: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool">
  <Tokoh look="nur" p={[-1.3, 0, 0.9]} f={f} ft={0.3} pose={{ mood: "sad", hunch: 0.35, arms: "down" }} />
  <Tokoh look="kang" p={[1.2, 0, 0.8]} f={f} ft={-0.3} pose={{ mood: "sad", hunch: 0.25, arms: "down" }} /></Dunia>);
const Hadi: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm">{t > 28.2 && t < 31.8 ? <PapanHadi /> : null}
  <Tokoh look="hadi" p={[-0.4, 0, 0.8]} f={f} ft={0.5} pose={{ mood: t < 28.2 ? "worry" : "deadpan", arms: "chest", talk: talk(t, [55, 70]) }} />
  <Tokoh look="riko" p={[1.0, 0, 0.8]} f={f} ft={-0.5} pose={{ mood: "think", arms: "down" }} />
  <Held p={[-0.4, 0, 0.8]} h={WARGA_H.hadi} tgt={[0.1, 0.3]}><Buku /></Held></Dunia>);
const Jalan: React.FC<Ctx> = ({ t, f }) => {
  const dx = Math.max(0, t - 31.84) * 1.0, hx = Math.min(4.0, -3.4 + dx), walk = t > 31.84 && t < 35.4 && hx < 4.0;
  return (<Dunia mood="warm">
    <Tokoh look="hadi" p={[hx, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : -0.5} pose={walk ? { mood: "deadpan", walk: t * 5, speed: 0.4 } : { mood: "deadpan", arms: "chest" }} />
    <Tokoh look="riko" p={[hx - 1.1, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "worry", walk: t * 5, speed: 0.4 } : { mood: "think", arms: "down" }} />
    <Tokoh look="nur" p={[hx - 2.1, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "sad", walk: t * 5, speed: 0.4 } : { mood: "sad", arms: "down" }} />
    <Tokoh look="kang" p={[hx - 3.1, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "sad", walk: t * 5, speed: 0.4 } : { mood: "sad", arms: "down" }} />
    <Held p={[hx, 0, 0.8]} h={WARGA_H.hadi} tgt={[0.1, 0.3]}><Kertas /></Held></Dunia>);
};
const RumahLilis: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Paket p={[3.4, 0, -0.8]} /><Paket p={[4.8, 0, -0.5]} /><Paket p={[4.1, 0.9, -0.7]} />
  <Tokoh look="lilis" p={[1.2, 0, 0.5]} f={f} ft={0.5} pose={{ mood: "worry", hunch: 0.15, arms: "chest", talk: talk(t, [81, 94]) }} /></Dunia>);
const Malam: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="night"><Paket p={[3.6, 0, -0.8]} /><Paket p={[5.0, 0, -0.5]} />
  <Tokoh look="lilis" p={[-0.5, 0, 0.7]} f={f} ft={0.5} pose={{ mood: t < 46.4 ? "sad" : "worry", arms: t < 46.4 ? "hold" : "down", talk: talk(t, [95, 103]) }} />
  <Tokoh look="darman" p={[1.2, 0, 0.5]} f={f} ft={t < 46.4 ? 0.6 : -0.5} pose={{ mood: t < 46.4 ? "deadpan" : "angry", arms: "chest", talk: talk(t, [104, 111]) }} /></Dunia>);

/* ---------- 17 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 3.2, B: Teras, k: shot.push(0.0, 3.2, { x: 1.4, ly: 2.1 }) },
  { a: 3.2, b: 6.2, B: Teras, k: shot.insert(3.2, 6.2, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 6.2, b: 8.8, B: Teras, k: shot.dutch(6.2, 8.8, { x: 0.3, ly: 1.8 }) },
  { a: 8.8, b: 11.5, B: Teras, k: shot.close(8.8, 11.5, { x: -0.6, ly: 2.0 }) },
  { a: 11.5, b: 13.4, B: Teras, k: shot.push(11.5, 13.4, { x: -0.6, ly: 2.1 }) },
  { a: 13.4, b: 17.0, B: Teras, k: shot.low(13.4, 17.0, { x: -0.6, ly: 2.3 }) },
  { a: 17.0, b: 19.0, B: Warga, k: shot.pan(17.0, 19.0, { x0: -1.3, x1: 1.2, ly: 1.7 }) },
  { a: 19.0, b: 22.0, B: Teras, k: shot.close(19.0, 22.0, { x: 1.1, ly: 2.1 }) },
  { a: 22.0, b: 25.0, B: Teras, k: shot.dutch(22.0, 25.0, { x: 0.3, ly: 1.8 }) },
  { a: 25.0, b: 28.2, B: Hadi, k: shot.crane(25.0, 28.2, { x: 0.3, ly: 1.9 }) },
  { a: 28.2, b: 31.84, B: Hadi, k: shot.insert(28.2, 31.84, { x: 4.4, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 31.84, b: 35.4, B: Jalan, k: shot.track(31.84, 35.4, { x0: -4.9, x1: -1.4, ly: 1.7 }) },
  { a: 35.4, b: 38.4, B: RumahLilis, k: shot.close(35.4, 38.4, { x: 1.2, ly: 2.0 }) },
  { a: 38.4, b: 42.42, B: RumahLilis, k: shot.rack(38.4, 42.42, { x0: 1.2, x1: 4.0, ly: 1.8 }) },
  { a: 42.42, b: 46.48, B: Malam, k: shot.high(42.42, 46.48, { x: 0.3, ly: 1.8 }) },
  { a: 46.48, b: 50.1, B: Malam, k: shot.low(46.48, 50.1, { x: 0.9, ly: 2.2 }) },
  { a: 50.1, b: 52.872, B: Malam, k: shot.hold(50.1, 52.872, { x: 0.3, ly: 1.9 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={{ ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
