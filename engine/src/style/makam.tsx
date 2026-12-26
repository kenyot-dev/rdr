// Prop pemakaman & amal: tanah berumput, gundukan makam, keranda tertutup, peti harta, sajadah, cahaya amal.
import React from "react";
import * as THREE from "three";
import { Ball, Cyl, Box } from "./toon";
import { Palem } from "./hewan";
type V3 = [number, number, number];
export const Makam: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}>
  <Ball p={[0, 0.02, 0]} r={0.55} color="#8c5f3c" s={[1.7, 0.55, 0.9]} ink={0.025} />
  {[-0.95, 0.95].map((x) => <React.Fragment key={x}><Box p={[x, 0.35, 0]} s={[0.14, 0.62, 0.36]} color="#cfc8ba" line={2} /><Ball p={[x, 0.68, 0]} r={0.13} color="#cfc8ba" s={[0.55, 1, 1.35]} ink={0.015} /></React.Fragment>)}
</group>);
export const TanahMakam: React.FC = () => (<group>
  <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#c3ab74" roughness={1} /></mesh>
  {Array.from({ length: 70 }, (_, i) => { const x = ((i * 3.71) % 14) - 7, z = 4 - ((i * 2.33) % 16); return <group key={i} position={[x, 0, z]}>{[-0.3, 0, 0.3].map((a) => <mesh key={a} position={[a * 0.2, 0.11, 0]} rotation={[0, 0, -a]}><coneGeometry args={[0.03, 0.24, 5]} /><meshStandardMaterial color={i % 2 ? "#7d9a48" : "#99a95a"} /></mesh>)}</group>; })}
  {[[-3.4, -5], [3.2, -5.5], [-1.4, -8], [1.8, -8.5], [-4.8, -9], [4.9, -9.5], [0, -12]].map(([x, z], i) => <Makam key={i} p={[x, 0, z]} s={0.85} />)}
  {[[-5.2, -9, 4.8], [5.6, -8, 5.2]].map(([x, z, h], i) => <Palem key={i} p={[x, 0, z]} h={h} />)}
  {Array.from({ length: 13 }, (_, i) => <Box key={i} p={[-9 + i * 1.5, 0.55, -17]} s={[1.45, 1.1, 0.3]} color="#e8e4da" line={2} />)}
</group>);
export const Keranda: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Ball p={[0, 0.2, 0]} r={0.4} color="#2f7a5a" s={[3.2, 0.85, 0.9]} ink={0.025} />
  <Box p={[0, 0, 0]} s={[2.75, 0.14, 0.72]} color="#8a5a32" line={2.5} />
  {[0.33, -0.33].map((z) => <Cyl key={z} p={[0, -0.06, z]} rt={0.045} h={3.5} rot={[0, 0, Math.PI / 2]} color="#6b4228" />)}
  <Box p={[0, 0.54, 0]} s={[1.8, 0.04, 0.1]} color="#e0b84a" line={1} />
</group>);
export const PetiHarta: React.FC<{ p: V3; s?: number; tutup?: number }> = ({ p, s = 1, tutup = 0 }) => (<group position={p} scale={s}>
  <Box p={[0, 0.25, 0]} s={[0.95, 0.5, 0.6]} color="#8a4f2a" line={2.5} />
  {[-0.3, 0.3].map((x) => <Box key={x} p={[x, 0.25, 0.31]} s={[0.08, 0.52, 0.03]} color="#e0b84a" line={1} />)}
  <group position={[0, 0.5, -0.3]} rotation={[-(1 - tutup) * 1.9, 0, 0]}><Box p={[0, 0.07, 0.3]} s={[0.97, 0.16, 0.62]} color="#a8622f" line={2.5} /></group>
  {tutup < 0.8 ? Array.from({ length: 14 }, (_, i) => <Cyl key={i} p={[-0.33 + (i % 5) * 0.165, 0.52 + Math.floor(i / 5) * 0.05, -0.08 + (i % 3) * 0.1]} rt={0.085} h={0.045} color={i % 2 ? "#e8b93e" : "#f4d062"} line={1} />) : null}
</group>);
export const Sajadah: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.03, 0]} s={[1.7, 0.04, 2.2]} color="#2f6f62" line={2} /><Box p={[0, 0.055, 0]} s={[1.3, 0.02, 1.8]} color="#d9b257" line={0} /><Box p={[0, 0.07, 0]} s={[1.1, 0.02, 1.6]} color="#3b8576" line={0} /></group>);
/** Cahaya amal: bola terang berdenyut dengan butiran yang mengitarinya. */
export const Amal: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (<group position={p} scale={s}>
  {[0.18, 0.3, 0.46].map((r, i) => <mesh key={r}><sphereGeometry args={[r * (1 + 0.08 * Math.sin(t * 4 + i)), 24, 16]} /><meshBasicMaterial color={i ? "#ffd23f" : "#fffbe0"} transparent opacity={[1, 0.38, 0.16][i]} depthWrite={false} blending={i ? THREE.NormalBlending : THREE.NormalBlending} /></mesh>)}
  {Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 + t * 1.6; return <Ball key={i} p={[Math.cos(a) * 0.6, Math.sin(a * 1.7) * 0.3, Math.sin(a) * 0.6]} r={0.035} color="#fff3a0" ink={0} />; })}
</group>);

/** Uang kertas bertumpuk (rupiah: merah dan biru). */
export const Uang: React.FC<{ p: V3; n?: number; s?: number }> = ({ p, n = 9, s = 1 }) => (<group position={p} scale={s}>
  {Array.from({ length: n }, (_, i) => <group key={i} position={[((i % 3) - 1) * 0.36, 0.05 + Math.floor(i / 3) * 0.09, (i % 2) * 0.05]}><Box p={[0, 0, 0]} s={[0.32, 0.08, 0.2]} color={i % 2 ? "#d8584f" : "#4f86c6"} line={1.2} /><Box p={[0, 0, 0]} s={[0.07, 0.085, 0.205]} color="#f4ecd4" line={0} /></group>)}</group>);
/** Ponsel dengan layar menyala. */
export const Ponsel: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0, 0]} s={[0.2, 0.36, 0.04]} color="#1d1f26" line={2} /><Box p={[0, 0, 0.025]} s={[0.16, 0.3, 0.005]} color="#9fe0ff" line={0} /></group>);
