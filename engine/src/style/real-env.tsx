// real-env.tsx (v24) — LINGKUNGAN SIAP PAKAI (preset) yang menggabungkan langit, tanah, jalan, rumah, pohon, kendaraan, tiang listrik, dll. Semua tanpa file gambar, deterministik.
//  <DuniaReal mood weather ground horizon />   dasar otomatis di <Scene> (gaya realistis): langit+awan+cakrawala+kabut+pantulan + tanah luas. Tidak perlu dipanggil manual.
//  <Komplek p seed houses opposite />          jalan komplek perumahan: trotoar (tempat tokoh, y = KOMPLEK.stageY), pagar+halaman+rumah di belakang, pohon trembesi, lampu jalan, tiang listrik+kabel, mobil/motor.
//  <RumahHalaman p seed floors />              satu rumah + halaman + pagar + pohon (adegan depan rumah).
//  <PasarLuar p seed />                        lorong pasar luar: ruko, warung terpal, tenda, kabel melintang, tumpukan dagangan, lantai beton basah.
//  <HalamanMasjid p seed />                    halaman masjid berpaving + pagar + pohon palem/kamboja + taman.
//  <Kampung p seed />                          gang kampung: jalan tanah/paving, rumah sederhana, bambu, pisang, kelapa.
// Konvensi: stage (tempat tokoh) di sekitar origin lokal; kamera biasanya di z positif memandang -z. p memindahkan seluruh preset.
import React from "react";
import * as THREE from "three";
import { Langit, Weather } from "./real-sky";
import { Tanah, Jalan, Genangan, SW_H } from "./real-ground";
import { Pohon, Palem, Pisang, Bambu, Semak, PagarTanaman, Rumput, TanamanPot } from "./real-flora";
import { Rumah, Ruko, Warung, Tenda, Pagar, TiangListrik, Kabel, LampuJalan, Mobil, Motor, std } from "./real-build";
import { Mood, rng, useWorld } from "./world";
import { moodStore, sceneFlags, SkyEnv, Burung } from "./real-sky";

type V3 = [number, number, number];
/** dasar dunia untuk setiap adegan (otomatis dari Scene). ground: jenis tanah luas. */
export const DuniaReal: React.FC<{ mood?: Mood; weather?: Weather; ground?: "concrete" | "grass" | "dirt" | "paving" | "asphalt"; horizon?: "kampung" | "kota" | "sawah" | "pantai" | "none"; sky?: boolean; t?: number }> = ({ mood, weather, ground = "concrete", horizon = "kampung", sky = true, t }) => {
  // adegan DALAM RUANGAN (ada <Ruang>, tanpa set luar): tanpa langit/awan/cakrawala/kabut/tanah luas — hanya pantulan cahaya + latar gelap di luar dinding.
  if (sceneFlags.indoor && !sceneFlags.outdoor) return (<>
    <SkyEnv mood={mood} weather={weather} />
    <mesh renderOrder={-50}><sphereGeometry args={[600, 16, 10]} /><meshBasicMaterial color="#2a241e" side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
  </>);
  return (<>
    {sky ? <Langit mood={mood} weather={weather} horizon={horizon} t={t} /> : null}
    {sky && weather !== "storm" ? <Burung t={t} /> : null}
    <Tanah kind={ground} s={[900, 900]} />
  </>);
};

/** penanda 'ini set luar ruangan' (dibaca DuniaReal) */
const Luar: React.FC = () => { sceneFlags.outdoor = true; return null; };
export const KOMPLEK = { stageY: SW_H, stageZ: 3.4, roadZ: 13, wallZ: 0, houseZ: -8 };

