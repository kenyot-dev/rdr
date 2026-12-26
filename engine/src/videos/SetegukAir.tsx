// SETEGUK AIR DI DALAM SEPATU. Narator saja (tidak ada mulut bicara). Nabi & sahabat tidak digambar.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene, Ctx, Captions } from "../Main";
import { Person, V3, clamp, lerp } from "../style/kit";
import { CineLights, Atmos } from "../style/cine";
import { clampHandTarget } from "../style/puppet";
import { Cam, Key } from "../style/extra";
import { shot } from "../style/shots";
import { Ball, Cyl, Box } from "../style/toon";
import { Anjing, Sumur, Sepatu, Kain, Gurun, Palem, Hiasan } from "../style/hewan";
import { SUMUR, PEJALAN } from "../style/characters";
import type { Mood } from "../style/world";

export const meta = { id: "SetegukAir", durationInFrames: Math.ceil(87.1 * 30) };

const Dunia: React.FC<{ latar?: "kosong" | "sumur" | "ramai"; mood?: Mood; warna?: string; children?: React.ReactNode }> = ({ latar, children }) => { const t = useCurrentFrame() / 30; return (<><CineLights mood="warm" /><Atmos color="#efdcb8" near={13} far={62} /><Gurun warna="#dfae6c" /><Hiasan t={t} latar={latar} />{children}</>); };
const Dia: React.FC<{ p: V3; f: number; ciput?: boolean; ft?: number; yaw?: number; pose?: any }> = ({ p, f, ciput, ft, yaw, pose }) =>
  <Person p={p} h={3.1} look={ciput ? SUMUR.perempuanCiput : SUMUR.perempuan} f={f} yaw={yaw} pose={{ mood: "sad", arms: "down", ...pose, faceTurn: clamp(ft ?? 0, -0.15, 0.15), lookX: 0, lookY: 0, idle: 0 }} />;
const jalan = (t: number) => ({ walk: t * 6, speed: 0.45 });
const u = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

const Hook: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[0, 0, -3]} />
  <Dia p={[-0.95, 0, -0.5]} f={f} ciput ft={0.55} pose={{ mood: "relief", hunch: 0.35, armR: [0.3, 0.3] }} /><Anjing p={[0.7, 0, 0.3]} t={t} yaw={Math.PI} drink={0.7} calm /><Sepatu p={[-0.15, 0.05, 0.8]} s={0.6} isi t={t} /></Dunia>);
const SepatuAir: React.FC<Ctx> = ({ t }) => (<Dunia mood="warm"><Cyl p={[0, 0.2, 0]} rt={1.1} rb={1.3} h={0.4} color="#a98a74" /><Sepatu p={[-0.15, 0.4, 0]} s={1.25} isi t={t} /></Dunia>);
const Terik: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="kosong"><Sumur p={[1.5, 0, -7]} /><Dia p={[-0.8, 0, -2 + u(t, 5.2, 8)]} f={f} ft={0.25} pose={jalan(t)} /></Dunia>);
const Kelam: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="kosong"><Dia p={[lerp(-1, 0.4, u(t, 8, 10.4)), 0, 0]} f={f} ft={0.4} pose={{ ...jalan(t), hunch: 0.35 }} /></Dunia>);
const Dekati: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="kosong"><Sumur p={[1.3, 0, -1.5]} /><Dia p={[lerp(-2.2, -0.9, u(t, 10.4, 12.7)), 0, 0]} f={f} ft={0.5} pose={jalan(t)} /></Dunia>);
const Keliling: React.FC<Ctx> = ({ t }) => { const a = t * 1.5; return (<Dunia mood="warm"><Sumur p={[0, 0, 0]} /><Anjing p={[Math.cos(a) * 2, 0, Math.sin(a) * 2]} t={t} yaw={-a - Math.PI / 2} run /></Dunia>); };
const Haus: React.FC<Ctx> = ({ t }) => (<Dunia mood="warm"><Sumur p={[-1.6, 0, -4]} /><Anjing p={[-0.2, 0, 0]} t={t} s={1.15} yaw={-0.25} /></Dunia>);
const Rebah: React.FC<Ctx> = ({ t }) => (<Dunia mood="warm"><Sumur p={[-1.8, 0, -3]} /><Anjing p={[0, 0, 0]} t={t} s={1.3} lie={u(t, 18.5, 19.8)} /></Dunia>);
const Kosong: React.FC<Ctx> = () => (<Dunia mood="warm"><Sumur p={[0, 0, 0]} /></Dunia>);
const Lewat: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="ramai"><Sumur p={[-2.3, 0, -4]} />
  {[["tua", -0.9, -3], ["muda", 0.9, -4], ["ibu", 2.4, -5]].map(([k, x, z], i) => <Person key={i} p={[(x as number) + (t - 23.8) * 0.9, 0, z as number]} h={3} look={PEJALAN[k as "tua"]} f={f} yaw={Math.PI / 2 * 0.55} pose={{ mood: "deadpan", ...jalan(t + i) }} />)}
  <Anjing p={[-0.3, 0, 1]} t={t} lie={1} /></Dunia>);
