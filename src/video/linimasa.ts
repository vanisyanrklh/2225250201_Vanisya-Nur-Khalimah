// Linimasa video pembelajaran: menghitung adegan aktif & kemajuan animasi pada waktu t. Fungsi murni.

export const JEDA_ADEGAN = 0.8; // detik hening setelah narasi tiap adegan
export const KATA_PER_DETIK = 2.4; // perkiraan durasi narasi bila suara belum dibuat

/** Perkiraan lama narasi (detik) dari jumlah kata — dipakai sebelum ada berkas suara. */
export function perkiraanDurasi(narasi: string): number {
  const kata = narasi.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2.5, kata / KATA_PER_DETIK);
}

export interface Posisi {
  /** indeks adegan aktif */
  indeks: number;
  /** waktu sejak adegan dimulai (detik) */
  lokal: number;
  /** 0..1 kemajuan adegan */
  kemajuan: number;
  /** total durasi video */
  total: number;
}

/** durasiNarasi[i] = lama suara adegan i; tiap adegan = narasi + JEDA_ADEGAN. */
export function posisiPada(t: number, durasiNarasi: number[]): Posisi {
  const panjang = durasiNarasi.map((d) => d + JEDA_ADEGAN);
  const total = panjang.reduce((a, b) => a + b, 0);
  let mulai = 0;
  for (let i = 0; i < panjang.length; i++) {
    if (t < mulai + panjang[i] || i === panjang.length - 1) {
      const lokal = Math.max(0, t - mulai);
      return { indeks: i, lokal, kemajuan: Math.min(1, lokal / panjang[i]), total };
    }
    mulai += panjang[i];
  }
  return { indeks: 0, lokal: 0, kemajuan: 0, total };
}

/** Waktu mulai tiap adegan (detik). */
export function waktuMulai(durasiNarasi: number[]): number[] {
  const hasil: number[] = [];
  let m = 0;
  for (const d of durasiNarasi) {
    hasil.push(m);
    m += d + JEDA_ADEGAN;
  }
  return hasil;
}

/** Kemajuan 0..1 dalam rentang [dari, sampai] dari u, dengan pelambatan halus. */
export function tahap(u: number, dari: number, sampai: number): number {
  const x = Math.min(1, Math.max(0, (u - dari) / (sampai - dari)));
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

/** Banyak lapis kubus satuan pada kemajuan u: lapis muncul satu per satu antara u = 0.15 dan 0.75. */
export function lapisPada(u: number, dari: number, ke: number): number {
  if (ke <= dari) return ke;
  const n = ke - dari;
  const k = Math.ceil(((u - 0.15) / 0.6) * n);
  return dari + Math.min(n, Math.max(0, k));
}