/** JALAN KOMPLEK. Tokoh di trotoar (y = KOMPLEK.stageY, z≈3.4). Rumah-rumah di belakang (z<0), jalan di depan (z 7..19), rumah seberang opsional. */
export const Komplek: React.FC<{ p?: V3; seed?: number; houses?: number; opposite?: boolean; cars?: boolean; trees?: boolean; wires?: boolean; w?: number }> = ({ p = [0, 0, 0], seed = 1, houses = 5, opposite = true, cars = true, trees = true, wires = true, w = 24 }) => {
  const R = rng(seed * 313 + 9), mood = useWorld().mood, night = mood === "night", dusk = mood === "dusk";
  const xs = Array.from({ length: houses }, (_, i) => (i - (houses - 1) / 2) * w);
  const spec = xs.map((x, i) => ({ x, fl: (R() < 0.35 ? 2 : 1) as 1 | 2, flip: i % 2 === 1, cp: R() < 0.3, s: seed * 10 + i }));
  return (<group position={p}><Luar />
    <Tanah kind="grass" s={[900, 900]} p={[0, -0.012, 0]} seed={seed} />
    <Jalan p={[0, 0, 13]} len={220} w={12} sw={5} sides={["-z", "+z"]} puddles={night || dusk ? 4 : 2} zebra={null} seed={seed + 1} />
    {/* halaman rumah: rumput + tanaman, pagar, rumah */}
    <Tanah kind="grass" s={[220, 10]} p={[0, 0.0, -5]} unit={5} seed={seed + 4} />
    <Rumput area={[200, 8]} p={[0, 0.02, -4.5]} n={4200} h={1.2} seed={seed + 2} />
    {spec.map((q, i) => (<group key={i}>
      <Rumah p={[q.x, 0, -8]} floors={q.fl} seed={q.s} flip={q.flip} carport={q.cp} w={18} d={16} />
      <Pagar p={[q.x, 0, 0]} len={w - 2} gate={q.cp ? q.x * 0 - 3 : null} seed={q.s} c={["#e6dcc4", "#d8dcd6", "#efe1cf"][q.s % 3]} />
      <TanamanPot p={[q.x + (q.flip ? 6 : -6), 0.24, -5.2]} h={2.6} seed={q.s} kind={q.s % 2 ? "broad" : "small"} />
      <Semak p={[q.x + (q.flip ? -3 : 3.5), 0, -3.2]} r={1.7} kind={q.s % 3 === 0 ? "flower" : "small"} seed={q.s + 4} n={70} />
      {R() < 0.6 ? <Motor p={[q.x + (q.flip ? 5 : -5), 0.02, -3.4]} rotY={R() * 0.6 - 0.3} color={["#d9402e", "#2c64b5", "#22252a", "#d9d2c0"][q.s % 4]} /> : null}
    </group>))}
    {trees ? xs.map((x, i) => <Pohon key={i} p={[x + w / 2, 0.0, 1.8]} h={i % 2 ? 24 : 20} kind={i % 3 === 0 ? "mangga" : "trembesi"} seed={seed + i * 3} />) : null}
    {trees ? [[-w * 1.2, -6], [w * 1.7, -6]].map(([x, z], i) => <Palem key={i} p={[x, 0, z]} h={22} lean={0.1} seed={seed + i} />) : null}
    {/* seberang jalan */}
    {opposite ? xs.slice(0, Math.max(2, houses - 1)).map((x, i) => (<group key={i}>
      <Rumah p={[x + 9, 0, 36]} rotY={Math.PI} floors={i % 2 ? 2 : 1} seed={seed * 7 + i} w={18} d={16} />
      <Pagar p={[x + 9, 0, 27.5]} len={w - 2} rotY={Math.PI} seed={seed + i} c="#dcd2bc" />
      {i % 2 ? <Pohon p={[x + 18, 0, 27]} h={18} kind="jambu" seed={seed + i} /> : null}
    </group>)) : null}
    {/* perabot jalan */}
    {[-1, 0, 1, 2, 3].map((k) => <LampuJalan key={k} p={[-w * 2 + k * w * 1.4, SW_H, 6.2]} h={17} flip on={night ? 1 : dusk ? 0.6 : 0} />)}
    {wires ? [-1.5, 0.5, 2.5].map((k, i) => (<React.Fragment key={i}><TiangListrik p={[k * w, SW_H, 5.6]} trafo={i === 1} />
      {i < 2 ? [-1.9, -0.6, 0.6, 1.9].map((dx, j) => <Kabel key={j} a={[k * w + dx, 21, 5.6]} b={[(k + 2) * w + dx, 21, 5.6]} sag={1.6} />) : null}</React.Fragment>)) : null}
    {cars ? <><Mobil p={[-w * 0.5, 0, 9.5]} color="#c9ccd2" /><Mobil p={[w * 1.2, 0, 16.6]} rotY={Math.PI} color="#6a1f24" kind="sedan" plat="D 1357 ABC" /></> : null}
  </group>);
};

