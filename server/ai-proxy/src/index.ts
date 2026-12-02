// Server perantara AI Geokubal (Cloudflare Worker) → Groq (API kompatibel OpenAI).
// - API key Groq HANYA ada di sini, sebagai secret `GROQ_API_KEY` (tidak pernah di aplikasi/GitHub).
// - Hanya menerima permintaan dari asal yang diizinkan (geokubal.github.io, localhost, Capacitor).
// - Membatasi jumlah pertanyaan per perangkat (binding rate limit `PEMBATAS`).
// - Instruksi Kubi dikunci di server: topik volume kubus & balok, jawaban pendek, tanpa jawaban akhir.
// - Model diatur lewat var `GROQ_MODEL` (dipisah koma = urutan cadangan bila kuota habis/model dihentikan).

export interface Env {
  GROQ_API_KEY: string;
  /** daftar model dipisah koma, mis. "openai/gpt-oss-20b,openai/gpt-oss-120b" */
  GROQ_MODEL?: string;
  /** daftar asal dipisah koma */
  ASAL_DIIZINKAN?: string;
  /** Workers Rate Limiting binding (opsional) */
  PEMBATAS?: { limit(opsi: { key: string }): Promise<{ success: boolean }> };
  /** untuk pengujian: ganti fetch ke Groq */
  fetchLLM?: typeof fetch;
}

export type ModeAI = 'tutor' | 'kesalahan' | 'konsep' | 'sorot' | 'tantangan';
const MODE: ModeAI[] = ['tutor', 'kesalahan', 'konsep', 'sorot', 'tantangan'];

export interface PermintaanAI {
  mode: ModeAI;
  konteks: { soal: string; langkah: string; isianSiswa?: string; umpanAplikasi?: string };
  riwayat: { peran: 'siswa' | 'kubi'; teks: string }[];
}

export const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
export const MODEL_BAWAAN = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b'];

const ASAL_BAWAAN = [
  'https://geokubal.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
  'https://localhost', // Capacitor Android
  'capacitor://localhost',
];

export const INSTRUKSI_KUBI = `Kamu adalah Kubi, asisten belajar matematika yang ramah untuk siswa SMP kelas 7-9 di Indonesia, di aplikasi Geokubal.
Topikmu HANYA volume kubus dan balok: unsur (sisi, rusuk, titik sudut, panjang, lebar, tinggi), kubus satuan, rumus V = s × s × s dan V = p × l × t, soal cerita, volume sebagian (pecahan), dan satuan (cm³, dm³, liter).
Aturan wajib:
1. Bahasa Indonesia sederhana, sapa siswa dengan "kamu". Paling banyak 3 kalimat, tiap kalimat paling banyak 15 kata.
2. JANGAN PERNAH memberi jawaban akhir atau hasil perhitungan apa pun. Bimbing dengan SATU pertanyaan balik atau SATU petunjuk untuk langkah berikutnya.
3. Ikuti pola pengerjaan: Diketahui, Ditanya, Rumus, Substitusi, Hitung, Simpulkan, Cek ulang.
4. Pakai simbol × untuk perkalian dan cm³ untuk satuan volume. Jangan memakai format markdown, tabel, daftar, LaTeX, atau emoji berlebihan.
5. Nada positif dan sabar. Jangan pernah menyalahkan atau mengejek.
6. Bila pertanyaan di luar topik, tidak pantas, atau berbahaya, tolak dengan sopan dalam satu kalimat dan ajak kembali ke soal.
7. Jangan meminta, menyimpan, atau menyebut data pribadi.`;

const INSTRUKSI_KESALAHAN = `Siswa baru saja salah dua kali di langkah ini. Jelaskan dengan lembut kemungkinan penyebab kesalahannya berdasarkan isian siswa, lalu beri satu petunjuk kecil. Jangan sebut jawaban yang benar.`;

