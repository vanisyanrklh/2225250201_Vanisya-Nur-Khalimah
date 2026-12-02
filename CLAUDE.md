# CLAUDE.md

Panduan untuk Claude (dan pengembang lain) saat bekerja di proyek ini.

## Tentang Proyek
**Geokubal** (sebelumnya "RuangKu") — aplikasi pembelajaran **volume kubus dan balok** untuk siswa SMP,
berjalan di **web (PWA)** dan **Android (Capacitor)**. Dirancang berdasarkan
**Cognitive Load Theory** dan hasil wawancara siswa. Pemilik: mahasiswa S1 Pendidikan Matematika.
Tema visual: **akademi sihir** asli (perkamen, merah anggur, emas, langit malam; Kubi bertopi penyihir).
Jangan memakai nama, logo, atau tokoh dari waralaba berhak cipta. Musik latar disintesis
(`src/audio/musik.ts`), hanya di zona main (`engine/zona.ts`), dan bisa dimatikan di Pengaturan.

Baca dulu sebelum mengerjakan fitur:
- [docs/02-PRD.md](docs/02-PRD.md) — fitur, prioritas, kebutuhan non-fungsional
- [docs/03-DESAIN-PEMBELAJARAN.md](docs/03-DESAIN-PEMBELAJARAN.md) — prinsip CLT, pola langkah, fading
- [docs/05-UI-UX.md](docs/05-UI-UX.md) — aturan tampilan (wajib dipatuhi)
- [docs/06-ARSITEKTUR-TEKNIS.md](docs/06-ARSITEKTUR-TEKNIS.md) — teknologi, struktur folder, model data

## Teknologi
TypeScript · React 18 · Vite 5 · Three.js (@react-three/fiber, drei) · Zustand (persist ke
localStorage) · CSS global berbasis token (`src/styles/tokens.css`, `global.css`) ·
react-router (HashRouter) · font Rubik (@fontsource, lokal) · vite-plugin-pwa · Capacitor 6 (Android) · Vitest.

## Perintah
```bash
npm install
npm run dev          # server pengembangan (http://localhost:5173)
npm run test         # unit test (Vitest) — engine + konsistensi bank soal
npm run lint         # cek tipe TypeScript (tsc --noEmit)
npm run build        # cek tipe + build produksi ke dist/
npm run android:sync # build + salin ke proyek Android (butuh folder android/)
npm run android:open # buka di Android Studio
npm run deploy       # test + build + kirim ke GitHub Pages (link aplikasi)
```

## Peta Kode
- `src/engine/` — logika murni: `volume.ts`, `diagnosis.ts`, `fading.ts`, `penilaian.ts`, `petunjuk.ts`, `teks.ts`
- `src/content/` — `soal.json` (bank soal) dan `index.ts` (daftar modul, tes awal, contoh, pernyataan)
- `src/components/LangkahSolver.tsx` — inti pengerjaan soal 7 langkah dengan fading
- `src/components/AlatSorot.tsx` — alat soal cerita; `SesiLatihan.tsx` — pengatur rangkaian soal
- `src/components/three/` — `Bangun3D` (kanvas), `KotakBangun`, `JaringJaring`, `KubusSatuan`
- `src/pages/` — satu file per halaman/modul; `ModulLatihan.tsx` berisi modul 4–7; `Kenalan`, `Progres`, `Profil` = zona main
- `src/components/ui/` — `Dasar` (tombol, input, umpan), `Maskot` (Kubi), `NavBawah`, `Cincin`, `Ikon`
- `src/engine/statistik.ts` + `hooks/useStatistik.ts` — streak, akurasi per bagian, lencana
- `src/engine/gamifikasi.ts` — XP, level, bintang modul, misi harian; `src/audio/suara.ts` — efek suara
- `src/components/SelesaiModul.tsx`, `ui/Perayaan.tsx`, `ui/ToastLencana.tsx` — perayaan & lencana
- `scripts/deploy.mjs` — `npm run deploy` → https://geokubal.github.io/
- `src/engine/perangkat.ts` (deteksi iOS/Android/WhatsApp → cara pasang) + `src/pwa/pasang.ts`
  (menangkap `beforeinstallprompt`) + `ui/TombolPasang.tsx`, `ui/PanduanPasang.tsx` — instal PWA.
  Screenshot manifest di `public/screenshots/` (tidak di-precache).
- `src/engine/ai.ts` (konteks, sensor jawaban, rapikan balasan, pesan galat) + `src/ai/klien.ts` (panggil
  server, `useAIAktif`) + `components/TanyaKubi.tsx`, `components/PenjelasanKubi.tsx` — fitur AI siswa.
  Server perantara: `server/ai-proxy/` (Cloudflare Worker → Groq; panduan di `server/ai-proxy/README.md`).
- `tests/` — `engine.test.ts`, `konten.test.ts`, `ai.test.ts`, `ai-proxy.test.ts`, …

## Format Teks Soal
Di `soal.json`, angka ukuran ditulis `{p:20}` (diberi warna, dan bisa diketuk di Alat Sorot),
huruf berwarna `{p}`, teks tebal `**…**`. Baris terakhir harus pertanyaan tebal. Petunjuk dibuat
otomatis oleh `engine/petunjuk.ts` kecuali diisi manual di field `petunjuk`.
`tests/konten.test.ts` akan gagal bila jawaban/angka tidak konsisten — selalu jalankan `npm run test`
setelah menambah soal.

## Aturan Kode
- Logika matematika & penilaian hanya di `src/engine/` sebagai **fungsi murni tanpa React**, dan
  **setiap fungsi wajib punya unit test**.
