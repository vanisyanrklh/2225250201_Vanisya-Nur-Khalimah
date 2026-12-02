// Logika murni untuk fitur AI "Tanya Kubi": menyusun konteks, membersihkan pertanyaan,
// dan menyensor jawaban akhir agar AI tidak "membocorkan" hasil (siswa tetap berpikir sendiri).
import { langkahHitung } from './penilaian';
import { ukuranDalamTeks, uraiTeks } from './teks';
import type { Soal } from './tipe';
import { formatAngka, jawabanSoal, volumePenuh } from './volume';

export const BATAS_PERTANYAAN = 300;
export const BATAS_RIWAYAT = 10;

/**
 * tutor = tanya di layar soal; kesalahan = penjelasan setelah salah 2×;
 * konsep = materi/eksplorasi (Modul 1–3, Lab 3D); sorot = membaca soal cerita (Modul 5, tanpa menyebut angka);
 * tantangan = petunjuk strategi umum saja (Tantangan).
 */
export type ModeAI = 'tutor' | 'kesalahan' | 'konsep' | 'sorot' | 'tantangan';

export interface KonteksSoal {
  /** teks soal polos, tanpa token */
  soal: string;
  /** nama langkah yang sedang dikerjakan, mis. "Substitusi" */
  langkah: string;
  /** isian siswa di langkah ini (untuk mode kesalahan) */
  isianSiswa?: string;
  /** umpan balik yang sudah diberikan aplikasi */
  umpanAplikasi?: string;
}

export interface PesanChat {
  peran: 'siswa' | 'kubi';
  teks: string;
}

/** Teks soal tanpa token format: "{p:20}" → "20", "{p}" → "p", "**x**" → "x". */
export function teksSoalPolos(baris: string[]): string {
  return baris
    .map((b) =>
      uraiTeks(b)
        .map((p) => (p.jenis === 'ukuran' ? formatAngka(p.nilai) : p.jenis === 'huruf' ? p.kunci : p.isi))
        .join(''),
    )
    .join(' ');
}

/** Merapikan pertanyaan siswa. null bila kosong. Dipotong ke BATAS_PERTANYAAN karakter. */
export function bersihkanPertanyaan(teks: string): string | null {
  const bersih = teks.replace(/\s+/g, ' ').trim().slice(0, BATAS_PERTANYAAN);
  return bersih.length ? bersih : null;
}

/** Angka yang tidak boleh disebut AI: hasil tiap langkah hitung, volume penuh, dan jawaban akhir. */
export function angkaTerlarang(soal: Soal): number[] {
  const semua = [...langkahHitung(soal).map((l) => l.hasil), volumePenuh(soal.bangun, soal.ukuran), jawabanSoal(soal)];
  // angka kecil (≤ 20) sering muncul wajar di penjelasan (mis. ukuran sisi), jadi tidak disensor
  return [...new Set(semua)].filter((n) => n > 20);
}

function lolos(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Semua angka ukuran di soal (untuk tahap Alat Sorot: Kubi tidak boleh menyebut angka mana pun). */
export function angkaDiSoal(soal: Soal): number[] {
  return [...new Set([...ukuranDalamTeks(soal.teks).map((u) => u.nilai), ...angkaTerlarang(soal), jawabanSoal(soal)])];
}

/**
 * Angka yang tidak boleh disebut di Tantangan "Tepat Penuh": semua pembagi target (selain 1 dan
 * target itu sendiri, yang sudah tampil di layar) — agar Kubi tidak membocorkan ukuran p, l, t.
 */
export function angkaTantangan(target: number): number[] {
  const hasil: number[] = [];
  for (let d = 2; d < target; d++) if (target % d === 0) hasil.push(d);
  return hasil;
}

/** Mengganti angka terlarang di balasan AI dengan "▢" (mis. 48.000, 48000). */
export function sensorJawaban(teks: string, angka: number[]): string {
  let hasil = teks;
  for (const n of angka) {
    const varian = [...new Set([formatAngka(n), String(n), n.toLocaleString('en-US')])];
    for (const v of varian) {
      const pola = new RegExp(`(?<![\\d.,])${lolos(v)}(?![\\d]|[.,]\\d)`, 'g');
      hasil = hasil.replace(pola, '▢');
    }
  }
  return hasil;
}

/** Membuang format markdown & membatasi panjang balasan (maks. 4 kalimat, 400 karakter). */
export function rapikanBalasan(teks: string, maksKalimat = 4): string {
  const polos = teks
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const kalimat = polos.match(/[^.!?]+[.!?]*/g) ?? [polos];
  let hasil = kalimat.slice(0, maksKalimat).join('').trim();
  if (hasil.length > 400) hasil = hasil.slice(0, 397).trimEnd() + '…';
  return hasil;
}

/** Hanya riwayat terakhir yang dikirim (hemat kuota & cukup untuk konteks). */
export function potongRiwayat(riwayat: PesanChat[]): PesanChat[] {
  return riwayat.slice(-BATAS_RIWAYAT).map((p) => ({ peran: p.peran, teks: p.teks.slice(0, BATAS_PERTANYAAN) }));
}

export type GalatAI = 'offline' | 'batas' | 'kuota-harian' | 'waktu' | 'server' | 'belum-siap';

export function pesanGalat(g: GalatAI): string {
  switch (g) {
    case 'offline':
      return 'Kubi butuh internet untuk menjawab. Kamu tetap bisa memakai tombol Petunjuk.';
    case 'batas':
      return 'Kubi perlu istirahat sebentar. Coba tanya lagi sekitar 1 menit lagi, ya.';
    case 'kuota-harian':
      return 'Kubi sudah banyak menjawab hari ini. Coba lagi besok, ya. Tombol Petunjuk tetap bisa dipakai.';
    case 'waktu':
      return 'Kubi terlalu lama berpikir. Coba tanya lagi, ya.';
    case 'belum-siap':
      return 'Fitur Tanya Kubi belum disiapkan oleh guru/pengelola.';
    default:
      return 'Kubi sedang tidak bisa dihubungi. Pakai tombol Petunjuk dulu, ya.';
  }
}

/** Gangguan sesaat (server/waktu) boleh dicoba ulang sekali; kuota & offline tidak. */
export function bolehCobaUlang(g: GalatAI): boolean {
  return g === 'server' || g === 'waktu';
}

/** Status HTTP (+ kode `galat` dari server perantara) → jenis galat. */
export function galatDariStatus(status: number, kode?: string): GalatAI {
  if (status === 429) return kode === 'kuota-harian' ? 'kuota-harian' : 'batas';
  if (status === 504) return 'waktu';
  return 'server';
}
