import React from "react";
import { AbsoluteFill, Img } from "remotion";
// Overlay judul thumbnail 9:16. Dipakai oleh scripts/thumbnail.mjs (bg = data URL frame adegan tanpa caption).
// Judul maks 6 kata (termasuk PART N), huruf besar, Poppins ExtraBold, stroke hitam; baris terakhir kuning. pos: "top" | "bottom".
export type ThumbProps = { bg: string; title: string; pos?: "top" | "bottom" };
export const thumbDefaults: ThumbProps = { bg: "", title: "JUDUL VIDEO", pos: "top" };
const split = (t: string): string[] => {
  const w = t.trim().toUpperCase().split(/\s+/).filter(Boolean).slice(0, 6);
  if (w.length <= 2) return w.length === 2 ? [w[0], w[1]] : w;
  if (w.length === 3) return [w[0] + " " + w[1], w[2]];
  if (w.length === 4) return [w[0] + " " + w[1], w[2] + " " + w[3]];
  return [w.slice(0, -2).join(" "), w.slice(-2).join(" ")]; // 5-6 kata: baris terakhir = PART N (kuning)
};
export const Thumb: React.FC<ThumbProps> = ({ bg, title, pos = "top" }) => {
  const lines = split(title), longest = Math.max(...lines.map((l) => l.length), 1);
  const fs = Math.max(64, Math.min(150, Math.floor(640 / (longest * 0.66))));
  const top = pos === "top";
  return <AbsoluteFill style={{ background: "#000" }}>
    {bg ? <Img src={bg} style={{ width: 720, height: 1280 }} /> : null}
    <div style={{ position: "absolute", left: 0, right: 0, [top ? "top" : "bottom"]: 0, height: 560, background: `linear-gradient(${top ? "180deg" : "0deg"}, rgba(0,0,0,.62), rgba(0,0,0,0))` }} />
    <div style={{ position: "absolute", left: 30, right: 30, [top ? "top" : "bottom"]: top ? 90 : 150, textAlign: "center", fontFamily: "Poppins, Inter, Arial", fontWeight: 800, fontSize: fs, lineHeight: 1.0, WebkitTextStroke: `${Math.round(fs * 0.12)}px #000`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,.45)", transform: "rotate(-2deg)" }}>
      {lines.map((l, i) => <div key={i} style={{ color: i === lines.length - 1 ? "#ffd21f" : "#fff" }}>{l}</div>)}
    </div>
  </AbsoluteFill>;
};
