// Reusable props (v6). Daftar komponen: lihat rules/ACTION-LIBRARY.md.
// ALL text in the 3D world uses Poppins ExtraBold (weight 800).
import React from "react";
import { Easing } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3, clamp } from "./kit";
import { Glow } from "./props";

export const POP = "Poppins, Arial";

/** spring-ish scale for pop-in (0 before t0, overshoot, settles at 1) */
export const popK = (t: number, t0: number, d = 0.28) => (t < t0 ? 0.0001 : Math.max(0.0001, Easing.out(Easing.back(2.4))(clamp((t - t0) / d))));
export const Pop: React.FC<{ p: V3; k: number; rot?: V3; children: React.ReactNode }> = ({ p, k, rot, children }) => (
  <group position={p} rotation={rot} scale={k}>{children}</group>
);

/** flat text plate (multi-line with \n). fs = font size as a fraction of plate height per line */
export const Txt: React.FC<{ p: V3; s: [number, number]; text: string; bg?: string; fg?: string; fs?: number; frame?: string; rot?: V3; face?: boolean; stroke?: string }> = ({ p, s, text, bg, fg = "#fff", fs = 0.6, frame, rot, face, stroke }) => (
  <CanvasPlane p={p} s={s} rot={rot} face={face} frame={frame} px={[Math.round(s[0] * 200), Math.round(s[1] * 200)]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H);
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
    const ls = text.split("\n"), px = (H / ls.length) * fs * (ls.length > 1 ? 1.5 : 1);
    c.font = `800 ${px}px ${POP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    ls.forEach((l, i) => { const y = H / 2 + (i - (ls.length - 1) / 2) * px * 1.1 + px * 0.04; if (stroke) { c.strokeStyle = stroke; c.lineWidth = px * 0.16; c.strokeText(l, W / 2, y); } c.fillStyle = fg; c.fillText(l, W / 2, y); });
  }} />
);

/** rupiah banknote. 50.000 = blue, 100.000 = red, 20.000 = green */
export const Bill: React.FC<{ p: V3; s?: number; rot?: V3; face?: boolean; text?: string; color?: string }> = ({ p, s = 1, rot, face, text = "50.000", color = "#3b82c4" }) => (
  <CanvasPlane p={p} s={[1.1 * s, 0.56 * s]} rot={rot} face={face} px={[330, 168]} frame={INK} draw={(c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28);
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.arc(W * 0.2, H / 2, H * 0.3, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = `800 54px ${POP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, W * 0.62, H / 2 + 3);
  }} />
);

export const Coin: React.FC<{ p: V3; r?: number; rot?: V3 }> = ({ p, r = 0.5, rot = [Math.PI / 2, 0, 0] }) => (
  <group position={p}><Cyl p={[0, 0, 0]} rt={r} h={0.1} color="#ffc928" line={3} rot={rot} /><Cyl p={[0, 0, 0]} rt={r * 0.72} h={0.12} color="#ffe27a" line={2} rot={rot} /></group>
);

export const Wallet: React.FC<{ p: V3; s?: number; open?: number; rot?: V3 }> = ({ p, s = 1, open = 0, rot }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, 0]} s={[0.62, 0.44, 0.12]} color="#8a4b24" line={3} />
    <Box p={[0, 0.02, 0.07]} s={[0.54, 0.3, 0.03]} color="#f2d9b0" line={2} />
    <group position={[0, 0.22, 0.07]} rotation={[-open * 1.3, 0, 0]}><Box p={[0, -0.12, 0.02]} s={[0.62, 0.26, 0.05]} color="#a65f31" line={3} /><Ball p={[0, -0.2, 0.06]} r={0.045} color="#ffc928" ink={0.02} /></group>
  </group>
);

