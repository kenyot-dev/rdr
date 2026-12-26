// Versi paket karakter: naikkan tiap ada perubahan (lihat stick3d-karakter/CHANGELOG.md)
export const KARAKTER_VERSI = "1.7.0";

// Character library — seri "MENIPU TIMBANGAN" (5 tokoh TERKUNCI sesuai 02-videos/menipu-timbangan/SERI.md, aturan kontinuitas 2-7).
// Pakai: import { CHAR } from "../style/characters"; <Person look={CHAR.rahmat} ... />
// Wajah, usia, bentuk tubuh, pakaian TIDAK boleh berubah antar part. Kostum lain = ID varian BARU (mis. rahmatRumah), jangan ubah ID ini.
import type { Look, Pose } from "./puppet";

export const CHAR = {
  // Pak Rahmat — 52 th, pemilik toko. Rambut pendek beruban (tertutup peci), kumis tipis, kemeja koko cokelat, celana kain hitam, peci hitam.
  rahmat: { skin: "#c78a5a", body: "#7b4a2b", sleeve: "#8a5733", trim: "#5c3519", outfit: "shirt", shirt: "#7b4a2b", bottom: "slacks", pants: "#17171e", shoe: "#2a1a12", headwear: "peci", hat: "#14141a", hair: "grey", hairColor: "#c9c9d2", mustache: "thin", mustacheColor: "#9a9aa4" },
  // Deni — 25 th, pegawai. Rambut hitam pendek, TUBUH KURUS (build slim), kemeja biru tua, celana panjang hitam.
  deni: { skin: "#d6a070", body: "#1f3a78", sleeve: "#27478c", trim: "#162a58", outfit: "shirt", shirt: "#1f3a78", bottom: "slacks", pants: "#1a1a22", shoe: "#2a2a34", hair: "short", hairColor: "#16110f", build: "slim" },
  // Bu Siti — 55 th, pelanggan tetap. Hijab hijau tua, gamis motif bunga, wajah sederhana sedikit keriput (tanpa bungkuk).
  siti: { skin: "#c99568", body: "#8a4a6e", trim: "#6b3453", outfit: "gamis", bottom: "skirt", pants: "#6b3453", shoe: "#5a4030", hijab: "#1f5a3a", hijabInner: "#cfe3d6", pin: "#e0b84a", pattern: "flower", patternColor: "#f6d98a", wrinkles: true },
  // Pak Husein — 60 th, pedagang beras sebelah. Rambut putih, janggut pendek putih, kemeja putih lengan panjang, sarung, peci hitam.
  husein: { skin: "#b98055", body: "#f2f2f6", sleeve: "#f2f2f6", trim: "#cfd2dc", outfit: "shirt", shirt: "#f2f2f6", bottom: "sarung", pants: "#2f5f86", shoe: "#4a3a2e", headwear: "peci", hat: "#14141a", hair: "grey", hairColor: "#e8e8ee", beard: "full", beardColor: "#e4e4ea", wrinkles: true },
  // Bu Aminah — 48 th, istri Pak Rahmat. Wajah oval, hijab abu-abu, gamis cokelat muda.
  aminah: { skin: "#d6a070", body: "#c9a57a", trim: "#a98458", outfit: "gamis", bottom: "skirt", pants: "#a98458", shoe: "#5a4030", hijab: "#8c909c", hijabInner: "#e3e5ea", pin: "#d9b64a" },
} satisfies Record<string, Look>;

// Pose siap pakai untuk character sheet (nama = label di sheet)
export const SHEET: { label: string; look: keyof typeof CHAR; pose: Omit<Pose, "t"> }[] = [
  { label: "Pak Rahmat (ramah)", look: "rahmat", pose: { mood: "smile", arms: "chest" } },
  { label: "Deni (cemas)", look: "deni", pose: { mood: "worry", nerv: 0.4 } },
  { label: "Bu Siti (tegas)", look: "siti", pose: { mood: "angry", arms: "point" } },
  { label: "Pak Husein (tegas)", look: "husein", pose: { mood: "deadpan", arms: "chest" } },
  { label: "Bu Aminah (pendiam)", look: "aminah", pose: { mood: "sad", hunch: 0.2 } },
];

