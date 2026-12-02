// Penilaian per langkah pengerjaan soal.
import type { KunciUkuran, Soal } from './tipe';
import { faktorSubstitusi, kunciUkuran, volumePenuh } from './volume';

/** Mengembalikan kunci ukuran yang isiannya salah. */
export function cekDiketahui(soal: Soal, isian: Partial<Record<KunciUkuran, number | null>>): KunciUkuran[] {
  return kunciUkuran(soal.bangun).filter((k) => isian[k] !== soal.ukuran[k]);
}

/** Mengembalikan indeks kotak substitusi yang salah. */
export function cekSubstitusi(soal: Soal, isian: (number | null)[]): number[] {
  return faktorSubstitusi(soal.bangun, soal.ukuran)
    .map((f, i) => (isian[i] === f.nilai ? -1 : i))
    .filter((i) => i >= 0);
}

export interface LangkahHitung {
  a: number;
  op: '×' | ':';
  b: number;
  hasil: number;
}

/** Perkalian bertahap: (f1 × f2) lalu × f3, kemudian pecahan bila ada. */
export function langkahHitung(soal: Soal): LangkahHitung[] {
  const [f1, f2, f3] = faktorSubstitusi(soal.bangun, soal.ukuran).map((f) => f.nilai);
  const hasil: LangkahHitung[] = [
    { a: f1, op: '×', b: f2, hasil: f1 * f2 },
    { a: f1 * f2, op: '×', b: f3, hasil: f1 * f2 * f3 },
  ];
  if (soal.pecahan) {
    const V = volumePenuh(soal.bangun, soal.ukuran);
    const { pembilang, penyebut } = soal.pecahan;
    let x = V;
    if (pembilang !== 1) {
      hasil.push({ a: V, op: '×', b: pembilang, hasil: V * pembilang });
      x = V * pembilang;
    }
    hasil.push({ a: x, op: ':', b: penyebut, hasil: x / penyebut });
  }
  return hasil;
}

/** Diagnostik tes awal → modul awal. Lihat docs/04-KONTEN-MATERI.md bagian 4. */
export function tentukanModulAwal(jumlahBenar: number): number {
  if (jumlahBenar >= 4) return 5;
  if (jumlahBenar >= 2) return 3;
  return 1;
}

/** Urutan acak yang selalu sama untuk soal yang sama (agar tidak berubah saat render ulang). */
export function acakTetap<T>(arr: T[], benih: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < benih.length; i++) h = Math.imul(h ^ benih.charCodeAt(i), 16777619);
  const hasil = [...arr];
  for (let i = hasil.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const j = h % (i + 1);
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}
