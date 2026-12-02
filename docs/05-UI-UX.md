# 05 — Pedoman UI/UX

Prinsip utama dari riset: **visual yang membantu ya, hiasan tidak** (T-10, T-11, T-21).

## 1. Prinsip Desain

1. **Satu layar, satu tugas.** Tidak ada layar yang meminta dua hal sekaligus.
2. **Gambar dan angka menyatu.** Label ukuran ditempel pada rusuk bangun, bukan di keterangan terpisah.
3. **Polos tapi rapi (di zona belajar).** Latar krem polos, kartu putih; warna hanya untuk makna (p/l/t, benar/salah). Hiasan hanya di zona main (lihat bagian 3).
4. **Kendali di tangan siswa.** Tidak ada animasi otomatis yang berjalan terus; ada *Lanjut*, *Ulangi*, *Jeda*.
5. **Teks hemat.** Kalimat ≤ 15 kata, maksimal 3 kalimat per layar belajar.
6. **Umpan balik segera dan spesifik**, tanpa suara/animasi yang mengejutkan.

## 2. Yang DILARANG di layar belajar
- Latar bergambar, pola, atau gradasi ramai.
- Maskot/karakter yang bergerak saat siswa sedang mengerjakan.
- Pop-up iklan, notifikasi, atau konfeti berulang.
- Lebih dari 1 animasi berjalan bersamaan.
- Teks berjalan (marquee) atau teks berkedip.

## 3a. Tema "Akademi Sihir" Geokubal (v0.4 — menggantikan warna tema hangat di bawah)

Aplikasi berganti nama menjadi **Geokubal**. Tema hangat diganti tema *akademi sihir* yang **asli**
(tidak memakai nama, logo, atau tokoh waralaba mana pun — hak cipta).

| Token | Terang | Gelap | Pakai |
|---|---|---|---|
| `--bg` | #F7EFDD perkamen | #15132B malam | latar |
| `--primary` | #7A1F2B merah anggur | #E0B84A emas | tombol utama |
| `--emas` | #E0B84A | sama | logo, tombol layar sambut, aksen |
| `--malam` + `--langit` | #1B1838 + bintang statis | lebih gelap | layar sambut & kartu sapa beranda |

- Logo & judul bagian zona main memakai font **Cinzel Decorative** (lokal, ±20 KB); teks isi tetap Rubik.
- Kubi kini memakai **topi penyihir**; ekspresi *bangga* membawa tongkat sihir berbintang.
- Warna ukuran p/l/t/s **tidak berubah**; zona belajar tetap kartu polos tanpa langit/bintang.
- **Musik latar** (`src/audio/musik.ts`): lagu ceria asli disintesis Web Audio, 128 BPM, hanya di
  zona main (`engine/zona.ts`), memudar saat masuk layar belajar, berhenti saat aplikasi di latar
  belakang, dan bisa dimatikan lewat Pengaturan → *Musik latar*. Alasan CLT: musik saat mengerjakan
  soal adalah beban *extraneous*, maka di zona belajar hanya ada efek suara singkat.

## 3. Tema Visual "Hangat" (v0.2)

Gaya: latar krem, aksen coral, kartu putih membulat, ubin menu warna-warni, font **Rubik**,
dan maskot **Kubi** (kubus bermata besar). Terinspirasi gaya aplikasi belajar anak yang ramah,
dengan maskot dan nama milik sendiri.

**Dua zona tampilan:**

| Zona | Layar | Boleh |
|---|---|---|
| **Zona main** | Perkenalan, Beranda, Modul (daftar), Progres, Profil | Maskot Kubi (diam), ubin warna-warni, mata mengintip, lencana, navigasi bawah |
| **Zona belajar** | Modul 0–7, Lab 3D, Tantangan | Hanya kartu putih polos + warna bermakna (p/l/t/s, benar/salah). **Tanpa maskot**, tanpa navigasi bawah |

Pemisahan ini menjaga motivasi (T-11, T-14) tanpa menambah beban extraneous saat belajar (T-21).

### Palet

| Token | Warna (terang) | Fungsi |
|---|---|---|
| `--bg` | #FFF6EC krem | latar |
| `--bg-elev` | #FFFFFF | kartu |
| `--text` / `--text-soft` | #2B211B / #7A6352 | teks utama / sekunder |
| `--coral` | #F26B55 | cincin progres, bar, maskot |
| `--primary` | #E8553F | tombol (teks putih tebal ≥ 19 px) |
| `--coral-tua` | #CF4430 | latar coral dengan teks putih kecil (layar sambut, kartu streak) |
| `--primary-teks` | #B33A26 | teks/tautan coral |
| `--ubin-ungu/mint/biru/pink/kuning` | #A594F9 / #6FD6AD / #5AA2F7 / #EF7FA6 / #F8B84E | ubin menu & bar per bagian (teks gelap) |
| `--p-panjang` | #1864AB (biru) | panjang |
| `--l-lebar` | #237032 (hijau) | lebar |
| `--t-tinggi` | #C2410C (oranye) | tinggi |
| `--s-sisi` | #6741D9 (ungu) | sisi kubus |
| `--benar` / `--salah` | #237032 / #C92A2A | umpan balik (+ ikon ✓/✕) |

