// Gamifikasi ringan: XP, level, bintang modul, misi harian. Fungsi murni.
import { keTanggal } from './statistik';
import type { HasilSoal } from './tipe';

export const XP_PER_LEVEL = 100;
export const XP_MODUL_SELESAI = 50;
export const XP_TANTANGAN_BENAR = 5;

/** XP satu soal: 10 bila tanpa kesalahan, 6 bila ada kesalahan; −1 per petunjuk (minimal 3). */
export function xpUntukSoal(h: Pick<HasilSoal, 'benar' | 'petunjukDipakai'>): number {
  const dasar = h.benar ? 10 : 6;
  return Math.max(3, dasar - h.petunjukDipakai);
}

export interface InfoLevel {
  level: number;
  xpDalamLevel: number;
  xpPerLevel: number;
  persen: number;
}

export function infoLevel(xp: number): InfoLevel {
  const aman = Math.max(0, Math.floor(xp));
  const xpDalamLevel = aman % XP_PER_LEVEL;
  return {
    level: Math.floor(aman / XP_PER_LEVEL) + 1,
    xpDalamLevel,
    xpPerLevel: XP_PER_LEVEL,
    persen: Math.round((xpDalamLevel / XP_PER_LEVEL) * 100),
  };
}

/** Bintang 1–3 dari banyak soal tanpa kesalahan. ≥ 90% → 3, ≥ 60% → 2, selain itu 1. */
export function hitungBintang(tanpaSalah: number, total: number): 1 | 2 | 3 {
  if (total <= 0) return 3;
  const r = tanpaSalah / total;
  if (r >= 0.9) return 3;
  if (r >= 0.6) return 2;
  return 1;
}

export interface Misi {
  selesai: number;
  target: number;
  tercapai: boolean;
}

/** Misi harian: kerjakan `target` soal hari ini. */
export function misiHarian(tanggalISO: string[], hariIni: Date, target = 3): Misi {
  const kunci = keTanggal(hariIni);
  const selesai = tanggalISO.filter((t) => keTanggal(new Date(t)) === kunci).length;
  return { selesai: Math.min(selesai, target), target, tercapai: selesai >= target };
}