const Dicibir: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="ramai">
  <Person p={[-2.2, 0, -5]} h={3} look={PEJALAN.tua} f={f} pose={{ mood: "suspicious", arms: "chest", faceTurn: 0.4 }} /><Person p={[2.3, 0, -5.5]} h={2.9} look={PEJALAN.ibu} f={f} pose={{ mood: "suspicious", faceTurn: -0.4 }} />
  <Dia p={[0, 0, 0.3]} f={f} pose={{ mood: "sad", hunch: 0.3 }} /></Dunia>);
const Berhenti: React.FC<Ctx> = ({ t, f }) => { const z = t < 30.4 ? lerp(-2.4, 0, u(t, 28.9, 30.4)) : 0; return (<Dunia mood="warm"><Dia p={[0, 0, z]} f={f} ft={0.3} pose={t < 30.4 ? jalan(t) : { mood: "sad" }} /></Dunia>); };
const Tatap: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[0.2, 0, -3.5]} /><Dia p={[-0.9, 0, 0]} f={f} ft={0.6} pose={{ mood: "sad", hunch: 0.3 }} /><Anjing p={[0.95, 0, 0.3]} t={t} yaw={Math.PI} lie={1} /></Dunia>);
const Tengok: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[0.8, 0, 0]} /><Dia p={[-0.9, 0, 0.2]} f={f} ft={0.65} pose={{ mood: "sad", hunch: 0.25 + 0.2 * u(t, 34, 35.5) }} /></Dunia>);
/* dalam sumur: cincin batu turun jauh ke bawah, air di dasar */
const Dalam: React.FC<Ctx> = ({ t }) => (<><CineLights mood="warm" /><group position={[0, 12, 0]}>
  {Array.from({ length: 11 }, (_, r) => Array.from({ length: 14 }, (_, i) => { const a = (i + (r % 2) * 0.5) / 14 * Math.PI * 2; return <Box key={`${r}-${i}`} p={[Math.cos(a) * 2, -r * 1.05, Math.sin(a) * 2]} s={[0.45, 0.98, 0.86]} rot={[0, -a, 0]} color={r < 3 ? "#b59a84" : r < 6 ? "#7f6c7a" : "#4f4766"} />; }))}
  <mesh position={[0, -11.4, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2, 32]} /><meshBasicMaterial color="#2f86b0" /></mesh>
  {[0, 1, 2].map((i) => { const q = (t * 0.6 + i / 3) % 1; return <mesh key={i} position={[0, -11.35, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[q * 1.7, q * 1.7 + 0.07, 40]} /><meshBasicMaterial color="#bfefff" transparent opacity={1 - q} /></mesh>; })}</group></>);
const Bingung: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[0.9, 0, -0.5]} /><Dia p={[-0.8, 0, 0.3]} f={f} pose={{ mood: "sad", headTilt: 0.1 }} /></Dunia>);
const H = 3.1;
/** posisi dunia tangan tokoh (dipotong ke jangkauan lengan) supaya benda menempel di tangan */
const tangan = (p: V3, x: number, y: number): V3 => { const [a, b] = clampHandTarget([x, y]); return [p[0] + a * H, p[1] + b * H, p[2] + 0.2]; };
const Aksi: React.FC<{ p: V3; f: number; R: [number, number]; L: [number, number]; hunch?: number; ciput?: boolean }> = ({ p, f, R, L, hunch = 0.3, ciput }) =>
  <Person p={p} h={H} sy={0} look={ciput ? SUMUR.perempuanCiput : SUMUR.perempuan} f={f} pose={{ mood: "sad", hunch, armR: R, armL: L, idle: 0 }} />;