Mode gelap tersedia otomatis (mengikuti pengaturan perangkat). Semua pasangan teks/latar sudah
diukur: kontras ≥ 4.5:1, kecuali teks putih tebal ≥ 19 px di tombol coral (≥ 3:1, kategori teks besar).
Warna p/l/t selalu disertai hurufnya.

### Interaksi, suara & perayaan (v0.3)

| Kapan | Apa | Catatan beban kognitif |
|---|---|---|
| Langkah benar | bunyi "langkah", umpan memantul | singkat (< 0,4 dtk), tidak menutupi soal |
| Jawaban akhir benar | bunyi naik 3 nada, getar ringan (Android), "+XP" | |
| Jawaban salah | bunyi lembut 2 nada turun, kotak bergeser sedikit | bukan "buzzer" — tidak menyalahkan |
| Akhir modul / tantangan | layar perayaan: Kubi bangga, 1–3 bintang, XP, konfeti sekali jalan | hanya **setelah** tugas selesai |
| Lencana baru | toast + bunyi | hanya di zona main |
| Zona main | Kubi bergoyang pelan, mata di ubin berkedip | tidak ada di zona belajar |

Gamifikasi: XP (10/soal tanpa salah, 6 bila ada salah, −1 per petunjuk; +50 modul baru selesai;
+5 per tantangan), level tiap 100 XP, bintang modul (≥ 90% → 3, ≥ 60% → 2), misi harian 3 soal.
Pengaturan: *Efek suara* (default aktif) dan *Kurangi gerakan* mematikan semua animasi di atas.
Catatan iPhone: bila tombol senyap (silent) aktif, suara web tidak terdengar.

## 4. Tipografi
- **Rubik** (dibundel lokal lewat `@fontsource/rubik`, subset latin, tetap jalan luring), ukuran dasar 18 px.
- Tombol berbentuk pil, huruf tebal 1.1 rem.
- Angka di rumus memakai huruf tebal dan ukuran lebih besar (24 px).
- Simbol kali memakai "×", bukan "x" atau "*".

## 5. Tata Letak Layar Utama

### Beranda
```
┌──────────────────────────┐
│  Geokubal                │
│                          │
│  ┌────────────────────┐  │
│  │  📘 Belajar        │  │  ← tombol besar, progres modul
│  │  Modul 3 dari 7    │  │
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │  🧊 Lab 3D         │  │
│  └────────────────────┘  │
│  ┌────────────────────┐  │
│  │  🎯 Tantangan      │  │
│  └────────────────────┘  │
└──────────────────────────┘
```

### Layar Latihan Berpemandu (HP, potret)
```
┌──────────────────────────┐
│ ← Modul 4      ●●●○○ 3/5 │
├──────────────────────────┤
│   [ gambar balok 3D ]    │
│    t=3 (oranye)          │
│        l=4 (hijau)       │
│    p=8 (biru)            │
├──────────────────────────┤
│ Diketahui: p=8 l=4 t=3 ✓ │
│ Rumus    : V = p × l × t │
│ Substitusi: V = [ ]×[ ]×[ ]│  ← siswa isi
├──────────────────────────┤
│ [💡 Petunjuk]  [Cek ▶]   │
└──────────────────────────┘
```

### Alat Soal Cerita
```
┌──────────────────────────┐
│ Kotak pensil Rina        │
│ berbentuk balok.         │
│ Panjangnya [20 cm] ←sorot│
│ lebarnya [6 cm] ...      │
├──────────────────────────┤
│ Seret ke sini:           │
│  p: [20]  l: [  ]  t: [ ]│
└──────────────────────────┘
```

Layar lebar (tablet/proyektor): gambar di kiri, langkah di kanan.

## 6. Interaksi
- Target sentuh ≥ 48 × 48 dp; jarak antartombol ≥ 8 dp.
- Slider ukuran: rentang 1–20 satuan, bilangan bulat (desimal di fase berikutnya).
- Putar 3D: geser satu jari; reset sudut dengan tombol.
- Input angka memakai papan angka khusus (bukan keyboard penuh) agar tidak salah ketik.
- Animasi transisi ≤ 300 ms; hormati pengaturan *reduce motion*.

## 7. Bahasa & Nada
- Sapaan "kamu", kalimat aktif, positif.
- Umpan balik salah tidak menyalahkan: "Hampir! Cek lagi perkalian 8 × 4."
- Umpan balik benar singkat: "Benar! 96 cm³."

## 8. Daftar Periksa Sebelum Layar Dianggap Selesai
- [ ] Hanya ada satu tugas di layar ini.
- [ ] Label ukuran menempel pada gambar.
- [ ] Teks ≤ 3 kalimat.
- [ ] Ada tombol kembali/ulangi.
- [ ] Kontras lolos, nyaman di lebar 360 px.
- [ ] Tidak ada elemen dekoratif yang tidak berhubungan dengan materi.
