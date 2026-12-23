// MENGAMBIL JATAH WARGA MISKIN — Part 7 "Hak Orang Miskin Bukan Milik Ketua RT". Tokoh: Pak Darman, Pak Hadi, Riko, Bu Lilis, Bu Nur (+ petugas, kang, gadis, anak). Cast WARGA v1.3.0.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3 } from "../style/kit";
import { CineLights } from "../style/cine";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { shot } from "../style/shots";
import { Kampung } from "../style/real-env";
import { MasjidLuarReal } from "../style/real-masjid";
import { Box, Cyl } from "../style/toon";
import { Txt, Wallet } from "../style/minimarket";
import { WARGA, WARGA_H } from "../style/characters";
import { talkWin, talking } from "../style/puppet";
import words from "../../public/words.json";
import type { Mood } from "../style/world";

export const meta = { id: "MengambilJatahPart7", durationInFrames: Math.ceil(62.16 * 30) };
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
const PapanEval: React.FC = () => (<Papan p={[7.2, 0, -1.2]}>
  <Txt p={[0, 2.8, 0.11]} s={[3.2, 0.45]} text="EVALUASI DATA PENERIMA" bg="#1f3a78" fs={0.16} />
  <Txt p={[0, 2.25, 0.11]} s={[2.9, 0.4]} text="Bu Nur - LAYAK" bg="#2e9f55" fs={0.22} />
  <Txt p={[0, 1.75, 0.11]} s={[2.9, 0.4]} text="Pak Dodi - LAYAK" bg="#2e9f55" fs={0.22} />
  <Txt p={[0, 1.25, 0.11]} s={[2.9, 0.4]} text="Pak Joko - DICORET" bg="#f4efe2" fg="#c0262d" fs={0.2} /></Papan>);
const Kertas: React.FC = () => <Box p={[0, 0, 0]} s={[0.5, 0.65, 0.04]} color="#f4efe2" line={2} />;
const Meja: React.FC<{ p: V3; paket?: boolean }> = ({ p, paket }) => (<group position={p}><Box p={[0, 0.85, 0]} s={[2.4, 0.12, 1.3]} color="#7a5232" line={2} /><Box p={[-1.0, 0.4, 0]} s={[0.14, 0.8, 1.1]} color="#5a3a22" /><Box p={[1.0, 0.4, 0]} s={[0.14, 0.8, 1.1]} color="#5a3a22" /><Box p={[-0.4, 0.93, 0.1]} s={[0.9, 0.04, 0.7]} color="#f4efe2" />
  {paket ? <><Box p={[0.5, 1.2, 0]} s={[0.7, 0.5, 0.5]} color="#e9dcb5" line={2} /><Box p={[0.5, 1.62, 0]} s={[0.6, 0.35, 0.45]} color="#e9dcb5" line={2} /></> : null}</group>);
const Kotak: React.FC = () => <Box p={[0, 0, 0]} s={[0.6, 0.45, 0.45]} color="#e9dcb5" line={2} />;
const DompetKosong: React.FC = () => <Wallet p={[0, 0, 0]} s={1.2} open={1} />;

/* ---------- babak ---------- */
const DuniaMasjid: React.FC<{ mood: Mood; children?: React.ReactNode }> = ({ mood, children }) => (<><CineLights mood={mood} /><MasjidLuarReal p={[0, 0, 0]} teks="MASJID AL-AMANAH" />{children}</>);
const Kampung1: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="tense">
  <Tokoh look="kang" p={[-4.6, 0, 0.8]} f={f} ft={0.5} pose={{ mood: "deadpan", arms: "down" }} />
  <Tokoh look="nur" p={[-3.2, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "sad", arms: "down" }} />
  <Tokoh look="hadi" p={[-1.7, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "deadpan", arms: "chest", talk: talk(t, [12, 22]) }} />
  <Tokoh look="riko" p={[-0.4, 0, 0.8]} f={f} ft={-0.3} pose={{ mood: "sad", arms: "down" }} />
  <Tokoh look="darman" p={[1.1, 0, 0.6]} f={f} ft={-0.5} pose={{ mood: "sad", hunch: 0.4, arms: "down", talk: talk(t, [0, 11]) }} />
  <Tokoh look="lilis" p={[2.5, 0, 0.7]} f={f} ft={-0.5} pose={{ mood: "sad", hunch: 0.25, arms: "chest" }} /></Dunia>);
