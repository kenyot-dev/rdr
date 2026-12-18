# PLAN — mengambil-jatah-part-1
Naskah: dari pengguna (script.txt), judul "Jatah Bantuan untuk Orang Kaya".
VO: 41.02 detik, 97 kata, words.json dari pengguna (dipakai apa adanya; 97 kata = 97 token script.json).
Video: engine/src/videos/MengambilJatahPart1.tsx, 720x1280, 30fps, durationInFrames = ceil(41.02*30) = 1231.
Tokoh (alias keluarga, paket karakter v1.3.0 WARGA): Bu Nur = nur (hijab terakota+celemek), Pak Darman = darman, Bu Lilis = lilis, Riko = riko. Dunia: Kampung (real-env), 4 babak.
Audio: VO saja, tanpa BGM/SFX (permintaan pengguna).

## Adegan (22 shot, tiap shot <= 3.04 dtk)
| # | Waktu | Ide visual | Kamera | Tokoh |
|---|---|---|---|---|
| 1 | 0.00-3.04 | Balai: Bu Nur di depan papan DAFTAR PENERIMA; tiga X merah muncul (kata tiga/kali/gagal) | shot.push | nur |
| 2 | 3.04-4.90 | Close Pak Darman tersenyum, tangan bersedekap, keluarga RT di belakang | shot.close | darman |
| 3 | 4.90-7.40 | Papan dari bawah: Pak Darman, Bu Lilis, Riko semua TERIMA | shot.low | - |
| 4 | 7.40-9.16 | Halaman Bu Nur: mencuci di ember, jemuran | shot.dutch | nur |
| 5 | 9.16-11.44 | Rack dari jemuran tetangga ke Bu Nur | shot.rack | nur |
| 6 | 11.44-12.96 | Whip ke karung beras bertanda HABIS | shot.whip | - |
| 7 | 12.96-15.22 | Orbit Bu Nur memegang dompet kosong menunggu upah | shot.orbit360 | nur |
| 8 | 15.22-16.98 | Bu Nur bertanya ke Pak Darman, sudut atas | shot.high | nur |
| 9 | 16.98-18.90 | Insert papan DATA PENERIMA SUDAH FINAL | shot.insert | - |
| 10 | 18.90-21.14 | Pak Darman angkat bahu (shrug), sudut miring | shot.dutch | darman |
| 11 | 21.14-22.88 | Dua tokoh berhadapan dari bawah | shot.low | nur+darman |
| 12 | 22.88-24.24 | Bu Nur berjalan pulang, kamera terjun | shot.plunge | nur |
| 13 | 24.24-25.94 | Insert wajah Bu Nur (sedih, tanpa tanda tanya) | shot.insert | nur |
| 14 | 25.94-28.26 | Whip dari Bu Nur ke gerbang Pak Darman | shot.whip | nur |
| 15 | 28.26-30.88 | OTS dari belakang Bu Nur ke Bu Lilis membawa paket | shot.ots | nur+lilis |
| 16 | 30.88-33.04 | Close Bu Lilis memanggul paket bantuan | shot.close | lilis |
| 17 | 33.04-34.22 | Pull dari wajah Bu Nur yang terkejut | shot.pull | nur |
| 18 | 34.22-35.56 | Crane ke paket BANTUAN SEMBAKO (logo) | shot.crane | lilis |
| 19 | 35.56-36.98 | Orbit Bu Nur menangis | shot.orbit | nur |
| 20 | 36.98-38.42 | Follow dari belakang Bu Nur berjalan pergi | shot.follow | nur |
| 21 | 38.42-39.88 | Drone mundur dan naik, Bu Nur mengecil | shot.drone | nur |
| 22 | 39.88-41.04 | Hold, Bu Nur menjauh (tanpa kartu teks) | shot.hold | nur |

## Catatan
- Al-Qur'an tidak muncul. Tidak ada kutipan ayat di Part 1.
- Penutup: tanpa kartu teks (aturan pack). Teks "Saksikan kelanjutan..." hanya lewat VO/subtitle.

## File baru untuk paket render
- engine/src/videos/MengambilJatahPart1.tsx
- engine/src/style/characters.ts (JATAH, JATAH_H), engine/src/style/puppet.ts, acting.ts (paket karakter v1.1.0)

## QC stills
- [x] 10 stills dicek (contact-sheet.png): outfit lengkap, caption terbaca, tidak ada tampak profil (pakai faceTurn 0.2-0.7 atau tampak belakang).
- [ ] Belum dicek: pemeriksa tembus dinding (CLEAR_CHECK dilewati), render penuh (dikerjakan GitHub Actions).
