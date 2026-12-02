// Diagnosis jenis kesalahan jawaban akhir. Lihat docs/03-DESAIN-PEMBELAJARAN.md bagian 8.
import type { JenisSatuan, Soal } from './tipe';
import { formatAngka, jawabanSoal, luasPermukaanBalok, ukuranPLT, volumePenuh } from './volume';

export type KodeKesalahan =
  | 'BENAR'
  | 'KOSONG'
  | 'SATUAN'
  | 'LUPA_PECAHAN'
  | 'PECAHAN_SISA'
  | 'RUMUS_LUAS'
  | 'DIJUMLAH'
  | 'S_KALI_3'
  | 'KURANG_SATU_KALI'
  | 'SALAH_HITUNG';

export interface HasilDiagnosis {
  kode: KodeKesalahan;
  pesan: string;
}

export function diagnosis(soal: Soal, nilai: number | null, satuan: JenisSatuan | null): HasilDiagnosis {
  const target = jawabanSoal(soal);
  const V = volumePenuh(soal.bangun, soal.ukuran);
  const { p, l, t } = ukuranPLT(soal.bangun, soal.ukuran);
  const s = soal.satuan;
  const pec = soal.pecahan;

  if (nilai === null || Number.isNaN(nilai)) {
    return { kode: 'KOSONG', pesan: 'Isi jawabanmu dulu, ya.' };
  }
  if (nilai === target) {
    if (satuan === 'volume') return { kode: 'BENAR', pesan: `Benar! ${formatAngka(target)} ${s}³.` };
    return {
      kode: 'SATUAN',
      pesan: `Angkanya sudah benar! Tapi volume memakai satuan kubik (${s}³).`,
    };
  }
  if (pec && nilai === V) {
    return {
      kode: 'LUPA_PECAHAN',
      pesan: `Itu volume penuh. Soal hanya meminta ${pec.pembilang}/${pec.penyebut} bagian.`,
    };
  }
  if (pec && nilai === V - target) {
    return {
      kode: 'PECAHAN_SISA',
      pesan: `Itu volume bagian yang kosong. Soal meminta bagian yang terisi (${pec.pembilang}/${pec.penyebut}).`,
    };
  }
  if (nilai === luasPermukaanBalok(p, l, t)) {
    return { kode: 'RUMUS_LUAS', pesan: 'Itu luas permukaan. Volume = banyak kubus satuan di dalamnya.' };
  }
  if (soal.bangun === 'kubus') {
    if (nilai === 3 * p) return { kode: 'S_KALI_3', pesan: 's³ artinya s × s × s, bukan s × 3.' };
    if (nilai === p * p) {
      return { kode: 'KURANG_SATU_KALI', pesan: 'Baru dua sisi yang dikalikan. Kalikan sekali lagi dengan s.' };
    }
  } else {
    if (nilai === p + l + t) {
      return { kode: 'DIJUMLAH', pesan: 'Ukurannya dijumlah. Volume balok diperoleh dengan mengalikan p × l × t.' };
    }
    if (nilai === p * l || nilai === p * t || nilai === l * t) {
      return { kode: 'KURANG_SATU_KALI', pesan: 'Baru dua ukuran yang dikalikan. Kalikan lagi dengan ukuran ketiga.' };
    }
  }
  return { kode: 'SALAH_HITUNG', pesan: 'Belum tepat. Cek lagi perkalianmu langkah demi langkah.' };
}
