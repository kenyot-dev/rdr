# Render di GitHub (pack lengkap, v26)
Pack ini LENGKAP dan berdiri sendiri: jadikan SATU repo GitHub. Jangan tempel di atas pack lama (overlay), karena pack lama tidak punya dunia 3D baru dan latar bisa jatuh ke 2D atau build gagal.

## Pertama kali (sekali saja)
1. Unzip `stick3dpack-v26.zip`, masuk foldernya, lalu:
   ```
   git init && git add -A && git commit -m "pack v26"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
   Pastikan folder `.github/workflows/render.yml` ikut ter-push (folder titik kadang terlewat kalau unggah lewat web; pakai git push, atau Add file > Upload files dan seret termasuk folder `.github`).
2. Repo publik = menit Actions gratis; privat = kuota bulanan.

## Tiap video
1. Letakkan folder video (voice.mp3, words.json, script.json, naskah.md) di `02-videos/<nama>/` dan file `engine/src/videos/<CompId>.tsx`. Commit + push.
2. Tab **Actions** > **Render video** > **Run workflow**: isi `video` dan `comp`. Contoh Part 1: `mengambil-jatah-part-1` dan `MengambilJatahPart1`.
3. Job **cek** jalan dulu (±5 menit): `doctor.sh` memeriksa repo lengkap, lalu merender 3 still. Buka artifact **cek-still** dan lihat: harus dunia 3D (rumah, jalan, rumput, cahaya senja), bukan latar rata. Kalau salah, hentikan run. Isi `cek_saja = true` kalau hanya mau cek.
4. Setelah cek lolos: `prepare` (audio) + 4 job `render` paralel + `assemble`. Hasil: artifact `<video>-final` berisi `<video>.mp4` dan `<video>-mix.wav`.

## Kalau latar terlihat 2D
- Artifact `cek-still` sudah 2D: repo bukan pack v26 lengkap. Jalankan `bash tools/ci/doctor.sh <video> <CompId>` di lokal; ia menyebut file yang hilang.
- Pastikan env `GL: swangle` tidak dihapus dari `render.yml` (tanpa GPU, WebGL hanya jalan dengan swangle).
- Jangan menimpa `engine/src/style/*` dengan versi lama.

## Isi workflow
| Job | Isi | Skrip |
|---|---|---|
| `cek` | npm ci, doctor, 3 still 3D | `tools/ci/doctor.sh`, `remotion still` |
| `prepare` | voice.mp3 -> mix.wav VO saja, loudnorm -14 LUFS | `tools/ci/prepare_audio.sh` |
| `render` x4 | tiap job 1/4 frame | `tools/ci/stage_inputs.sh`, `engine/scripts/render_chunk.mjs` |
| `assemble` | sambung chunk + audio | `tools/ci/assemble.sh` |

Catatan: render tanpa GPU lambat; total kira-kira waktu render penuh dibagi 4. Tes lokal 2 frame: `cd engine && FRAME_RANGE="600-601" node scripts/render_chunk.mjs <CompId> 0 4 ../out/chunks/tes.mp4`.