/* jongkok, kedua tangan melepas sepatu */
const Lepas: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 41.2, 42.4), p: V3 = [-0.25, -0.5, 0]; const R: [number, number] = [0.2, lerp(0.24, 0.45, k)], L: [number, number] = [-0.02, lerp(0.24, 0.42, k)]; const h = tangan(p, R[0], R[1]);
  return (<Dunia><Sumur p={[1.9, 0, -3]} /><Aksi p={p} f={f} R={R} L={L} hunch={lerp(0.5, 0.2, k)} /><Sepatu p={[h[0] + 0.15, h[1] - 0.45, h[2] + 0.15]} s={0.65} t={t} rz={k * 0.2} /></Dunia>); };
/* melepas kerudung luar: dibentangkan jadi tali dengan dua tangan */
const Kerudung: React.FC<Ctx> = ({ t, f }) => { const k = u(t, 43, 44), p: V3 = [0, 0, 0]; const R: [number, number] = [lerp(0.08, 0.3, k), 0.45], L: [number, number] = [lerp(-0.08, -0.3, k), 0.45];
  return (<Dunia><Sumur p={[1.9, 0, -2.5]} /><Aksi p={p} f={f} R={R} L={L} ciput hunch={0.1} /><Kain a={tangan(p, L[0], L[1])} b={tangan(p, R[0], R[1])} r={0.05} sag={0.4} wave={0.08} t={t} /></Dunia>); };
/* mengikat sepatu ke ujung kerudung: tangan bergerak melingkar */
const Ikat: React.FC<Ctx> = ({ t, f }) => { const p: V3 = [0, 0, 0], c = Math.sin(t * 7) * 0.05 * (1 - u(t, 46.6, 47.2)); const R: [number, number] = [0.12 + c, 0.44 + Math.cos(t * 7) * 0.03], L: [number, number] = [-0.12 - c, 0.44]; const a = tangan(p, L[0], L[1]), b = tangan(p, R[0], R[1]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.12, a[2] + 0.1];
  return (<Dunia><Aksi p={p} f={f} R={R} L={L} ciput /><Kain a={a} b={m} r={0.035} sag={0.12} t={t} /><Kain a={b} b={m} r={0.035} sag={0.12} t={t} />
    <mesh position={m} scale={lerp(1.4, 1, u(t, 45, 46.8))}><torusGeometry args={[0.09, 0.03, 10, 24]} /><meshStandardMaterial color="#62448a" /></mesh><Sepatu p={[m[0] + 0.12, m[1] - 0.62, m[2]]} s={0.62} t={t} /></Dunia>); };
/* di bibir sumur: ulur atau tarik (naik) tali dengan dua tangan bergantian */
const Ulur: React.FC<Ctx & { a: number; b: number; naik?: boolean }> = ({ t, f, a, b, naik }) => { const k = u(t, a, b), p: V3 = [-1.15, 0, 0.2], g = Math.sin(t * 6) * 0.05; const R: [number, number] = [0.29, 0.43 + g], L: [number, number] = [0.14, 0.43 - g]; const h = tangan(p, R[0], R[1]);
  const y = naik ? lerp(0.3, 1.35, k) : lerp(1.35, 0.3, k), tepi: V3 = [0.35, 1.45, 0.4];
  return (<Dunia><Sumur p={[0.5, 0, 0]} rangka={false} /><Aksi p={p} f={f} R={R} L={L} ciput hunch={0.4} /><Kain a={tangan(p, L[0], L[1])} b={h} r={0.028} sag={0.02} t={t} /><Kain a={h} b={tepi} r={0.028} sag={0} t={t} /><Kain a={tepi} b={[0.38, y + 0.62, 0.4]} r={0.028} sag={0} t={t} /><Sepatu p={[0.5, y, 0.4]} s={0.62} isi={naik} t={t} /></Dunia>); };