// Keluarga (kakek, nenek, bapak, ibu, remaja, balita) — mengikuti 3 foto referensi pengguna. ID BARU, tidak mengubah tokoh seri Menipu Timbangan.
export const KELUARGA = {
  kakek: { skin: "#c98e5e", body: "#eef0f4", sleeve: "#eef0f4", trim: "#c3c8d4", outfit: "shirt", shirt: "#eef0f4", bottom: "slacks", pants: "#3a3a44", shoe: "#2a1a12", headwear: "peci", hat: "#17171d", hair: "grey", hairColor: "#e6e6ea", mustache: "thick", mustacheColor: "#eeeef2", glasses: "round", glassesColor: "#4a2e1c", wrinkles: true },
  nenek: { skin: "#d39a68", body: "#6d5a86", trim: "#4a3a60", outfit: "gamis", bottom: "skirt", pants: "#4a3a60", shoe: "#3a2a20", hijab: "#e8e4dc", hijabInner: "#e3ccb0", pin: "#d8cbe8", pattern: "flower", patternColor: "#d8cbe8", glasses: "round", glassesColor: "#4a2e1c", wrinkles: true },
  bapak: { skin: "#d09460", body: "#7a4a26", sleeve: "#7a4a26", trim: "#4e2d14", outfit: "shirt", shirt: "#7a4a26", bottom: "slacks", pants: "#1c1c22", shoe: "#2a1a12", hair: "swept", hairColor: "#37353d", mustache: "thick", mustacheColor: "#42404a", pattern: "flower", patternColor: "#d9a860" },
  ibu: { skin: "#dea470", body: "#2f7a4c", trim: "#1f4f33", outfit: "gamis", bottom: "skirt", pants: "#1f4f33", shoe: "#3a2a20", hijab: "#d9c7a0", hijabInner: "#e3ccb0", pin: "#e9e2c4", pattern: "flower", patternColor: "#e9e2c4", glasses: "round", glassesColor: "#4a2e1c" },
  remaja: { skin: "#dea470", body: "#24242c", sleeve: "#24242c", trim: "#14141a", outfit: "shirt", shirt: "#24242c", bottom: "jeans", pants: "#3a5f93", shoe: "#e8e8ee", hair: "swept", hairColor: "#1b1210" },
  balita: { skin: "#e6ae7a", body: "#f2bd2c", sleeve: "#f2bd2c", trim: "#c98d10", outfit: "shirt", shirt: "#f2bd2c", bottom: "jeans", pants: "#d6463c", shoe: "#3f8fd0", hair: "short", hairColor: "#1a0f0c", age: "kid" },
} satisfies Record<string, Look>;