const Serah: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm">{t > 10.92 && t < 14.98 ? <PapanEval /> : null}<Meja p={[1.9, 0, -0.5]} paket={t > 24.0} />
  <Tokoh look="petugas" p={[1.9, 0, -1.3]} f={f} ft={0} pose={{ mood: t < 8.5 ? "deadpan" : "smile", arms: "chest" }} />
  <Tokoh look="hadi" p={[-0.4, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "deadpan", arms: t < 10.9 ? "hold" : "chest", talk: talk(t, [12, 22]) }} />
  {t < 10.92 ? <Held p={[-0.4, 0, 0.8]} h={WARGA_H.hadi} tgt={[0.18, 0.4]}><Kertas /></Held> : null}
  <Tokoh look="riko" p={[-1.5, 0, 0.8]} f={f} ft={0.4} pose={{ mood: t > 24.58 ? "sad" : "worry", arms: "down" }} />
  {t >= 14.98 && t < 19.22 ? <><Tokoh look="nur" p={[-2.7, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "relief", arms: "hold", talk: talk(t, [31, 42]) }} /><Held p={[-2.7, 0, 0.8]} h={WARGA_H.nur} tgt={[0.15, 0.4]}><Kertas /></Held>
    <Tokoh look="kang" p={[-4.0, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "smile", arms: "hold" }} /><Held p={[-4.0, 0, 0.8]} h={WARGA_H.kang} tgt={[0.15, 0.4]}><Kertas /></Held>
    <Tokoh look="gadis" p={[-5.2, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "smile", arms: "hold" }} /><Held p={[-5.2, 0, 0.8]} h={WARGA_H.gadis} tgt={[0.15, 0.4]}><Kertas /></Held></> : null}</Dunia>);
const Kembali: React.FC<Ctx> = ({ t, f }) => {
  const dx = Math.max(0, t - 19.22) * 0.95, walk = t > 19.22 && t < 21.9, dxp = Math.min(2.4, -3.6 + dx);
  return (<Dunia mood="warm"><Meja p={[3.2, 0, -0.5]} paket={t > 22.6} />
    <Tokoh look="petugas" p={[3.2, 0, -1.3]} f={f} ft={0} pose={{ mood: "smile", arms: "chest" }} />
    <Tokoh look="darman" p={[walk ? dxp : 1.8, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "sad", hunch: 0.3, walk: t * 5, speed: 0.4 } : { mood: "sad", hunch: 0.35, arms: "down" }} />
    {walk ? <Held p={[dxp, 0, 0.8]} h={WARGA_H.darman} tgt={[0.1, 0.42]}><Kotak /></Held> : null}
    <Tokoh look="lilis" p={[walk ? dxp - 1.3 : 0.6, 0, 0.8]} f={f} yaw={walk ? Math.PI / 2 : undefined} ft={walk ? 0 : 0.5} pose={walk ? { mood: "sad", hunch: 0.25, walk: t * 5, speed: 0.4 } : { mood: "sad", hunch: 0.2, arms: "chest" }} />
    {walk ? <Held p={[dxp - 1.3, 0, 0.8]} h={WARGA_H.lilis} tgt={[0.1, 0.42]}><Kotak /></Held> : null}</Dunia>);
};
const Riko7: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="cool">
  <Tokoh look="riko" p={[-0.2, 0, 0.8]} f={f} ft={0.5} pose={{ mood: "sad", hunch: 0.3, arms: "down", talk: talk(t, [56, 64]) }} />
  <Tokoh look="darman" p={[1.6, 0, 0.3]} f={f} ft={-0.5} pose={{ mood: "sad", hunch: 0.35, arms: "down" }} /></Dunia>);
const RumahNur: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Cyl p={[0.5, 0.35, 1.2]} rt={0.5} rb={0.42} h={0.7} color="#3a78c2" />
  <Tokoh look="nur" p={[-0.8, 0, 0.9]} f={f} ft={0.3} pose={{ mood: t > 37.84 ? "smile" : "sad", hunch: t < 37.84 ? 0.4 : 0.1, arms: t < 34.26 ? "hold" : "down", talk: talk(t, [67, 86]) }} />
  {t >= 34.26 && t < 37.84 ? <Held p={[-0.8, 0, 0.9]} h={WARGA_H.nur} tgt={[0.12, 0.38]}><DompetKosong /></Held> : null}
  <Tokoh look="anak" p={[1.8, 0, 0.9]} f={f} ft={-0.4} pose={{ mood: "sad", arms: "down" }} /><Tokoh look="gadis" p={[2.8, 0, 0.8]} f={f} ft={-0.4} pose={{ mood: "worry", arms: "down" }} />
  {t >= 37.84 ? <Tokoh look="hadi" p={[-2.4, 0, 0.8]} f={f} ft={0.4} pose={{ mood: "smile", arms: "chest" }} /> : null}</Dunia>);