const Turun: React.FC<Ctx & { a: number; b: number; naik?: boolean }> = ({ t, a, b, naik }) => { const k = u(t, a, b), y = naik ? lerp(-8, -0.2, k) : lerp(-0.2, -8, k), sw = Math.sin(t * 2.4) * 0.12; return (<><Dalam t={t} f={0} /><group position={[0, 12, 0]}><Kain a={[0, y + 6, 0.2]} b={[sw - 0.15, y + 0.95, 0]} r={0.028} sag={0} t={t} /><Sepatu p={[sw, y, 0]} s={1.15} isi={naik} t={t} /></group></>); };
const Minum: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[0.3, 0, -3.5]} /><Dia p={[-0.95, 0, 0]} f={f} ciput ft={0.6} pose={{ mood: "relief", hunch: 0.4, armR: [0.32, 0.3] }} /><Anjing p={[1.0, 0, 0.2]} t={t} yaw={Math.PI} drink={0.6} calm /><Sepatu p={[0.0, 0.35, 0.5]} s={0.62} isi t={t} rz={-0.35} /></Dunia>);
const Teguk: React.FC<Ctx> = ({ t }) => (<Dunia mood="warm"><Anjing p={[-0.8, 0, 0]} t={t} s={1.2} drink={0.75 + 0.2 * Math.sin(t * 12)} calm /><Sepatu p={[0.75, 0, 0.3]} s={0.85} isi t={t} /></Dunia>);
const Bukan: React.FC<Ctx> = ({ t, f }) => (<Dunia latar="ramai">{t < 59.3 ? <Person p={[0, 0, 0]} h={3} look={PEJALAN.muda} f={f} pose={{ mood: "smile" }} />
  : Array.from({ length: 36 }, (_, i) => <Cyl key={i} p={[((i % 4) - 1.5) * 0.55, 0.09 + Math.floor(i / 4) * 0.12, (i % 3) * 0.2]} rt={0.25} h={0.1} color={i % 2 ? "#e8b93e" : "#f4d062"} />)}</Dunia>);
const Hanya: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Sumur p={[1.4, 0, -4]} /><Dia p={[-0.9, 0, 0]} f={f} ciput ft={0.6} pose={{ mood: "relief", hunch: 0.35 }} /><Anjing p={[0.8, 0, 0.2]} t={t} yaw={Math.PI} calm /><Sepatu p={[-0.05, 0, 0.7]} s={0.55} isi t={t} /></Dunia>);
const Cahaya: React.FC<{ t: number }> = ({ t }) => (<group>
  {[-2.6, -1.3, 0, 1.3, 2.6].map((x, i) => <mesh key={i} position={[x, 6, -2.5]} rotation={[0, 0, x * -0.09]}><cylinderGeometry args={[0.08, 0.7 + 0.1 * Math.sin(t + i), 14, 16, 1, true]} /><meshBasicMaterial color="#ffe6a0" transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
  {Array.from({ length: 40 }, (_, i) => <Ball key={i} p={[Math.sin(i * 7.3) * 3, (i * 0.37 + t * 0.5) % 6, -1 + Math.cos(i * 3.1) * 2]} r={0.03} color="#fff0b0" ink={0} />)}</group>);
const Ampun: React.FC<Ctx> = ({ t, f }) => (<Dunia mood="warm"><Cahaya t={t} /><Dia p={[-0.6, 0, 0]} f={f} ciput ft={0.2} pose={{ mood: "relief", arms: "chest" }} /><Anjing p={[0.95, 0, 0.3]} t={t} yaw={Math.PI} calm /></Dunia>);
/* tanya jawab: halaman sunyi, TANPA tokoh */
const Halaman: React.FC<Ctx> = ({ t }) => (<Dunia latar="kosong">
  {[[-2.4, -3, 4.2], [2.5, -4, 4.8], [-3.4, -7, 5.2], [1.2, -8, 4.4], [-0.9, -10, 5.6], [3.9, -9, 5]].map(([x, z, h], i) => <Palem key={i} p={[x, 0, z]} h={h} />)}
  <mesh position={[0, 0.03, -2]} rotation={[-Math.PI / 2, 0, 0]} scale={[2, 1.1, 1]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#4fb3cf" roughness={0.25} /></mesh>
  {Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return <Ball key={i} p={[Math.cos(a) * 2.05, 0.08, -2 + Math.sin(a) * 1.13]} r={0.14} color="#a87752" s={[1.3, 0.7, 1]} ink={0.015} />; })}
  {[0, 1, 2].map((i) => { const q = (t * 0.4 + i / 3) % 1; return <mesh key={i} position={[0.3, 0.05, -2]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[q * 0.8, q * 0.8 + 0.03, 32]} /><meshBasicMaterial color="#e8fbff" transparent opacity={1 - q} /></mesh>; })}</Dunia>);
const Bernyawa: React.FC<Ctx> = ({ t }) => (<Dunia mood="warm"><Cahaya t={t} /><Palem p={[2.8, 0, -4]} h={4.5} /><Anjing p={[-1.0, 0, 0]} t={t} calm /><Anjing p={[1.1, 0, -1.2]} t={t + 1} s={0.75} yaw={Math.PI} calm />
  {Array.from({ length: 6 }, (_, i) => { const x = -2 + i * 0.8 + Math.sin(t + i) * 0.3, y = 3.1 + Math.sin(t * 1.7 + i * 2) * 0.35; return <group key={i} position={[x, y, -1]}><Ball p={[0, 0, 0]} r={0.04} color="#f4f0e8" s={[1.5, 0.9, 0.9]} />{[1, -1].map((k) => <Box key={k} p={[k * 0.22, Math.sin(t * 11 + i) * 0.12, 0]} s={[0.3, 0.04, 0.16]} rot={[0, 0, k * Math.sin(t * 11 + i) * 0.5]} color="#dcd6ca" />)}</group>; })}</Dunia>);
const Kecil: React.FC<Ctx> = ({ t }) => (<Dunia><Sepatu p={[0, 0, 0]} s={0.9} isi t={t} />
  {Array.from({ length: Math.floor(u(t, 77.8, 81.2) * 70) + 1 }, (_, i) => { const r = 0.8 + Math.sqrt(i) * 0.3, a = i * 2.4; return <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}><Cyl p={[0, 0.14, 0]} rt={0.025} h={0.28} color="#4f8a3c" line={1} /><Ball p={[0, 0.32 + Math.sin(t * 2 + i) * 0.02, 0]} r={0.14} color={["#ffffff", "#ff4f6d", "#8a5ad8"][i % 3]} s={[1, 0.65, 1]} ink={0.015} /></group>; })}</Dunia>);
