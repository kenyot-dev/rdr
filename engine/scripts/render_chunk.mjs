// usage: node scripts/render_chunk.mjs <CompId> <index> <count> <outFile>
// Merender SATU potongan frame (index dari 0..count-1) menjadi mp4 h264 tanpa audio.
// Env: GL (default swangle), CRF (default 18), FRAME_RANGE="a-b" (override untuk tes cepat), CONCURRENCY.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, ensureBrowser } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
export const plan = (total, count, i) => { const per = Math.ceil(total / count), a = i * per, b = Math.min(total - 1, (i + 1) * per - 1); return [a, b]; };
if (process.argv[1] && process.argv[1].endsWith("render_chunk.mjs")) {
  const [id, idxS, cntS, out] = process.argv.slice(2), idx = Number(idxS), cnt = Number(cntS);
  const gl = process.env.GL || "swangle";
  const pwDir = "/opt/pw-browsers";
  let browserExecutable = null;
  try { const d = fs.readdirSync(pwDir).find((x) => x.startsWith("chromium_headless_shell")); if (d) { const b = path.join(pwDir, d), s = fs.readdirSync(b).find((x) => x.startsWith("chrome-headless-shell")); if (s) browserExecutable = path.join(b, s, "chrome-headless-shell"); } } catch {}
  if (!browserExecutable) await ensureBrowser();
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), webpackOverride: (c) => c });
  const composition = await selectComposition({ serveUrl, id, browserExecutable, timeoutInMilliseconds: 120000, chromiumOptions: { gl } });
  const total = composition.durationInFrames;
  const [a, b] = process.env.FRAME_RANGE ? process.env.FRAME_RANGE.split("-").map(Number) : plan(total, cnt, idx);
  console.log(`chunk ${idx + 1}/${cnt}: frame ${a}-${b} (${b - a + 1}) dari total ${total}`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let last = -1;
  await renderMedia({
    serveUrl, composition, codec: "h264", crf: Number(process.env.CRF || 18), outputLocation: out, frameRange: [a, b],
    imageFormat: "jpeg", jpegQuality: 92, chromiumOptions: { gl }, browserExecutable, logLevel: "error",
    timeoutInMilliseconds: 120000,
    concurrency: process.env.CONCURRENCY ? Number(process.env.CONCURRENCY) : null,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`  ${p * 10}%`); } },
  });
  fs.writeFileSync(out.replace(/\.mp4$/, ".json"), JSON.stringify({ index: idx, count: cnt, from: a, to: b, frames: b - a + 1, total }));
  console.log("OK", out);
}
