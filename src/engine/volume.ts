import type { Bangun, KunciUkuran, Pecahan, SatuanPanjang, Soal, Ukuran } from './tipe';

export function volumeKubus(s: number): number {
  return s * s * s;
}

export function volumeBalok(p: number, l: number, t: number): number {
  return p * l * t;
}

export function luasPermukaanKubus(s: number): number {
  return 6 * s * s;
}

export function luasPermukaanBalok(p: number, l: number, t: number): number {
  return 2 * (p * l + p * t + l * t);
}

/** Ukuran dalam bentuk p, l, t. Untuk kubus p = l = t = s. */
export function ukuranPLT(bangun: Bangun, u: Ukuran): { p: number; l: number; t: number } {
  if (bangun === 'kubus') {
    const s = u.s ?? 0;
    return { p: s, l: s, t: s };
  }
  return { p: u.p ?? 0, l: u.l ?? 0, t: u.t ?? 0 };
}

export function kunciUkuran(bangun: Bangun): KunciUkuran[] {
  return bangun === 'kubus' ? ['s'] : ['p', 'l', 't'];
}

/** Faktor yang masuk ke rumus saat substitusi, berurutan. */
export function faktorSubstitusi(bangun: Bangun, u: Ukuran): { kunci: KunciUkuran; nilai: number }[] {
  if (bangun === 'kubus') {
    const s = u.s ?? 0;
    return [
      { kunci: 's', nilai: s },
      { kunci: 's', nilai: s },
      { kunci: 's', nilai: s },
    ];
  }
  return [
    { kunci: 'p', nilai: u.p ?? 0 },
    { kunci: 'l', nilai: u.l ?? 0 },
    { kunci: 't', nilai: u.t ?? 0 },
  ];
}

export function volumePenuh(bangun: Bangun, u: Ukuran): number {
  const { p, l, t } = ukuranPLT(bangun, u);
  return bangun === 'kubus' ? volumeKubus(p) : volumeBalok(p, l, t);
}

/**
 * Volume sebagian. Dikali pembilang dulu lalu dibagi penyebut
 * agar tidak terjadi galat desimal (mis. 2/3 × 72000 = 72000 × 2 : 3).
 */
export function volumeSebagian(volume: number, pecahan: Pecahan): number {
  return (volume * pecahan.pembilang) / pecahan.penyebut;
}

export function jawabanSoal(soal: Soal): number {
  const v = volumePenuh(soal.bangun, soal.ukuran);
  return soal.pecahan ? volumeSebagian(v, soal.pecahan) : v;
}

const PANGKAT: Record<SatuanPanjang, number> = { cm: 0, dm: 1, m: 2 };

/** Konversi volume antar satuan kubik, mis. 1000 cm³ → 1 dm³. */
export function konversiVolume(nilai: number, dari: SatuanPanjang, ke: SatuanPanjang): number {
  const selisih = 3 * (PANGKAT[dari] - PANGKAT[ke]);
  const faktor = 10 ** Math.abs(selisih);
  return selisih >= 0 ? nilai * faktor : nilai / faktor;
}

/** Volume dalam liter (1 liter = 1 dm³). */
export function keLiter(nilai: number, satuan: SatuanPanjang): number {
  return konversiVolume(nilai, satuan, 'dm');
}

/** Format angka gaya Indonesia: 48000 → "48.000", 364.5 → "364,5". */
export function formatAngka(n: number): string {
  return n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
}

/**
 * Membaca isian siswa. Titik dianggap pemisah ribuan (gaya Indonesia),
 * koma dianggap desimal. Mengembalikan null bila bukan angka.
 */
export function bacaAngka(teks: string): number | null {
  const bersih = teks.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  if (bersih === '' || !/^-?\d+(\.\d+)?$/.test(bersih)) return null;
  return Number(bersih);
}