// WARGA (v1.3.0) — cast baru dari 8 gambar referensi pengguna (17 Des 2026). KELUARGA di atas TERKUNCI, tidak diubah.
export const WARGA = {
  // Pak Hadi — 58 th. Peci hitam, koko putih, celana hitam, rambut & kumis putih-abu, kacamata bulat cokelat.
  hadi: { skin: "#c98550", body: "#eeeef4", sleeve: "#eeeef4", trim: "#aeabc0", outfit: "shirt", shirt: "#eeeef4", bottom: "slacks", pants: "#22222c", shoe: "#1e100a", headwear: "peci", hat: "#0e0e12", hair: "grey", hairColor: "#c9c5d6", mustache: "thick", mustacheColor: "#dedbe8", glasses: "round", glassesColor: "#5a2e18", wrinkles: true },
  // Pak Darman — 55 th, Ketua RT. Batik cokelat bermotif titik kuning, celana hitam, rambut abu gelap, kumis tebal.
  darman: { skin: "#d28a52", body: "#7c3f12", sleeve: "#7c3f12", trim: "#52260a", outfit: "shirt", shirt: "#7c3f12", bottom: "slacks", pants: "#101014", shoe: "#1e0b04", hair: "swept", hairColor: "#3a363e", mustache: "thick", mustacheColor: "#2c2a32", pattern: "flower", patternColor: "#e8b250" },
  // Bu Lilis — 49 th. Hijab krem dengan bros mutiara, gamis hijau motif bunga putih, kacamata bulat cokelat.
  lilis: { skin: "#e6a56c", body: "#1f7b46", trim: "#14582f", outfit: "gamis", bottom: "skirt", pants: "#14582f", shoe: "#4a2a18", hijab: "#e8d6ae", hijabInner: "#f0e4c4", pin: "#f4efe4", pattern: "flower", patternColor: "#eef2e0", glasses: "round", glassesColor: "#6a3a20" },
  // Bu Nur — 45 th, buruh cuci. Hijab terakota, blus bunga kuning mustard, celemek putih bergaris, rok batik cokelat, sandal.
  nur: { skin: "#e2a46c", body: "#d6a03a", trim: "#a87a22", outfit: "gamis", bottom: "skirt", pants: "#7a4a28", shoe: "#5e3c22", hijab: "#b9503e", hijabInner: "#7a2e24", pin: "#b9503e", pattern: "flower", patternColor: "#f6e4ac", apron: "#efece4", apronKind: "bib", apronStripe: "#8a9ab8", wrinkles: true },
  // Riko — 24 th. Kaos hitam, jeans, rambut hitam pendek (tidak ada gambar baru; sama dengan keluarga.remaja).
  riko: KELUARGA.remaja,
  // Petugas pendataan — seragam coklat khaki + peci + papan jalan. Muncul sebagai petugas/RW bila perlu.
  petugas: { skin: "#d9966a", body: "#b6a66e", sleeve: "#b6a66e", trim: "#8f8050", outfit: "safari", shirt: "#b6a66e", bottom: "slacks", pants: "#4c4a2a", shoe: "#14141a", headwear: "peci", hat: "#2b2622", hair: "short", hairColor: "#3a3430", mustache: "thick", mustacheColor: "#34303a", badge: "#e2b83c" },
  // Kang warung — polo biru, celemek pinggang hitam, handuk putih di bahu, topi biru tua, celana hitam, sneaker.
  kang: { skin: "#dea070", body: "#4678a8", sleeve: "#4678a8", trim: "#33597f", outfit: "shirt", shirt: "#4678a8", bottom: "slacks", pants: "#17171d", shoe: "#2a2a34", headwear: "cap", hat: "#363a4c", hair: "short", hairColor: "#1a1412", apron: "#262a36", apronKind: "waist", towel: "#eef0f2" },
  // Gadis — kuncir kuda hitam, cardigan lavender di atas kaos pink bunga, jeans navy, sneaker putih.
  gadis: { skin: "#d99a60", body: "#c4b2d8", sleeve: "#c4b2d8", trim: "#9a86b4", outfit: "jacket", shirt: "#f4b2a6", bottom: "jeans", pants: "#1e2542", shoe: "#ecebea", hair: "pony", hairColor: "#1e1614" },
  // Anak kecil — sama dengan keluarga.balita (kaos kuning, celana merah, sepatu biru).
  anak: KELUARGA.balita,
} satisfies Record<string, Look>;
export const WARGA_H = { hadi: 3.15, darman: 3.4, lilis: 3.1, nur: 3.0, riko: 3.3, petugas: 3.3, kang: 3.3, gadis: 2.9, anak: 2.1 } as const;

