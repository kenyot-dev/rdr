// usage: node scripts/check_clearance.mjs <engineDir> <compId> [step=10]
// Merender still kecil tiap <step> frame dengan inputProps.clearCheck=true. <Person set=...> dan <Cam set=...> mencatat "[CLEAR] ..." setiap kali
// tokoh/kamera menembus dinding atau benda padat (lihat style/colliders.ts). Exit 1 bila ada temuan. Hanya render stills — bukan render penuh.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const [eng, id, stepArg] = process.argv.slice(2); const step = Number(stepArg || 10);
const pw = (() => { try { return fs.readdirSync("/opt/pw-browsers").filter((d) => d.startsWith("chromium_headless_shell") && fs.statSync(`/opt/pw-browsers/${d}`).isDirectory()).map((d) => { const b = `/opt/pw-browsers/${d}`; const s = fs.readdirSync(b).find((x) => x.startsWith("chrome-headless-shell")); return `${b}/${s}/chrome-headless-shell`; })[0]; } catch { return undefined; } })();
const glFile = path.join(eng, "../.gl-flag"), gl = fs.existsSync(glFile) ? fs.readFileSync(glFile, "utf8").trim() : "swangle";
const serveUrl = await bundle({ entryPoint: path.join(eng, "src/index.ts"), webpackOverride: (c) => c });
const inputProps = { clearCheck: true };
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable: pw, chromiumOptions: { gl } });
const browser = await openBrowser("chrome", { browserExecutable: pw, chromiumOptions: { gl } });
const tmp = path.join(os.tmpdir(), `clear-${process.pid}.png`), found = new Map(); // pesan-tanpa-angka -> {frames:[], sample}
const frames = []; for (let f = 0; f < composition.durationInFrames; f += step) frames.push(f); frames.push(composition.durationInFrames - 1);
for (const fr of frames) {
  const msgs = [];
  await renderStill({ serveUrl, composition, frame: fr, output: tmp, scale: 0.1, inputProps, browserExecutable: pw, chromiumOptions: { gl }, puppeteerInstance: browser, onBrowserLog: (l) => { if (l.text.includes("[CLEAR]")) msgs.push(l.text.slice(l.text.indexOf("[CLEAR]") + 8)); } });
  for (const m of new Set(msgs)) { const key = m.replace(/-?\d+(\.\d+)?/g, "#"); const e = found.get(key) ?? { frames: [], sample: m }; e.frames.push(fr); found.set(key, e); }
}
await browser.close({ silent: true }); try { fs.unlinkSync(tmp); } catch {}
console.log(`check_clearance: ${id}: ${frames.length} frame diperiksa (tiap ${step})`);
if (!found.size) { console.log("check_clearance: OK (tidak ada tokoh/kamera yang menembus dinding atau benda)"); process.exit(0); }
console.log("check_clearance: GAGAL — temuan:");
for (const e of found.values()) console.log(`  - frame ${e.frames[0]}..${e.frames.at(-1)} (${e.frames.length}x): ${e.sample}`);
console.log("  Perbaiki: geser tokoh/kamera, atau ubah jalur jalan. Posisi benda ada di style/colliders.ts.");
process.exit(1);