- Konten (soal, materi, petunjuk) di `src/content/*.json` — jangan menulis soal langsung di komponen.
- Hindari galat desimal: volume sebagian dihitung `V * pembilang / penyebut`, bandingkan secara eksak.
- Nama variabel/fungsi domain memakai Bahasa Indonesia (`volumeBalok`, `soal`, `petunjuk`);
  istilah teknis umum boleh Inggris (`props`, `store`).
- Komponen kecil dan fokus; satu file satu komponen.
- Jangan menambah dependensi besar tanpa alasan; jaga APK < 20 MB dan muatan web < 2 MB.
- Tidak ada login, pelacakan, atau iklan. Data tidak keluar perangkat — **satu-satunya pengecualian**
  adalah fitur AI "Tanya Kubi" (default MATI, aktif setelah persetujuan di Pengaturan), yang mengirim
  teks soal + langkah + isian + pertanyaan siswa (tanpa nama/progres) ke server perantara → Groq.
- **`GROQ_API_KEY` hanya sebagai secret Cloudflare** (`npm run simpan-key` di `server/ai-proxy`). Tidak
  boleh di kode, di variabel `VITE_*` (ikut terkirim ke browser), di berkas yang di-commit, atau di chat.
  `VITE_AI_URL` (alamat Worker) bukan rahasia.
- Tanya Kubi ada di Modul 1–7, Lab 3D, Tantangan — **tidak di Modul 0 (Tes Awal)**. Mode: `tutor`, `kesalahan`,
  `konsep`, `sorot` (tanpa angka soal), `tantangan` (strategi umum). Aturan per mode di `INSTRUKSI_MODE` (server);
  sensor angka per mode di aplikasi (`angkaTerlarang`, `angkaDiSoal`, `angkaTantangan`). Ubah server →
  `npx wrangler deploy` di `server/ai-proxy` **sebelum** deploy aplikasi.
- Overlay/lembar (`lapisan-panduan`) dirender lewat `createPortal(..., document.body)`.
- Instruksi/persona Kubi hanya di `server/ai-proxy/src/index.ts` (`INSTRUKSI_KUBI`): topik volume saja,
  ≤ 3 kalimat, tidak memberi jawaban akhir. Balasan selalu lewat `sensorJawaban()` di aplikasi.
- Model Groq diatur lewat `GROQ_MODEL` di `wrangler.toml` (urutan cadangan); cek model yang dihentikan
  di console.groq.com/docs/deprecations.

## Aturan Tampilan & Pedagogi (dari riset — jangan dilanggar)
- **Satu layar, satu tugas.** Maksimal 3 kalimat teks per layar belajar, tiap kalimat ≤ 15 kata.
- **Label ukuran menempel pada gambar** (hindari split-attention).
- **Warna bermakna dan konsisten:** p = biru, l = hijau, t = oranye, s = ungu — di gambar, soal,
  dan rumus. Selalu disertai huruf (p/l/t/s) untuk aksesibilitas.
- **Tanpa dekorasi** di layar belajar: tanpa latar ramai, maskot bergerak, konfeti, teks berkedip.
- **Dua zona tampilan** (docs/05 bagian 3): *zona main* (Kenalan, Beranda, Modul, Progres, Profil)
  boleh memakai maskot Kubi, ubin warna-warni, dan `NavBawah`; *zona belajar* (Modul 0–7, Lab, Tantangan)
  hanya kartu polos + warna bermakna, tanpa maskot dan tanpa navigasi bawah.
- **Perayaan hanya di akhir** (`SelesaiModul`/`Perayaan`: Kubi bangga, bintang, XP, konfeti sekali jalan).
  Selama mengerjakan soal hanya umpan balik singkat (pantul/geleng, "+XP"). Toast lencana hanya di zona main.
- **Suara** lewat `mainkan()` dari `src/audio/suara.ts` (Web Audio, tanpa file). Suara salah harus lembut,
  bukan "buzzer". Semua suara mengikuti pengaturan *Efek suara*; animasi mengikuti *Kurangi gerakan*.
- Pakai token warna dari `tokens.css` (`--primary`, `--coral-tua`, `--primary-teks`, `--ubin-*`) —
  jangan menulis warna heksadesimal langsung di komponen (kecuali `three/warna.ts` untuk 3D).
- **Siswa mengendalikan kecepatan:** tombol *Lanjut* / *Ulangi langkah*; tidak ada auto-play.
- Semua soal mengikuti pola: Diketahui → Ditanya → Rumus → Substitusi → Hitung → Simpulkan → Cek ulang.
- Gunakan simbol "×" untuk perkalian dan satuan kubik "cm³".
- Umpan balik spesifik terhadap jenis kesalahan, nada positif, tanpa menyalahkan.
- Target sentuh ≥ 48 dp, kontras ≥ 4.5:1, nyaman di lebar 360 px, hormati *reduce motion*.

## Bahasa
- Teks antarmuka: Bahasa Indonesia baku yang sederhana, sapaan "kamu".
- Komentar kode dan pesan commit: Bahasa Indonesia atau Inggris, konsisten per file.

## Definisi Selesai (Definition of Done)
1. Fitur sesuai PRD dan daftar periksa di `docs/05-UI-UX.md` bagian 8.
2. Unit test lulus (`npm run test`), lint bersih.
3. Dicoba di lebar 360 px dan mode luring.
4. Bila mengubah keputusan desain, perbarui dokumen di `docs/` terkait.