// Serial "MENGAMBIL JATAH WARGA MISKIN": pakai WARGA (v1.3.0). Nama tokoh = ID.
export const JATAH = { nur: WARGA.nur, darman: WARGA.darman, lilis: WARGA.lilis, riko: WARGA.riko, hadi: WARGA.hadi } satisfies Record<string, Look>;
export const JATAH_H = { nur: WARGA_H.nur, darman: WARGA_H.darman, lilis: WARGA_H.lilis, riko: WARGA_H.riko, hadi: WARGA_H.hadi } as const;

// Kisah "Seteguk Air di Dalam Sepatu" (v1.4.0). Ciput = kerudung luar sudah dilepas (aurat tetap tertutup), sepatu dilepas (kaus kaki).
export const SUMUR = {
  perempuan: { skin: "#dca06c", body: "#6b4a86", trim: "#4b3266", outfit: "gamis", bottom: "skirt", pants: "#3a2a55", shoe: "#7a3f1f", hijab: "#4b3266", hijabInner: "#3a2a55", pin: "#e0b84a" },
  perempuanCiput: { skin: "#dca06c", body: "#6b4a86", trim: "#4b3266", outfit: "gamis", bottom: "skirt", pants: "#3a2a55", shoe: "#d8c3a2", hijab: "#4b3266", hijabInner: "#3a2a55", hijabStyle: "sport" },
} satisfies Record<string, Look>;

// Pejalan Bani Israil (v1.5.0): jubah polos + kain kepala, tanpa atribut modern.
export const PEJALAN = {
  tua: { skin: "#c98550", body: "#8a6a48", trim: "#6b5036", outfit: "gamis", bottom: "skirt", pants: "#6b5036", shoe: "#4a2a18", hijab: "#e8ddc4", hijabStyle: "sport", beard: "full", beardColor: "#d8d4cc", mustache: "thick", mustacheColor: "#d8d4cc" },
  muda: { skin: "#d9966a", body: "#5d7a72", trim: "#455c56", outfit: "gamis", bottom: "skirt", pants: "#455c56", shoe: "#4a2a18", hijab: "#b9774a", hijabStyle: "sport", beard: "full", beardColor: "#2a1c14", mustache: "thick", mustacheColor: "#2a1c14" },
  ibu: { skin: "#e6a56c", body: "#a0553f", trim: "#7d3f2e", outfit: "gamis", bottom: "skirt", pants: "#7d3f2e", shoe: "#4a2a18", hijab: "#3f5a73", hijabStyle: "bergo" },
} satisfies Record<string, Look>;

// v1.6.0 kisah pedagang pemaaf utang (busana lama).
export const UTANG = {
  pedagang: { skin: "#c98550", body: "#efe3c8", trim: "#d9a62e", cloak: "#1f5a50", outfit: "jubah", pants: "#3a3228", shoe: "#4a2a18", headwear: "sorban", hat: "#f6efdc", hair: "short", hairColor: "#2a1c14", beard: "dagu", beardColor: "#3a281c" },
  penghutang: { skin: "#b97a48", body: "#b9a27c", trim: "#6b5238", cloak: "#6f5a42", outfit: "jubah", pants: "#3a3228", shoe: "#4a2a18", headwear: "sorban", hat: "#8a7458", hair: "short", hairColor: "#1e140e", beard: "dagu", beardColor: "#1e140e" },
  anakBuah1: { skin: "#cd8c5c", body: "#e3d3b2", trim: "#8a4d2a", cloak: "#a9522c", outfit: "jubah", pants: "#3a3228", shoe: "#4a2a18", headwear: "sorban", hat: "#35516b", hair: "short", hairColor: "#2a1c14" },
  anakBuah2: { skin: "#d9966a", body: "#dfd6c2", trim: "#394f75", cloak: "#3f5c92", outfit: "jubah", pants: "#3a3228", shoe: "#4a2a18", headwear: "sorban", hat: "#9a4a36", hair: "short", hairColor: "#2a1c14" },
} satisfies Record<string, Look>;
