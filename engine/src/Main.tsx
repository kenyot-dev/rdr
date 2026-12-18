// STARTER composition. Claude: pola scene lihat file part terakhir di src/videos/.
// Inputs per video (made by the pipeline): public/words.json (word timings), public/script.json (script tokens WITH punctuation), audio VO saja dirakit workflow.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, Easing, Audio, staticFile, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Look } from "./style/puppet";
import { Rig, Person, Lights, seg, lerp, clamp } from "./style/kit";
import { Floor, WallDoor, Plant } from "./style/props";
import { Cine } from "./style/cine";
import { WorldCtx } from "./style/world";
import { DuniaReal } from "./style/real-env";
import { sceneFlags } from "./style/real-sky";
import type { Weather } from "./style/real-sky";
import words from "../public/words.json";
import SCRIPT from "../public/script.json";

export const FPS = 30, XFADE = 14, LEAD = XFADE, TAIL = 8; // XFADE = cross-dissolve 12-18 frame (14). Scene baru memudar masuk di atas scene lama selama XFADE+2 frame.
export const WALK = 3.4; // walk-cycle phase per world unit => feet never slide
export const hero: Look = { skin: "#fbe3c8", body: "#3f7bff", outfit: "shirt", pants: "#232946", hair: "short", hairColor: "#1b1b2a", shoe: "#1b1b2a" };
export type Ctx = { t: number; f: number };

export const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: "ghost" | "zoom" | "flash"; bg: string; cine?: boolean | React.ComponentProps<typeof Cine>; env?: Env; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, cine, env, children }) => {
  const from = Math.round(start * FPS) - (first ? 0 : LEAD), dur = Math.round(end * FPS) - from + TAIL;
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} first={first} trans={trans} bg={bg} cine={cine} env={env} children={children} /></Sequence>;
};
/** v24 DUNIA REALISTIS (default): langit+awan+cakrawala+kabut+pantulan + tanah luas di belakang SEMUA adegan. env menimpa per Scene:
 *  sky=false  -> tanpa langit (interior tertutup / latar studio berwarna bg); ground = jenis tanah luas; horizon = siluet jauh; weather = clear|cloudy|overcast|storm; mood menimpa mood bawaan.
 *  Dunia lama (toon, tanpa langit): render dengan inputProps {"world":"toon"}. */
export type Env = { sky?: boolean; ground?: "concrete" | "grass" | "dirt" | "paving" | "asphalt"; horizon?: "kampung" | "kota" | "sawah" | "pantai" | "none"; weather?: Weather };
const Inner: React.FC<{ from: number; first?: boolean; trans: string; bg: string; cine?: boolean | React.ComponentProps<typeof Cine>; env?: Env; children: (c: Ctx) => React.ReactNode }> = ({ from, first, trans, bg, cine = true, env, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS, { width: VW, height: VH } = useVideoConfig();
  sceneFlags.indoor = false; sceneFlags.outdoor = false; // direset tiap render adegan; <Ruang> / set luar mengisinya lagi (dibaca DuniaReal)
  const inp = getInputProps() as { world?: string; mood?: string; shadows?: boolean }, dio = inp.world !== "toon"; // v24: realistis = default // render ulang video apa pun dalam gaya diorama: inputProps {"world":"diorama"}
  const k = first ? 1 : clamp(f / (LEAD + 2));
  const sc = !first && trans === "zoom" ? lerp(1.35, 1, Easing.out(Easing.cubic)(k)) : 1;
  return (
    <AbsoluteFill style={{ opacity: first ? 1 : trans === "flash" ? 1 : k, transform: `scale(${sc})`, background: bg, filter: "saturate(1.32) contrast(1.07) brightness(1.02)" }}>
      <ThreeCanvas width={VW} height={VH} camera={{ fov: 50, position: [0, 2, 8], near: 0.1, far: 160 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />{dio ? <WorldCtx.Provider value={{ style: "diorama", mood: (inp.mood as any) ?? "warm", shadows: inp.shadows !== false }}>{children({ t, f })}{env?.sky === false ? null : <DuniaReal ground={env?.ground} horizon={env?.horizon} weather={env?.weather ?? (inp as { weather?: Weather }).weather} t={t} />}</WorldCtx.Provider> : children({ t, f })}
      </ThreeCanvas>
      {cine ? <Cine {...(cine === true ? {} : cine)} /> : null}
      {!first && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};

type G = { text: string; a: number };
const groups: G[] = (() => {
  const g: G[] = []; let cur: number[] = [];
  const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => String(SCRIPT[i]).replace(/[.,!?;:]$/, "")).join(" "), a: words[cur[0]].start }); cur = []; } };
  words.forEach((_, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]$/.test(String(SCRIPT[i]))) flush(); });
  flush(); return g;
})();
export const Captions: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  if ((getInputProps() as { noCaptions?: boolean }).noCaptions) return null; // thumbnail: tanpa caption (tools/ci/make_thumbnail.sh)
  const idx = groups.findIndex((g, i) => t >= g.a - 0.02 && t < (groups[i + 1]?.a ?? 99) - 0.02); const g = groups[Math.max(0, idx)];
  const sc = interpolate(t - g.a, [0, 0.12], [0.75, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.6)) });
  return <div style={{ position: "absolute", left: 30, right: 30, top: 880, textAlign: "center", fontFamily: "Poppins, Inter, Arial", fontWeight: 800, fontSize: 44, lineHeight: 1.05, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", transform: `scale(${sc})`, textShadow: "0 4px 0 rgba(0,0,0,.35)" }}>{g.text}</div>;
};

const Demo = ({ t, f }: Ctx) => (<>
  <Rig t={t} t0={0} t1={2} from={[1.5, 1.7, 7]} to={[0.4, 1.9, 5]} lookFrom={[0, 2, 0]} lookTo={[0, 2, 0]} />
  <Lights /><Floor kind="plank" a="#8a4a28" b="#7a3f22" unit={2} /><WallDoor z={-7} W={26} kind="wood" a="#b2713d" b="#a2662f" door={{ x: 4.6, w: 2.4, h: 4.2 }} base="#5a2e18" /><Plant p={[-3, 0, -4]} />
  <Person p={[0, 0, 0]} h={3.6} look={hero} f={f} pose={{ mood: "smile" }} />
</>);

export const Main: React.FC = () => {
  const f = useCurrentFrame(); void f; void seg;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* <Audio src={staticFile("mix.wav")} />  <- enable once public/mix.wav exists */}
      <Scene first start={0} end={2} bg="#925b32">{(c) => <Demo {...c} />}</Scene>
      <Captions />
    </AbsoluteFill>
  );
};
void Audio; void staticFile;