/** SATU RUMAH + HALAMAN: rumah di z=-9, halaman berumput, pagar rendah di z=0, pohon, pot. Cocok untuk adegan di depan rumah. */
export const RumahHalaman: React.FC<{ p?: V3; seed?: number; floors?: 1 | 2; wall?: string }> = ({ p = [0, 0, 0], seed = 3, floors = 1, wall }) => (<group position={p}><Luar />
  <Tanah kind="grass" s={[900, 900]} p={[0, -0.012, 0]} seed={seed} />
  <Tanah kind="paving" s={[40, 9]} p={[0, 0, -4.8]} unit={4} seed={seed + 2} />
  <Rumput area={[60, 14]} p={[0, 0.02, -6]} n={3400} h={1.1} seed={seed} hole={[-16, 16, -9, -1]} />
  <Rumah p={[0, 0, -10]} seed={seed} floors={floors} wall={wall} />
  <Pagar p={[0, 0, 1]} len={48} gate={9} gateW={7} seed={seed} />
  <Pohon p={[-17, 0, -8]} h={22} kind="mangga" seed={seed + 1} /><Pohon p={[20, 0, -6]} h={19} kind="jambu" seed={seed + 2} />
  <Palem p={[-30, 0, -4]} h={24} lean={0.1} seed={seed} />
  <Semak p={[-10, 0, -1.5]} r={1.8} kind="flower" seed={seed + 3} /><Semak p={[10.5, 0, -1.6]} r={1.6} seed={seed + 4} />
  <TanamanPot p={[-7, 0.24, -6.6]} h={2.8} seed={seed} /><TanamanPot p={[7.4, 0.24, -6.6]} h={2.4} seed={seed + 1} kind="small" />
  <Motor p={[-9, 0.2, -5.4]} rotY={0.4} />
</group>);

/** LORONG PASAR LUAR: deret ruko & warung di seberang, tenda payung, kabel melintang, lantai beton basah, tumpukan dagangan. Stage di z≈0..8 (sejajar toko), kios seberang di z≈19+. */
export const PasarLuar: React.FC<{ p?: V3; seed?: number; xs?: number[] }> = ({ p = [0, 0, 0], seed = 5, xs = [-24, -8, 8, 24, 40] }) => {
  const R = rng(seed * 59 + 1);
  return (<group position={p}><Luar />
    <Tanah kind="concrete" s={[900, 900]} p={[0, -0.012, 0]} a="#8d897f" b="#aaa699" seed={seed} />
    <Tanah kind="concrete" s={[140, 30]} p={[10, -0.005, 12]} unit={4} a="#908c82" b="#aca89b" seed={seed + 1} />
    {[[-6, 11, 3.2], [14, 15, 2.4], [28, 10, 3.5], [2, 17, 1.8]].map(([x, z, r], i) => <Genangan key={i} p={[x, 0, z]} r={r} sx={1.8} rot={i} />)}
    {xs.map((x, i) => (i % 3 === 1
      ? <Warung key={i} p={[x, 0, 22]} rotY={Math.PI} seed={seed + i} w={13} d={9} terpal={i % 2 ? ["#2c64b5", "#f2f0ea"] : ["#d9402e", "#f2f0ea"]} />
      : <Ruko key={i} p={[x, 0, 22]} rotY={Math.PI} seed={seed + i * 5} w={15} d={14} text={["TOKO MAJU", "ATK JAYA", "SEMBAKO", "KELONTONG", "WARUNG IBU"][i % 5]} sign={["#c93a2e", "#2f6bb5", "#2f8a54", "#d9a21f"][i % 4]} buka={i % 2 === 0} />))}
    {[[-30, 9], [-17, 8], [30, 8], [44, 11]].map(([x, z], i) => <Tenda key={i} p={[x, 0, z]} r={4.4} color={["#d9402e", "#2f8a54", "#2c64b5", "#e5b43a"][i]} />)}
    {[-10, 6, 22].map((x, i) => <Kabel key={i} a={[x, 16, 21]} b={[x + 16, 16.5, 21]} sag={1.4} />)}
    {[-4, 16, 36].map((x, i) => <TiangListrik key={i} p={[x, 0, 19]} h={20} />)}
    {[-2, 18, 38].map((x, i) => [-1.9, -0.6, 0.6, 1.9].map((dx, j) => <Kabel key={i + "" + j} a={[x + dx - 2, 19, 19]} b={[x + dx + 18, 19, 19]} sag={1.7} />))}
    {/* latar belakang toko: deretan ruko lebih tinggi + pohon, agar di atas atap toko tidak kosong */}
    {[-34, -14, 8, 30].map((x, i) => <Ruko key={"b" + i} p={[x, 0, -22]} seed={seed + 40 + i} w={18} d={14} text={["APOTEK", "FOTO COPY", "BENGKEL", "WARUNG"][i]} sign={["#2f8a54", "#2f6bb5", "#d9a21f", "#c93a2e"][i]} buka={false} />)}
    <Pohon p={[-24, 0, -12]} h={26} kind="trembesi" seed={seed + 3} /><Pohon p={[18, 0, -12]} h={24} kind="mangga" seed={seed + 5} />
    <Motor p={[-18, 0, 17.5]} rotY={Math.PI * 0.5} color="#22252a" /><Motor p={[12, 0, 18]} rotY={-0.4} color="#2c64b5" />
    <Pohon p={[52, 0, 20]} h={20} kind="trembesi" seed={seed} /><Pohon p={[-38, 0, 22]} h={21} kind="mangga" seed={seed + 1} />
  </group>);
};