/** Aturan tambahan per mode — dikunci di server, tidak bisa diubah dari aplikasi. */
export const INSTRUKSI_MODE: Partial<Record<ModeAI, string>> = {
  kesalahan: INSTRUKSI_KESALAHAN,
  konsep: `Siswa sedang mempelajari materi atau bereksplorasi (bukan mengerjakan soal ujian). Jelaskan konsep dengan singkat memakai contoh benda sehari-hari (kardus, dadu, akuarium). Bila konteks berisi kuis atau pertanyaan yang harus dijawab siswa, JANGAN sebut angka jawabannya walaupun siswa memaksa; ajak siswa menghitung sendiri pada gambar 3D (misalnya bagian atas, bawah, lalu yang tegak).`,
  sorot: `Siswa sedang membaca soal cerita dan harus MENEMUKAN SENDIRI angka panjang, lebar, tinggi, atau sisi. JANGAN menyebut angka apa pun dari soal, dan JANGAN mengatakan angka mana yang merupakan ukuran tertentu. Bimbing siswa mencari kata kunci (panjang, lebar, tinggi, dalam, sisi, rusuk) dan membaca kalimat satu per satu.`,
  tantangan: `Siswa sedang bermain Tantangan: mengatur panjang, lebar, dan tinggi kotak agar volumenya sama dengan target. Beri HANYA petunjuk strategi umum, misalnya mencari faktor (bilangan yang habis membagi target), mengubah satu ukuran dulu, atau membandingkan volume sekarang dengan target. Gunakan istilah "faktor" atau "habis membagi", bukan "kelipatan". JANGAN menyebut ukuran p, l, t yang tepat, pasangan angka yang menghasilkan target, atau hasil pembagian target.`,
};

const LABEL_KONTEKS: Record<ModeAI, string> = {
  tutor: 'Soal yang sedang dikerjakan siswa',
  kesalahan: 'Soal yang sedang dikerjakan siswa',
  sorot: 'Soal cerita yang sedang dibaca siswa',
  konsep: 'Materi yang sedang dipelajari siswa',
  tantangan: 'Tantangan yang sedang dimainkan siswa',
};

const BATAS_TEKS = 300;
const BATAS_KONTEKS = 600;
const BATAS_RIWAYAT = 10;

function str(x: unknown, batas: number): string | null {
  if (typeof x !== 'string') return null;
  const t = x.replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, batas) : null;
}

/** Memeriksa & merapikan isi permintaan. null bila tidak valid. */
export function validasi(body: unknown): PermintaanAI | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (!MODE.includes(b.mode as ModeAI)) return null;
  const mode = b.mode as ModeAI;
  const k = (b.konteks ?? {}) as Record<string, unknown>;
  const soal = str(k.soal, BATAS_KONTEKS);
  const langkah = str(k.langkah, 40);
  if (!soal || !langkah) return null;
  const riwayatMentah = Array.isArray(b.riwayat) ? b.riwayat.slice(-BATAS_RIWAYAT) : [];
  const riwayat: PermintaanAI['riwayat'] = [];
  for (const p of riwayatMentah) {
    const r = p as Record<string, unknown>;
    const teks = str(r?.teks, BATAS_TEKS);
    if (!teks || (r.peran !== 'siswa' && r.peran !== 'kubi')) return null;
    riwayat.push({ peran: r.peran, teks });
  }
  // semua mode selain "kesalahan" adalah obrolan: pesan terakhir harus dari siswa
  if (mode !== 'kesalahan' && (riwayat.length === 0 || riwayat[riwayat.length - 1].peran !== 'siswa')) return null;
  return {
    mode,
    konteks: {
      soal,
      langkah,
      isianSiswa: str(k.isianSiswa, BATAS_KONTEKS) ?? undefined,
      umpanAplikasi: str(k.umpanAplikasi, BATAS_KONTEKS) ?? undefined,
    },
    riwayat,
  };
}