export const PayEnvelope: React.FC<{ p: V3; s?: number; rot?: V3; bills?: number }> = ({ p, s = 1, rot, bills = 4 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0.5 + 0.06 * bills, -0.03]} s={[1.2, 0.12 * bills, 0.08]} color="#3b82c4" line={2} />
    <Box p={[0, 0, 0]} s={[1.5, 1.0, 0.12]} color="#f4e3b8" line={4} />
    <CanvasPlane p={[0, 0, 0.07]} s={[1.4, 0.92]} px={[300, 184]} draw={(c, W, H) => {
      c.clearRect(0, 0, W, H); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.5); c.lineTo(W, 0); c.stroke();
      c.fillStyle = "#c0392b"; c.fillRect(W * 0.22, H * 0.52, W * 0.56, H * 0.34); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(W * 0.22, H * 0.52, W * 0.56, H * 0.34);
      c.fillStyle = "#fff"; c.font = `800 ${H * 0.24}px ${POP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GAJI", W / 2, H * 0.7);
    }} />
  </group>
);

/** counter with register; screen text + error flash; drawer slides out (0..1) */
export const Counter: React.FC<{ p: V3; w?: number; screen?: string; err?: boolean; drawer?: number; body?: string; top?: string; regX?: number }> = ({ p, w = 4, screen = "Rp 0", err, drawer = 0, body = "#e5483f", top = "#f7f2e6", regX }) => {
  const rx = regX ?? -w / 2 + 0.9;
  return (<group position={p}>
    <Box p={[0, 0.55, 0]} s={[w, 1.1, 1.5]} color={body} /><Box p={[0, 1.15, 0]} s={[w + 0.2, 0.1, 1.7]} color={top} />
    <Txt p={[0, 0.55, 0.77]} s={[Math.min(w * 0.6, 2.6), 0.5]} text="KASIR" bg="#fff6d6" fg="#c0392b" fs={0.72} frame={INK} />
    <Box p={[rx, 1.2 + 0.0, 0.35 + drawer * 0.5]} s={[0.9, 0.12, 0.7]} color="#1b1f33" line={2} />
    <Box p={[rx, 1.45, -0.15]} s={[0.95, 0.5, 0.7]} color="#2b3350" />
    <Box p={[rx, 1.82, -0.1]} s={[0.9, 0.46, 0.1]} color="#1b1f33" rot={[-0.25, 0, 0]} line={3} />
    <Txt p={[rx, 1.82, -0.04]} s={[0.78, 0.34]} rot={[-0.25, 0, 0]} text={screen} bg={err ? "#7a1020" : "#0e2a4a"} fg={err ? "#ff6a7a" : "#8fe0ff"} fs={0.5} />
    {err ? <Glow p={[rx, 1.85, 0.3]} r={0.9} color="rgba(255,60,80,1)" o={0.7} /> : null}
    <Box p={[w / 2 - 0.7, 1.32, 0.1]} s={[0.5, 0.16, 0.4]} color="#ffd23a" line={2} /><Cyl p={[w / 2 - 1.5, 1.32, 0.0]} rt={0.14} h={0.28} color="#d8d8e0" line={2} />
  </group>);
};

export const Basket: React.FC<{ p: V3; s?: number; n?: number }> = ({ p, s = 1, n = 0 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0, 0]} s={[0.9, 0.5, 0.55]} color="#e5483f" line={3} /><Box p={[0, 0.25, 0]} s={[0.78, 0.03, 0.43]} color="#6b1a16" line={1} />
    {Array.from({ length: n }, (_, i) => <Box key={i} p={[-0.2 + i * 0.22, 0.42, 0]} s={[0.2, 0.3, 0.2]} color={["#ffc928", "#2fd46a", "#7a54d6"][i % 3]} line={2} />)}
    <Box p={[0, 0.5, 0]} s={[0.9, 0.04, 0.04]} color="#9aa0b8" line={2} />
  </group>
);

/** drinks fridge: glass front drawn with bottles/cans */
export const Fridge: React.FC<{ p: V3; w?: number; h?: number; seed?: number }> = ({ p, w = 2.4, h = 4.4, seed = 1 }) => (
  <group position={p}>
    <Box p={[0, h / 2, 0]} s={[w, h, 0.9]} color="#e9eef8" />
    <CanvasPlane p={[0, h / 2, 0.47]} s={[w - 0.3, h - 0.4]} px={[Math.round((w - 0.3) * 90), Math.round((h - 0.4) * 90)]} frame="#2b3350" draw={(c, W, H) => {
      c.fillStyle = "#cfe9ff"; c.fillRect(0, 0, W, H); const cols = ["#e5233a", "#2fd46a", "#ffc928", "#2f8cff", "#ff7a29", "#7a54d6"];
      for (let r = 0; r < 4; r++) { const y = H * (r + 1) / 4; c.fillStyle = "#9aa0b8"; c.fillRect(0, y - 8, W, 8); for (let k = 0; k < 7; k++) { c.fillStyle = cols[(seed + r * 2 + k) % cols.length]; c.fillRect(8 + k * (W / 7), y - H * 0.17, W / 7 - 10, H * 0.16); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(8 + k * (W / 7), y - H * 0.17, W / 7 - 10, H * 0.16); } }
      c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.35, 0); c.lineTo(W * 0.1, H); c.lineTo(-W * 0.15, H); c.fill();
    }} />
    <Box p={[0, h + 0.1, 0]} s={[w + 0.1, 0.2, 1.0]} color="#2b3350" line={3} />
  </group>
);

/** open Quran-style book on its own stand tilt: abstract ornament only (NO invented verse text) */
export const OpenBook: React.FC<{ p: V3; rot?: V3; glow?: number }> = ({ p, rot, glow = 1 }) => (
  <group position={p} rotation={rot}>
    <Box p={[0, 0, 0]} s={[3.1, 0.14, 2.0]} color="#0f5a44" line={4} />
    <Box p={[-0.74, 0.12, 0]} s={[1.42, 0.1, 1.8]} color="#fff3d2" rot={[0, 0, 0.06]} line={3} /><Box p={[0.74, 0.12, 0]} s={[1.42, 0.1, 1.8]} color="#fff3d2" rot={[0, 0, -0.06]} line={3} />
    {[-1, 1].map((sd) => (
      <CanvasPlane key={sd} p={[sd * 0.74, 0.185, 0]} rot={[-Math.PI / 2, 0, 0]} s={[1.3, 1.66]} px={[260, 332]} draw={(c, W, H) => {
        c.clearRect(0, 0, W, H); c.strokeStyle = "#c79a2b"; c.lineWidth = 7; c.strokeRect(10, 10, W - 20, H - 20); c.lineWidth = 3; c.strokeRect(24, 24, W - 48, H - 48);
        c.fillStyle = "#4a3a1a"; for (let r = 0; r < 11; r++) { let x = 48; const y = 62 + r * 22; while (x < W - 60) { const L = 14 + ((r * 37 + x * 7) % 5) * 7; c.fillRect(x, y, Math.min(L, W - 56 - x), 5); x += L + 9; } }
        c.fillStyle = "#c79a2b"; c.beginPath(); c.arc(W / 2, H - 52, 15, 0, 7); c.fill();
      }} />
    ))}
    <Box p={[0, 0.13, 0]} s={[0.06, 0.08, 1.8]} color="#c79a2b" line={1} />
    {glow > 0 ? <Glow p={[0, 0.7, 0.3]} r={2.6} color="rgba(255,226,140,1)" o={0.55 * glow} /> : null}
  </group>
);

export const Rehal: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.85, 0]} s={[0.14, 2.0, 0.5]} color="#7a4a2a" rot={[0, 0, 0.62]} line={3} /><Box p={[0, 0.85, 0]} s={[0.14, 2.0, 0.5]} color="#8a5a32" rot={[0, 0, -0.62]} line={3} />
    <Box p={[0, 1.62, 0]} s={[3.3, 0.12, 2.2]} color="#7a4a2a" rot={[0.35, 0, 0]} line={3} />
  </group>
);

export const Bubble: React.FC<{ p: V3; r?: number; k?: number; children?: React.ReactNode }> = ({ p, r = 1.3, k = 1, children }) => (
  <group position={p} scale={Math.max(k, 0.0001)}>
    <Ball p={[0, 0, 0]} r={r} color="#fff" s={[1.35, 1, 0.3]} /><Ball p={[-r * 0.9, r * 0.35, 0]} r={r * 0.6} color="#fff" s={[1, 1, 0.3]} /><Ball p={[r * 0.95, r * 0.3, 0]} r={r * 0.62} color="#fff" s={[1, 1, 0.3]} />
    <Ball p={[-r * 1.5, -r * 1.2, 0]} r={r * 0.2} color="#fff" s={[1, 1, 0.5]} /><Ball p={[-r * 1.2, -r * 0.85, 0]} r={r * 0.32} color="#fff" s={[1, 1, 0.5]} />
    <group position={[0, 0, 0.3]}>{children}</group>
  </group>
);

/** hanging red tag (origin = hang point) */
export const Tag: React.FC<{ p: V3; k?: number; swing?: number; text: string; w?: number; h?: number }> = ({ p, k = 1, swing = 0, text, w = 3.2, h = 0.9 }) => (
  <group position={p} rotation={[0, 0, swing]} scale={Math.max(k, 0.0001)}>
    <Box p={[0, -0.35, 0]} s={[0.05, 0.7, 0.05]} color={INK} line={1} />
    <Txt p={[0, -0.7 - h / 2, 0]} s={[w, h]} text={text} bg="#e5233a" fg="#fff" fs={text.includes("\n") ? 0.3 : 0.5} frame={INK} />
  </group>
);

/** small shop sign that lights up (on: 0..1) */
export const NeonSign: React.FC<{ p: V3; text: string; on: number; s?: [number, number] }> = ({ p, text, on, s = [4.4, 1.0] }) => (
  <group position={p}>
    <Txt p={[0, 0, 0]} s={s} text={text} bg={on > 0.5 ? "#12b85c" : "#2a4a3a"} fg={on > 0.5 ? "#ffffff" : "#6f8f7e"} fs={0.62} frame={INK} />
    {on > 0.5 ? <Glow p={[0, 0, 0.3]} r={3.2} color="rgba(60,255,150,1)" o={0.4 * on} /> : null}
  </group>
);

/** store shelf with snacks/bottles/cans (NOT books) */
export const ProductShelf: React.FC<{ p: V3; w?: number; h?: number; rows?: number; seed?: number; body?: string }> = ({ p, w = 3, h = 4.2, rows = 4, seed = 1, body = "#d9e2f2" }) => (
  <group position={p}>
    <Box p={[0, h / 2, 0]} s={[w, h, 0.7]} color={body} />
    <CanvasPlane p={[0, h / 2, 0.36]} s={[w - 0.2, h - 0.2]} px={[Math.round((w - 0.2) * 90), Math.round((h - 0.2) * 90)]} frame="#2b3350" draw={(c, W, H) => {
      c.fillStyle = "#eef3fb"; c.fillRect(0, 0, W, H);
      const cols = ["#e5233a", "#ffc928", "#2fd46a", "#2f8cff", "#ff7a29", "#7a54d6", "#ff4fa0", "#18b8b0"];
      let n = seed * 131;
      const rnd = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
      for (let r = 0; r < rows; r++) {
        const base = H * (r + 1) / rows - 6; let x = 8;
        while (x < W - 24) {
          const kind = Math.floor(rnd() * 3), col = cols[Math.floor(rnd() * cols.length)], iw = 22 + rnd() * 16, ih = (H / rows) * (0.5 + rnd() * 0.3);
          c.fillStyle = col; c.strokeStyle = "#0b0d1a"; c.lineWidth = 2.5;
          if (kind === 0) { c.fillRect(x, base - ih, iw, ih); c.strokeRect(x, base - ih, iw, ih); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(x + 3, base - ih * 0.62, iw - 6, ih * 0.22); }
          else if (kind === 1) { c.fillRect(x + 4, base - ih, iw - 8, ih); c.strokeRect(x + 4, base - ih, iw - 8, ih); c.fillStyle = "#fff"; c.fillRect(x + 7, base - ih * 0.55, iw - 14, ih * 0.25); }
          else { c.fillRect(x, base - ih * 0.7, iw, ih * 0.7); c.strokeRect(x, base - ih * 0.7, iw, ih * 0.7); c.fillStyle = "#cfd6e6"; c.fillRect(x, base - ih * 0.7, iw, 5); }
          x += iw + 5;
        }
        c.fillStyle = "#8a96b8"; c.fillRect(0, base, W, 7); c.strokeStyle = "#0b0d1a"; c.lineWidth = 2; c.strokeRect(0, base, W, 7);
      }
    }} />
  </group>
);

/** night sky with fine stars + crescent moon (no blobs) */
export const NightSky: React.FC<{ p: V3; s: [number, number]; t?: number }> = ({ p, s, t = 0 }) => (
  <CanvasPlane p={p} s={s} px={[Math.round(s[0] * 90), Math.round(s[1] * 90)]} draw={(c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#04141f"); g.addColorStop(1, "#0e4a5a"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { const x = ((i * 7919) % 1000) / 1000 * W, y = ((i * 104729) % 1000) / 1000 * H * 0.9, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = `rgba(255,250,225,${0.35 + 0.6 * tw})`; c.beginPath(); c.arc(x, y, 1 + (i % 3) * 0.7, 0, 7); c.fill(); }
    c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(W * 0.68, H * 0.26, H * 0.11, 0, 7); c.fill();
    c.fillStyle = g; c.beginPath(); c.arc(W * 0.68 + H * 0.05, H * 0.26 - H * 0.02, H * 0.1, 0, 7); c.fill();
  }} />
);
