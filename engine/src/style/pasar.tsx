// Prop pasar lama: lapak beratap kain, kantong uang, koin, gulungan catatan utang, karung gandum.
import React from "react";
import { Ball, Cyl, Box } from "./toon";
import { Gentong, Rumah, Palem } from "./hewan";
type V3 = [number, number, number];
export const Lapak: React.FC<{ p: V3; warna?: string }> = ({ p, warna = "#b5533c" }) => (<group position={p}>
  {[-1.6, 1.6].map((x) => <Cyl key={x} p={[x, 1.7, -0.5]} rt={0.07} h={3.4} color="#6b4228" />)}
  {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-1.5 + i * 0.5, 3.45, -0.2]} s={[0.5, 0.12, 1.3]} rot={[0.22, 0, 0]} color={i % 2 ? "#f1e3c2" : warna} line={2} />)}
  <Box p={[0, 0.55, 0]} s={[2.9, 1.1, 0.8]} color="#9a6a42" /><Box p={[0, 1.15, 0]} s={[3.1, 0.12, 0.95]} color="#b98a5a" />
  {[-1.05, -0.55, 0.85, 1.15].map((x, i) => <Ball key={x} p={[x, 1.33, 0.1]} r={0.15} color={["#c9372c", "#e0a13a", "#7a9a3c", "#c9372c"][i]} ink={0.015} />)}
</group>);
export const Kantong: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}>
  <Ball p={[0, -0.02, 0]} r={0.2} color="#8a5a32" s={[1.2, 0.9, 0.95]} ink={0.018} />
  <Cyl p={[0, 0.19, 0]} rt={0.14} rb={0.05} h={0.14} color="#9a683c" line={1.5} />
  <Cyl p={[0, 0.135, 0]} rt={0.078} h={0.04} color="#e8c04a" line={1} />
  <Cyl p={[0.08, 0.05, 0.19]} rt={0.012} h={0.17} rot={[0, 0, 0.35]} color="#e8c04a" line={0} />
  <Cyl p={[0, -0.03, 0.195]} rt={0.055} h={0.012} rot={[Math.PI / 2, 0, 0]} color="#f4d062" line={1} /></group>);
export const Koin: React.FC<{ p: V3; n?: number }> = ({ p, n = 12 }) => (<group position={p}>
  {Array.from({ length: n }, (_, i) => <Cyl key={i} p={[((i % 4) - 1.5) * 0.2, 0.025 + Math.floor(i / 4) * 0.055, (i % 3) * 0.05]} rt={0.09} h={0.045} color={i % 2 ? "#e8b93e" : "#f4d062"} line={1} />)}</group>);
/** catatan utang; coret 0..1 = garis hapus */
export const Gulungan: React.FC<{ p: V3; coret?: number; s?: number }> = ({ p, coret = 0, s = 1 }) => (<group position={p} scale={s}>
  <Box p={[0, 0, 0]} s={[0.46, 0.56, 0.03]} color="#f3e4bd" line={2} />{[0.29, -0.29].map((y) => <Cyl key={y} p={[0, y, 0.01]} rt={0.045} h={0.54} rot={[0, 0, Math.PI / 2]} color="#b98a4a" line={1.5} />)}
  {[0.14, 0.03, -0.08, -0.17].map((y) => <Box key={y} p={[-0.02, y, 0.022]} s={[0.3, 0.02, 0.005]} color="#7a5a3a" line={0} />)}
  {coret > 0 ? <Box p={[0, 0, 0.035]} s={[0.55 * coret, 0.05, 0.01]} rot={[0, 0, -0.75]} color="#d0342c" line={0} /> : null}
</group>);
export const Karung: React.FC<{ p: V3; kosong?: boolean }> = ({ p, kosong }) => (<group position={p}>
  <Ball p={[0, kosong ? 0.14 : 0.36, 0]} r={0.36} color="#cdaa74" s={kosong ? [1.3, 0.4, 1] : [1, 1.1, 0.9]} ink={0.02} />{kosong ? null : <Cyl p={[0, 0.8, 0]} rt={0.13} rb={0.08} h={0.14} color="#b9955f" />}</group>);