/** HALAMAN MASJID: paving luas, pagar rendah, taman rumput, pohon palem & kamboja. Masjid (MasjidPasar) tetap di origin; ini mengisi sekelilingnya. */
export const HalamanMasjid: React.FC<{ p?: V3; seed?: number }> = ({ p = [0, 0, 0], seed = 7 }) => (<group position={p}><Luar />
  <Tanah kind="grass" s={[900, 900]} p={[0, -0.012, 0]} seed={seed} />
  <Tanah kind="paving" s={[60, 40]} p={[0, -0.01, 6]} unit={4} a="#b5b1a6" b="#cdc8ba" seed={seed + 1} />
  <Rumput area={[120, 20]} p={[0, 0.0, -14]} n={3400} h={1.2} seed={seed} />
  <Rumput area={[26, 40]} p={[-40, 0.0, 6]} n={1800} h={1.2} seed={seed + 5} /><Rumput area={[26, 40]} p={[40, 0.0, 6]} n={1800} h={1.2} seed={seed + 6} />
  <Pagar p={[0, 0, 26]} len={58} gate={0} gateW={10} seed={seed} c="#efe8d2" h={2.8} />
  {[-15, -11.5, 12, 16].map((x, i) => <Palem key={i} p={[x, 0, 6 - (i % 2) * 4]} h={20 + (i % 2) * 4} lean={0.08} seed={seed + i} />)}
  <Pohon p={[-24, 0, -10]} h={24} kind="trembesi" seed={seed} /><Pohon p={[26, 0, -12]} h={22} kind="mangga" seed={seed + 2} /><Pohon p={[-8, 0, -22]} h={20} kind="mangga" seed={seed + 4} /><Semak p={[-9, 0, 3]} r={2} kind="flower" seed={seed} /><Semak p={[9.5, 0, 3.5]} r={1.8} seed={seed + 1} />
  <PagarTanaman p={[-14, 0, 18]} len={14} h={2.2} w={1.6} seed={seed} /><PagarTanaman p={[14, 0, 18]} len={14} h={2.2} w={1.6} seed={seed + 1} />
  <LampuJalan p={[-17, 0, 14]} h={13} /><LampuJalan p={[17, 0, 14]} h={13} flip />
</group>);

/** GANG KAMPUNG: jalan paving sempit, rumah sederhana berderet, bambu, pisang, kelapa, jemuran. */
export const Kampung: React.FC<{ p?: V3; seed?: number }> = ({ p = [0, 0, 0], seed = 9 }) => (<group position={p}><Luar />
  <Tanah kind="dirt" s={[900, 900]} p={[0, -0.012, 0]} seed={seed} />
  <Tanah kind="paving" s={[160, 8]} p={[0, 0, 4]} unit={4} a="#8f8c84" b="#a89a84" seed={seed + 1} />
  <Rumput area={[160, 18]} p={[0, 0, -4]} n={3400} h={1.1} seed={seed} />
  {[-36, -14, 8, 30].map((x, i) => <Rumah key={i} p={[x, 0, -6]} w={15} d={13} seed={seed + i * 3} roof={i % 2 ? 2 : 1} porch tandon={false} />)}
  <Bambu p={[-48, 0, -4]} h={22} n={14} seed={seed} /><Pisang p={[-24, 0, -2]} h={9} seed={seed} /><Pisang p={[20, 0, -1.5]} h={8} seed={seed + 1} />
  <Palem p={[-4, 0, -2]} h={24} lean={0.1} seed={seed} /><Palem p={[42, 0, -3]} h={22} lean={-0.12} seed={seed + 2} />
  <Pohon p={[48, 0, 1]} h={21} kind="mangga" seed={seed} /><Motor p={[-30, 0, -1]} rotY={0.2} color="#2c64b5" />
</group>);

void std; void moodStore;
