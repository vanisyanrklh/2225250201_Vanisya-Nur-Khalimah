# Server Perantara AI Geokubal (Groq)

Server kecil (Cloudflare Worker, **gratis**) yang menyimpan **API key Groq secara rahasia** dan
menjadi jembatan antara aplikasi siswa dan Groq. Aplikasi di GitHub Pages tidak pernah memegang key.

```
HP siswa (geokubal.github.io) ──► Cloudflare Worker "geokubal-ai" ──► Groq API
   tahu ALAMAT server saja          GROQ_API_KEY (secret terenkripsi)     openai/gpt-oss-20b
```

Pengaman yang sudah ada:
- Hanya menerima permintaan dari `https://geokubal.github.io` (+ localhost & aplikasi Android).
- Maks. 15 pertanyaan per menit per perangkat; teks dibatasi (pertanyaan ≤ 300 karakter, riwayat ≤ 10).
- Instruksi Kubi dikunci di server: hanya topik volume kubus & balok, ≤ 3 kalimat, tanpa jawaban akhir.
  Aplikasi juga menyensor angka jawaban bila AI kelepasan.
- Model cadangan otomatis: `GROQ_MODEL` di `wrangler.toml` (urutan dipisah koma).

Tentang Groq (per November 2026): pemilik akun harus ≥ 18 tahun; Groq tidak memakai input/output untuk
melatih model; log inferensi disimpan maks. 30 hari (bisa *Zero Data Retention*); server di AS.
Syarat layanan Groq membebankan tanggung jawab kepatuhan hukum aplikasi yang dipakai anak kepada pemilik
aplikasi — gunakan surat izin sekolah/orang tua saat uji coba.

## Cara memasang (sekali saja, ±10 menit)

### 1. Buat API key Groq (gratis)
1. Buka **https://console.groq.com** → daftar/login (akun atas namamu, usia ≥ 18 tahun).
2. Menu **API Keys** → **Create API Key** → beri nama `geokubal` → **salin** (diawali `gsk_`).
   Kunci hanya ditampilkan sekali — simpan sementara di Notepad.
3. (Disarankan) **Settings → Data Controls** → aktifkan **Zero Data Retention**.
4. **Jangan** kirim key lewat chat/WhatsApp, jangan tempel di kode atau file `.env` di folder aplikasi.

### 2. Buat akun Cloudflare (gratis)
**https://dash.cloudflare.com/sign-up** → daftar dengan email → verifikasi. Tidak perlu domain/kartu kredit.

### 3. Deploy dari laptop
Buka terminal baru di VS Code, lalu:
```bash
cd server/ai-proxy
npm install          # memasang wrangler (alat resmi Cloudflare), ±1–2 menit
npm run login        # browser terbuka → login Cloudflare → Allow
npm run simpan-key   # "Create a new Worker?" → Y; tempel GROQ_API_KEY → Enter (tidak tampil di layar)
npm run deploy       # di akhir muncul https://geokubal-ai.NAMAKAMU.workers.dev
```

**Ke mana GROQ_API_KEY tersimpan?** `npm run simpan-key` menjalankan `wrangler secret put GROQ_API_KEY`:
key dikirim terenkripsi ke Cloudflare dan disimpan sebagai *secret* Worker. Key **tidak** tertulis di
laptop, di `wrangler.toml`, di GitHub, maupun di aplikasi. Di dashboard Cloudflare
(*Workers & Pages → geokubal-ai → Settings → Variables and Secrets*) key hanya tampil sebagai
`GROQ_API_KEY: Encrypted` — nilainya tidak bisa dilihat siapa pun, termasuk kamu.

### 4. Cek server
Buka `https://geokubal-ai.NAMAKAMU.workers.dev` di browser → harus tampil:
```json
{"ok":true,"layanan":"geokubal-ai","penyedia":"groq","kunciTersimpan":true}
```
Bila `kunciTersimpan` bernilai `false`, ulangi `npm run simpan-key` lalu `npm run deploy`.

Tes pertanyaan dari PowerShell (ganti NAMAKAMU):
```powershell
Invoke-RestMethod -Method Post -Uri "https://geokubal-ai.NAMAKAMU.workers.dev/tanya" `
  -Headers @{ Origin = "https://geokubal.github.io" } -ContentType "application/json" `
  -Body '{"mode":"tutor","konteks":{"soal":"Kubus sisi 6 cm. Berapa volumenya?","langkah":"Rumus"},"riwayat":[{"peran":"siswa","teks":"Aku bingung mulai dari mana?"}]}'
```

### 5. Hubungkan ke aplikasi (GitHub Pages)
1. Di folder utama proyek, buat file **`.env.production`** berisi:
   ```
   VITE_AI_URL=https://geokubal-ai.NAMAKAMU.workers.dev
   ```
   Ini hanya **alamat** server — bukan rahasia, aman ikut ter-commit.
2. Di folder utama: `npm run deploy` → `https://geokubal.github.io/` diperbarui ±1 menit.
3. Di HP: **Profil → Pengaturan → 🤖 Tanya Kubi (AI)** → baca persetujuan → **Setuju & nyalakan** →
   buka Modul 4 → ketuk **💬 Tanya Kubi**.

Bukti key tidak bocor: buka geokubal.github.io di Chrome laptop → **F12 → Network** → tanya Kubi.
Yang terlihat hanya permintaan ke `…workers.dev/tanya`, tanpa `gsk_` dan tanpa `groq.com`.

## Perawatan

| Keperluan | Cara |
|---|---|
| Ganti / cabut key | buat key baru di console.groq.com → `npm run simpan-key` → hapus key lama di Groq |
| Ganti model (mis. model lama dihentikan) | ubah `GROQ_MODEL` di `wrangler.toml` → `npm run deploy` (lihat console.groq.com/docs/models) |
| Lihat permintaan masuk / galat | `npm run log` |
| Kuota gratis | dipakai bersama semua siswa; lihat batasnya di console.groq.com → Settings → Limits. Bila habis, siswa melihat pesan "coba lagi besok" dan aplikasi tetap berjalan |
| Matikan AI untuk semua | hapus Worker di dashboard Cloudflare, atau kosongkan `VITE_AI_URL` lalu `npm run deploy` |

## Bila ada masalah

| Gejala | Solusi |
|---|---|
| `npm` tidak dikenal | tutup & buka lagi terminal VS Code |
| Error tentang `ratelimits` saat deploy | hapus blok `[[ratelimits]]` di `wrangler.toml`, deploy ulang |
| `{"galat":"belum-dikonfigurasi"}` | ulangi `npm run simpan-key` |
| `{"galat":"kunci-ditolak"}` | key salah/terhapus → buat key baru → `npm run simpan-key` |
| `{"galat":"hulu"}` terus-menerus | model mungkin dihentikan → perbarui `GROQ_MODEL` |
| Tombol Tanya Kubi tidak muncul | cek `.env.production`, sudah `npm run deploy`, saklar AI di Pengaturan menyala, HP online |

Kode: `src/index.ts`. Test: `tests/ai-proxy.test.ts` (folder utama, `npm run test`).
