import React from "react";
import { Composition } from "remotion";
import "@fontsource/poppins/800.css";
import { Main } from "./Main";
import { Thumb, thumbDefaults } from "./Thumb";
// AUTO-REGISTER: setiap file di src/videos/*.tsx yang mengekspor `meta = { id, durationInFrames }` dan `default` (komponen)
// otomatis jadi Composition. Video baru TIDAK perlu mengedit Root.tsx. durationInFrames = ceil(durasi VO detik * 30).
declare const require: any;
const ctx = require.context("./videos", false, /\.tsx$/);
const videos: { meta: { id: string; durationInFrames: number; width?: number; height?: number }; default: React.FC }[] = ctx.keys().map((k: string) => ctx(k)).filter((m: any) => m.meta && m.default);
export const Root: React.FC = () => <>
  <Composition id="Main" component={Main} width={720} height={1280} fps={30} durationInFrames={60} />
  <Composition id="Thumb" component={Thumb} width={720} height={1280} fps={30} durationInFrames={1} defaultProps={thumbDefaults} />
  {videos.map((m) => <Composition key={m.meta.id} id={m.meta.id} component={m.default} width={m.meta.width ?? 720} height={m.meta.height ?? 1280} fps={30} durationInFrames={m.meta.durationInFrames} />)}
</>;
