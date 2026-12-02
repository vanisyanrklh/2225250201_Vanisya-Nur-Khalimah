// Petunjuk bertingkat (arahan → langkah spesifik → contoh serupa). docs/03 bagian 7.
import type { Soal } from './tipe';
import { formatAngka } from './volume';

export function petunjukUntuk(soal: Soal): string[] {
  if (soal.petunjuk && soal.petunjuk.length >= 3) return soal.petunjuk;
  const u = soal.satuan;
  const pec = soal.pecahan;
  const tambahPecahan = pec
    ? ` Setelah volume penuh ketemu, kalikan ${pec.pembilang} lalu bagi ${pec.penyebut}.`
    : '';

  if (soal.bangun === 'kubus') {
    const s = soal.ukuran.s ?? 0;
    const c = s === 3 ? 4 : 3;
    return [
      'Kubus hanya punya satu ukuran: sisi (s). Rumusnya V = s × s × s.',
      `Ganti s dengan ${s}: V = ${s} × ${s} × ${s}. Kalikan dua angka dulu.${tambahPecahan}`,
      `Contoh serupa: kubus s = ${c} → ${c} × ${c} = ${c * c}, lalu ${c * c} × ${c} = ${formatAngka(c ** 3)} ${u}³.` +
        (pec ? ` Lalu ${pec.pembilang}/${pec.penyebut} bagiannya.` : ''),
    ];
  }
  const { p = 0, l = 0, t = 0 } = soal.ukuran;
  return [
    'Cari panjang (p), lebar (l), dan tinggi (t) di soal. Rumusnya V = p × l × t.',
    `Ganti p = ${p}, l = ${l}, t = ${t}. Hitung ${p} × ${l} dulu, lalu kali ${t}.${tambahPecahan}`,
    `Contoh serupa: balok 5 × 2 × 3 → 5 × 2 = 10, lalu 10 × 3 = 30 ${u}³.` +
      (pec ? ` Jika diisi 1/2 bagian: 30 : 2 = 15 ${u}³.` : ''),
  ];
}
