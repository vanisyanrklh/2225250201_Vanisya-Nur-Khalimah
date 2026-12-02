// Aturan pemudaran bantuan. Lihat docs/03-DESAIN-PEMBELAJARAN.md bagian 6.
import type { LevelBantuan, StatusBantuan } from './tipe';

export const BANTUAN_AWAL: StatusBantuan = { level: 1, benarBeruntun: 0, salahBeruntun: 0 };

/** 2 benar berturut → bantuan berkurang (level naik); 2 salah berturut → bantuan bertambah. */
export function perbaruiBantuan(status: StatusBantuan, benar: boolean): StatusBantuan {
  if (benar) {
    const b = status.benarBeruntun + 1;
    if (b >= 2 && status.level < 4) {
      return { level: (status.level + 1) as LevelBantuan, benarBeruntun: 0, salahBeruntun: 0 };
    }
    return { level: status.level, benarBeruntun: b, salahBeruntun: 0 };
  }
  const k = status.salahBeruntun + 1;
  if (k >= 2 && status.level > 1) {
    return { level: (status.level - 1) as LevelBantuan, benarBeruntun: 0, salahBeruntun: 0 };
  }
  return { level: status.level, benarBeruntun: 0, salahBeruntun: k };
}

export const LANGKAH = ['diketahui', 'ditanya', 'rumus', 'substitusi', 'hitung', 'simpulkan'] as const;
export type NamaLangkah = (typeof LANGKAH)[number];

/**
 * Indeks langkah pertama yang dikerjakan siswa.
 * L1: aplikasi mengisi langkah 1–4; L2: 1–3; L3: 1; L4: tidak ada.
 */
export function langkahMulai(level: LevelBantuan, diketahuiSudah = false): number {
  const mulai = { 1: 4, 2: 3, 3: 1, 4: 0 }[level];
  return diketahuiSudah ? Math.max(mulai, 1) : mulai;
}
