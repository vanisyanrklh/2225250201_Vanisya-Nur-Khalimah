# Pembuat Video Pembelajaran Geokubal

Membuat 4 video MP4 (1280×720, 24 fps) dari materi aplikasi, memakai **komponen 3D Geokubal**
(kubus, balok, jaring-jaring, kubus satuan, air) + teks + narasi suara.

| No | Berkas | Materi |
|---|---|---|
| 1 | `01-unsur-kubus-balok.mp4` | Sisi, rusuk, titik sudut, ukuran p/l/t/s, jaring-jaring |
| 2 | `02-konsep-volume.mp4` | Kubus satuan lapis demi lapis → V = p × l × t dan V = s³ |
| 3 | `03-cara-mengerjakan-soal.mp4` | 7 langkah + tips soal cerita |
| 4 | `04-volume-sebagian.mp4` | Air 1/2, 2/3 bagian, konversi ke liter, kesalahan umum |

Naskah: `src/content/video.json` (narasi ditulis dengan huruf agar dibaca benar; teks layar memakai angka).
Daftar kalimat untuk direkam: [NASKAH.md](NASKAH.md).

## Cara membuat

```bash
cd video
npm install            # ffmpeg-static + playwright-core (sekali)

# Narasi — pilih salah satu:
npm run siapkan        # A. unduh Piper (TTS AI offline) + suara bahasa Indonesia, lalu:
npm run suara          #    buat narasi AI untuk semua adegan
#  B. atau rekam suaramu sendiri sesuai NASKAH.md ke video/suara/<folder>/, lalu  npm run suara

npm run rekam          # rekam bingkai + gabung suara → video/hasil/*.mp4  (±10–20 menit)
```

Cek tampilan tanpa merekam: jalankan `npx vite --port 5199` di folder utama lalu buka
`http://localhost:5199/video.html?v=v1-unsur&t=10` (ganti `v` dan `t` detik).

## Cara kerja
- `video.html` + `src/video/` — halaman 1280×720 yang menggambar adegan pada waktu *t*
  (`window.__video.siapkan()` / `atur(t)`), tidak ikut build aplikasi.
- `src/video/linimasa.ts` — waktu tiap adegan = durasi narasi + 0,8 dtk jeda (diuji di `tests/linimasa.test.ts`).
- `buat-suara.mjs` → `suara/<folder>/*.wav` + `suara/durasi.json`.
- `rekam.mjs` — Vite + Microsoft Edge (tanpa jendela) memotret tiap bingkai → ffmpeg (H.264 + AAC).

## Lisensi suara
Suara Piper `id_ID-news_tts-medium`: model card tidak menyebut lisensi dataset secara jelas.
Untuk video pendidikan non-komersial umumnya aman; untuk penggunaan komersial gunakan suara sendiri.