const Masjid: React.FC<Ctx> = ({ t, f }) => {
  const give = t > 54.5;
  return (<DuniaMasjid mood={t < 55.84 ? "warm" : "dusk"}>
    <Tokoh look="hadi" p={[-1.2, 0, 2.6]} f={f} ft={0.5} pose={{ mood: "deadpan", arms: "chest", talk: talk(t, [96, 139]) }} />
    {!give && t > 51.42 ? <Held p={[-1.2, 0, 2.6]} h={WARGA_H.hadi} tgt={[0.15, 0.42]}><Kotak /></Held> : null}
    <Tokoh look="nur" p={[0.5, 0, 2.7]} f={f} ft={-0.4} pose={{ mood: give ? "relief" : "sad", arms: "down" }} />
    {give ? <Held p={[0.5, 0, 2.7]} h={WARGA_H.nur} tgt={[-0.15, 0.42]}><Kotak /></Held> : null}
    <Tokoh look="anak" p={[1.7, 0, 2.8]} f={f} ft={-0.4} pose={{ mood: give ? "smile" : "sad", arms: "down" }} /><Tokoh look="gadis" p={[2.7, 0, 2.7]} f={f} ft={-0.4} pose={{ mood: give ? "smile" : "worry", arms: "down" }} />
    <Tokoh look="kang" p={[-2.6, 0, 2.7]} f={f} ft={0.4} pose={{ mood: give ? "smile" : "sad", arms: "down" }} /></DuniaMasjid>);
};

/* ---------- 20 shot (irama dari timing VO; kamera dicek tools/ci/check_camera.py) ---------- */
type S = { a: number; b: number; B: React.FC<Ctx>; k: Key[] };
const SH: S[] = [
  { a: 0.0, b: 3.2, B: Kampung1, k: shot.close(0.0, 3.2, { x: 1.1, ly: 2.0 }) },
  { a: 3.2, b: 6.16, B: Kampung1, k: shot.rack(3.2, 6.16, { x0: 1.1, x1: -2.4, ly: 1.8 }) },
  { a: 6.16, b: 8.5, B: Serah, k: shot.dutch(6.16, 8.5, { x: 0.8, ly: 1.8 }) },
  { a: 8.5, b: 10.92, B: Serah, k: shot.close(8.5, 10.92, { x: 1.9, ly: 2.0 }) },
  { a: 10.92, b: 14.98, B: Serah, k: shot.insert(10.92, 14.98, { x: 7.2, y: 2.1, z: -1.1, d0: 11, d1: 9.6 }) },
  { a: 14.98, b: 17.1, B: Serah, k: shot.close(14.98, 17.1, { x: -2.7, ly: 2.0 }) },
  { a: 17.1, b: 19.22, B: Serah, k: shot.pan(17.1, 19.22, { x0: -2.7, x1: -5.0, ly: 1.7 }) },
  { a: 19.22, b: 21.9, B: Kembali, k: shot.track(19.22, 21.9, { x0: -4.1, x1: -1.5, ly: 1.7 }) },
  { a: 21.9, b: 24.58, B: Kembali, k: shot.low(21.9, 24.58, { x: 2.5, ly: 2.2 }) },
  { a: 24.58, b: 28.86, B: Riko7, k: shot.push(24.58, 28.86, { x: -0.2, ly: 2.0 }) },
  { a: 28.86, b: 31.5, B: RumahNur, k: shot.crane(28.86, 31.5, { x: -0.8, ly: 1.8 }) },
  { a: 31.5, b: 34.26, B: RumahNur, k: shot.pan(31.5, 34.26, { x0: -0.8, x1: 2.2, ly: 1.7 }) },
  { a: 34.26, b: 37.84, B: RumahNur, k: shot.high(34.26, 37.84, { x: -0.8, ly: 1.8 }) },
  { a: 37.84, b: 40.2, B: RumahNur, k: shot.close(37.84, 40.2, { x: -0.8, ly: 2.0 }) },
  { a: 40.2, b: 42.54, B: RumahNur, k: shot.pull(40.2, 42.54, { x: -0.8, ly: 1.9 }) },
  { a: 42.54, b: 47.3, B: Masjid, k: shot.low(42.54, 47.3, { x: -1.2, ly: 2.4 }) },
  { a: 47.3, b: 51.42, B: Masjid, k: shot.dutch(47.3, 51.42, { x: 1.3, ly: 1.8 }) },
  { a: 51.42, b: 55.84, B: Masjid, k: shot.rack(51.42, 55.84, { x0: -1.2, x1: 0.5, ly: 1.9 }) },
  { a: 55.84, b: 57.88, B: Masjid, k: shot.close(55.84, 57.88, { x: -1.2, ly: 2.1 }) },
  { a: 57.88, b: 62.16, B: Masjid, k: shot.pull(57.88, 62.16, { x: 0.3, ly: 2.0 }) },
];
const Sc: React.FC<{ s: S; i: number }> = ({ s, i }) => <Scene first={i === 0} start={s.a} end={s.b} bg="#9fb7c9" env={s.B === Masjid ? { ground: "paving", horizon: "kampung" } : { ground: "dirt", horizon: "kampung" }}>
  {(c: Ctx) => <><Cam t={c.t} keys={s.k} /><s.B {...c} /></>}</Scene>;
export default () => (<AbsoluteFill>{SH.map((s, i) => <Sc key={i} s={s} i={i} />)}<Captions /></AbsoluteFill>);
