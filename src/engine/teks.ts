// Mengurai teks soal: {p:20} = angka ukuran, {p} = huruf berwarna, **x** = tebal.
import type { KunciUkuran } from './tipe';

export type Potongan =
  | { jenis: 'teks'; isi: string }
  | { jenis: 'tebal'; isi: string }
  | { jenis: 'huruf'; kunci: KunciUkuran }
  | { jenis: 'ukuran'; kunci: KunciUkuran; nilai: number };

const POLA = /(\*\*[^*]+\*\*|\{[pslt](?::\d+)?\})/g;

export function uraiTeks(baris: string): Potongan[] {
  return baris
    .split(POLA)
    .filter((b) => b !== '')
    .map((b): Potongan => {
      if (b.startsWith('**') && b.endsWith('**')) return { jenis: 'tebal', isi: b.slice(2, -2) };
      const m = /^\{([pslt])(?::(\d+))?\}$/.exec(b);
      if (m) {
        const kunci = m[1] as KunciUkuran;
        return m[2] === undefined ? { jenis: 'huruf', kunci } : { jenis: 'ukuran', kunci, nilai: Number(m[2]) };
      }
      return { jenis: 'teks', isi: b };
    });
}

/** Semua angka ukuran di soal, berguna untuk validasi konten. */
export function ukuranDalamTeks(teks: string[]): { kunci: KunciUkuran; nilai: number }[] {
  return teks.flatMap(uraiTeks).flatMap((p) => (p.jenis === 'ukuran' ? [{ kunci: p.kunci, nilai: p.nilai }] : []));
}