/** Tanah pasar berbatu (menutup pasir). */
export const Lantai: React.FC<{ warna?: string }> = ({ warna = "#c7a27a" }) => (<group>
  <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color={warna} roughness={1} /></mesh>
  {Array.from({ length: 150 }, (_, i) => { const x = ((i % 10) - 4.5) * 0.85 + (Math.floor(i / 10) % 2) * 0.4, z = 5 - Math.floor(i / 10) * 0.85; return <mesh key={i} position={[x, 0.016, z]} rotation={[-Math.PI / 2, 0, (i * 0.7) % 0.5]} receiveShadow><circleGeometry args={[0.3 + (i % 3) * 0.04, 6]} /><meshStandardMaterial color={i % 3 ? "#b8936c" : "#d3b089"} roughness={1} /></mesh>; })}
</group>);
const Peti: React.FC<{ p: V3; isi: string }> = ({ p, isi }) => (<group position={p}>
  <Box p={[0, 0.2, 0]} s={[0.7, 0.4, 0.55]} color="#a8744a" line={2} />{Array.from({ length: 6 }, (_, i) => <Ball key={i} p={[-0.22 + (i % 3) * 0.22, 0.45, -0.1 + Math.floor(i / 3) * 0.2]} r={0.11} color={isi} ink={0.012} />)}</group>);
/** Deretan lapak, rumah, barang dagangan, dan untaian kain: latar pasar. Tengah (|x|<2.2) dibiarkan lapang untuk tokoh. */
export const Pasar: React.FC = () => (<group>
  {[[-6.4, -11, 3, 2.8], [-3.1, -12, 2.8, 3.4], [0.1, -12.5, 3.2, 2.6], [3.4, -12, 2.8, 3.2], [6.6, -11, 3, 2.5]].map(([x, z, w, h], i) => <Rumah key={i} p={[x, 0, z]} w={w} h={h} />)}
  <Lapak p={[-3.3, 0, -4]} warna="#b5533c" /><Lapak p={[3.4, 0, -4.4]} warna="#3f7a8a" /><Lapak p={[0.3, 0, -8]} warna="#7a8a3f" /><Lapak p={[-5.4, 0, -7.5]} warna="#c08a2e" /><Lapak p={[5.6, 0, -7.8]} warna="#8a4a7a" />
  <Peti p={[-2.6, 0, -2.6]} isi="#d8432f" /><Peti p={[2.7, 0, -2.8]} isi="#e8a52f" /><Peti p={[-3.2, 0, -1.4]} isi="#7a9a3c" />
  <Karung p={[2.5, 0, -1.3]} /><Karung p={[3.1, 0, -1.9]} /><Gentong p={[-2.3, 0, -1.2]} /><Gentong p={[2.1, 0, -3]} s={1.2} />
  <Palem p={[-7.6, 0, -8]} h={5} /><Palem p={[7.8, 0, -9]} h={5.4} />
  {[-5.2, -9.5].map((z, r) => <group key={z}>{Array.from({ length: 17 }, (_, i) => <Box key={i} p={[-6 + i * 0.75, 4.6 + r * 0.3 - Math.sin((i / 16) * Math.PI) * 0.45, z]} s={[0.3, 0.34, 0.03]} rot={[0, 0, Math.PI / 4]} color={["#d8432f", "#f1e3c2", "#3f7a8a", "#e8a52f"][(i + r) % 4]} line={1} />)}</group>)}
</group>);
/** Gang permukiman: rumah tanah liat di kiri-kanan dan jemuran kain. */
export const Gang: React.FC = () => (<group>
  <Rumah p={[-3.5, 0, -3.2]} w={2.4} h={2.8} /><Rumah p={[3.5, 0, -3.6]} w={2.4} h={3.1} /><Rumah p={[-2.6, 0, -8]} w={2.8} h={3.3} /><Rumah p={[2.7, 0, -8.5]} w={2.8} h={2.7} /><Rumah p={[0, 0, -13]} w={3.4} h={3} />
  <Box p={[0, 3.6, -5.5]} s={[4.6, 0.03, 0.03]} color="#6b4228" line={0} />
  {[-1.4, -0.5, 0.6, 1.5].map((x, i) => <Box key={x} p={[x, 3.3, -5.5]} s={[0.5, 0.55, 0.03]} color={["#9a8466", "#7d6a55", "#b9a284", "#8a7458"][i]} line={1.5} />)}
</group>);