const Akhir: React.FC<Ctx> = (c) => (<Hook {...c} />);

import * as THREE from "three";
type S = { a: number; b: number; B: React.FC<any>; k: Key[]; x?: any };
const L = 0.85; // titik pandang rendah => kaki & sepatu di atas pita subtitle
const SH: S[] = [
  { a: 0, b: 1.25, B: Teguk, k: shot.push(0, 1.25, { x: 0.3, ly: 0.8, z0: 5.8, z1: 5.0 }) },
  { a: 1.25, b: 2.38, B: Hook, k: shot.pull(1.25, 2.38, { ly: 0.85, z0: 8, z1: 9.5 }) },
  { a: 2.38, b: 5.25, B: SepatuAir, k: shot.insert(2.38, 5.25, { y: 1.0, d0: 7.5, d1: 6 }) },
  { a: 5.25, b: 8.0, B: Terik, k: shot.drone(5.25, 8.0, { ly: 0.8, z0: 22, z1: 9, y0: 10, y1: 2.2 }) },
  { a: 8.0, b: 10.4, B: Kelam, k: shot.low(8.0, 10.4, { ly: 1.2, z: 10 }) },
  { a: 10.4, b: 12.7, B: Dekati, k: shot.track(10.4, 12.7, { x0: -0.8, x1: 0.2, z: 9, ly: L }) },
  { a: 12.7, b: 16.0, B: Keliling, k: shot.high(12.7, 16.0, { ly: 0.3, z: 10 }) },
  { a: 16.0, b: 18.5, B: Haus, k: shot.close(16.0, 18.5, { x: 0.3, ly: 0.9, z0: 7, z1: 5.8 }) },
  { a: 18.5, b: 21.4, B: Rebah, k: shot.crane(18.5, 21.4, { ly: 0.3, dir: -1, z: 7.5 }) },
  { a: 21.4, b: 23.8, B: Kosong, k: shot.orbit(21.4, 23.8, { r: 9.5, ly: 0.9 }) },
  { a: 23.8, b: 25.95, B: Lewat, k: shot.pan(23.8, 25.95, { x0: -0.5, x1: 0.8, z: 10.5, ly: L }) },
  { a: 25.95, b: 28.95, B: Dicibir, k: shot.dutch(25.95, 28.95, { ly: 1.0, z0: 10.5, z1: 8 }) },
  { a: 28.95, b: 31.4, B: Berhenti, k: shot.push(28.95, 31.4, { ly: L, z0: 9.5, z1: 7.5 }) },
  { a: 31.4, b: 34.0, B: Tatap, k: shot.rack(31.4, 34.0, { x0: -0.6, x1: 0.7, z: 9, ly: L }) },
  { a: 34.0, b: 36.2, B: Tengok, k: shot.orbit(34.0, 36.2, { r: 9, ly: L, a0: 0.4, a1: -0.15 }) },
  { a: 36.2, b: 37.25, B: Dalam, k: shot.plunge(36.2, 37.25, { y: 4, h0: 18, h1: 15, z: -1.5 }) },
  { a: 37.25, b: 40.4, B: Bingung, k: shot.close(37.25, 40.4, { x: -0.5, ly: 1.7, z0: 8, z1: 6.5 }) },
  { a: 40.4, b: 43.0, B: Lepas, k: shot.push(40.4, 43.0, { ly: 0.8, z0: 8, z1: 6.6 }) },
  { a: 43.0, b: 44.8, B: Kerudung, k: shot.pan(43.0, 44.8, { x0: -0.3, x1: 0.3, z: 8.5, ly: 1.0 }) },
  { a: 44.8, b: 47.55, B: Ikat, k: shot.close(44.8, 47.55, { x: 0, ly: 1.05, z0: 6.8, z1: 5.6 }) },
  { a: 47.55, b: 48.9, B: Ulur, x: { a: 47.55, b: 48.9 }, k: shot.track(47.55, 48.9, { x0: -0.45, x1: -0.15, z: 6.8, ly: 1.1 }) },
  { a: 48.9, b: 50.35, B: Turun, x: { a: 48.9, b: 50.35 }, k: [{ t: 48.9, pos: [0, 13.5, 1.7], look: [0, 9, -0.4], fov: 55, roll: 0 }, { t: 50.35, pos: [0, 9, 1.75], look: [0, 4, -0.3], fov: 55, roll: 0.05 }] }, // cam:ok masuk ke dalam sumur
  { a: 50.35, b: 51.9, B: Turun, x: { a: 50.35, b: 51.9, naik: true }, k: [{ t: 50.35, pos: [0, 9, 1.75], look: [0, 4, -0.3], fov: 55, roll: -0.05 }, { t: 51.9, pos: [0, 14.6, 1.7], look: [0, 11.6, -0.3], fov: 55, roll: 0 }] }, // cam:ok ikut sepatu naik
  { a: 51.9, b: 53.4, B: Ulur, x: { a: 51.9, b: 53.3, naik: true }, k: shot.low(51.9, 53.4, { ly: 1.1, z: 6.8 }) },
  { a: 53.4, b: 55.55, B: Minum, k: shot.pull(53.4, 55.55, { ly: L, z0: 7.5, z1: 9.5 }) },
  { a: 55.55, b: 57.2, B: Teguk, k: shot.low(55.55, 57.2, { ly: 0.8, z: 7.5, dir: -1 }) },
  { a: 57.2, b: 61.5, B: Bukan, k: shot.orbit(57.2, 61.5, { r: 9.5, ly: L }) },
  { a: 61.5, b: 65.6, B: Hanya, k: shot.drone(61.5, 65.6, { ly: 0.8, z0: 8, z1: 16, y0: 2, y1: 7 }) },
  { a: 65.6, b: 68.9, B: Ampun, k: shot.crane(65.6, 68.9, { ly: 1.1, z: 9.5 }) },
  { a: 68.9, b: 73.9, B: Halaman, k: shot.track(68.9, 73.9, { x0: -0.7, x1: 0.7, z: 11, ly: 1.3 }) },
  { a: 73.9, b: 77.8, B: Bernyawa, k: shot.pull(73.9, 77.8, { ly: 1.2, z0: 8, z1: 11 }) },
  { a: 77.8, b: 81.65, B: Kecil, k: shot.high(77.8, 81.65, { ly: 0.2, z: 10 }) },
  { a: 81.65, b: 84.0, B: SepatuAir, k: shot.push(81.65, 84.0, { ly: 1.0, z0: 8, z1: 6.5 }) },
  { a: 84.0, b: 87.1, B: Akhir, k: shot.pull(84.0, 87.1, { ly: L, z0: 8, z1: 10 }) },
];

const SetegukAir: React.FC = () => (<AbsoluteFill style={{ background: "#000" }}>
  {SH.map((s, i) => (<Scene key={i} first={i === 0} start={s.a} end={s.b} bg="#3a2a3a" trans={i % 4 === 2 ? "zoom" : "ghost"} env={{ ground: "dirt", horizon: "none", weather: "cloudy" }}>
    {(c) => (<><s.B {...c} {...(s.x ?? {})} /><Cam t={c.t} keys={s.k} /></>)}
  </Scene>))}
  <Captions />
</AbsoluteFill>);
export default SetegukAir;
