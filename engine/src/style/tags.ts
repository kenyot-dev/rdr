// KARTU TEKS (plat BERSAMBUNG, TIDAK BECUS!, JUDI, dst) — JANGAN selalu muncul.
// Default mode "major": hanya kartu yang ditandai major muncul (momen penting / titik balik). Kartu biasa disembunyikan.
// Aturan pakai (seri baru): maksimal 1 kartu major tiap ~3 adegan, tidak pernah di 2 adegan berurutan, tidak ada kartu di adegan dialog,
// dan adegan pertama (hook) tanpa kartu kecuali bagian dari tag/judul. Kartu penutup (BERSAMBUNG / TAMAT) memakai major.
export type TagMode = "major" | "all" | "off";
export const TAGS: { mode: TagMode } = { mode: "major" };
export const tagOn = (major?: boolean): boolean => TAGS.mode === "all" || (TAGS.mode === "major" && !!major);