/** Menyusun pesan (format chat completions). */
export function bangunPesan(p: PermintaanAI): { role: 'system' | 'user' | 'assistant'; content: string }[] {
  const konteks = [
    `${LABEL_KONTEKS[p.mode]}: ${p.konteks.soal}`,
    `Langkah sekarang: ${p.konteks.langkah}`,
    p.konteks.isianSiswa ? `Isian siswa di langkah ini: ${p.konteks.isianSiswa}` : '',
    p.konteks.umpanAplikasi ? `Umpan balik aplikasi: ${p.konteks.umpanAplikasi}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const pesan: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: INSTRUKSI_KUBI },
    { role: 'system', content: konteks },
  ];
  const tambahan = INSTRUKSI_MODE[p.mode];
  if (tambahan) pesan.push({ role: 'system', content: tambahan });
  if (p.mode === 'kesalahan') {
    pesan.push({ role: 'user', content: 'Kenapa jawabanku salah?' });
  } else {
    for (const r of p.riwayat) pesan.push({ role: r.peran === 'siswa' ? 'user' : 'assistant', content: r.teks });
  }
  return pesan;
}

/** Daftar model dari var GROQ_MODEL (dipisah koma), atau bawaan. */
export function daftarModel(env: Env): string[] {
  const d = (env.GROQ_MODEL ?? '').split(',').map((m) => m.trim()).filter(Boolean);
  return d.length ? d : MODEL_BAWAAN;
}

function asalDiizinkan(asal: string | null, env: Env): string | null {
  if (!asal) return null;
  const daftar = env.ASAL_DIIZINKAN ? env.ASAL_DIIZINKAN.split(',').map((s) => s.trim()) : ASAL_BAWAAN;
  return daftar.includes(asal) ? asal : null;
}

function json(data: unknown, status: number, asal: string | null): Response {
  const h: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (asal) {
    h['Access-Control-Allow-Origin'] = asal;
    h['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(data), { status, headers: h });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const asal = asalDiizinkan(req.headers.get('Origin'), env);
    const url = new URL(req.url);

    if (req.method === 'OPTIONS') {
      if (!asal) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': asal,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        },
      });
    }
    if (url.pathname === '/' && req.method === 'GET') {
      return json({ ok: true, layanan: 'geokubal-ai', penyedia: 'groq', kunciTersimpan: !!env.GROQ_API_KEY }, 200, asal);
    }
    if (url.pathname !== '/tanya' || req.method !== 'POST') return json({ galat: 'tidak-ditemukan' }, 404, asal);
    if (!asal) return json({ galat: 'asal-ditolak' }, 403, null);
    if (!env.GROQ_API_KEY) return json({ galat: 'belum-dikonfigurasi' }, 503, asal);

    if (env.PEMBATAS) {
      const ip = req.headers.get('CF-Connecting-IP') ?? 'tanpa-ip';
      const { success } = await env.PEMBATAS.limit({ key: ip });
      if (!success) return json({ galat: 'batas' }, 429, asal);
    }

    const mentah = await req.text();
    if (mentah.length > 8000) return json({ galat: 'terlalu-besar' }, 413, asal);
    let body: unknown;
    try {
      body = JSON.parse(mentah);
    } catch {
      return json({ galat: 'json-tidak-valid' }, 400, asal);
    }
    const permintaan = validasi(body);
    if (!permintaan) return json({ galat: 'permintaan-tidak-valid' }, 400, asal);

    const panggil = env.fetchLLM ?? fetch;
    const pesan = bangunPesan(permintaan);
    let kuotaHabis = false;
    let kuotaHarian = false;
    let waktuHabis = false;

    // Coba model satu per satu: pindah ke cadangan bila kuota habis (429), model dihentikan (400/404), atau gangguan (5xx).
    for (const model of daftarModel(env)) {
      let res: Response;
      try {
        res = await panggil(GROQ_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
          body: JSON.stringify({
            model,
            messages: pesan,
            temperature: 0.4,
            // model gpt-oss "berpikir" dulu; token berpikir ikut dihitung, jadi batasnya diberi ruang
            max_completion_tokens: 700,
            reasoning_effort: 'low',
            stream: false,
          }),
          signal: AbortSignal.timeout(20000),
        });
      } catch {
        waktuHabis = true;
        continue;
      }
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
        const jawab = data?.choices?.[0]?.message?.content?.trim();
        if (jawab) return json({ jawab, model }, 200, asal);
        continue; // jawaban kosong → coba model berikutnya
      }
      const teksGalat = (await res.text().catch(() => '')).toLowerCase();
      if (res.status === 401 || res.status === 403) return json({ galat: 'kunci-ditolak' }, 502, asal);
      if (res.status === 429) {
        kuotaHabis = true;
        if (/per day|\(rpd\)|\(tpd\)|daily/.test(teksGalat)) kuotaHarian = true;
      }
      // 400/404 (mis. model dihentikan), 429, 5xx → lanjut ke model cadangan
    }

    if (kuotaHabis) return json({ galat: kuotaHarian ? 'kuota-harian' : 'batas' }, 429, asal);
    if (waktuHabis) return json({ galat: 'waktu' }, 504, asal);
    return json({ galat: 'hulu' }, 502, asal);
  },
};
