// Tipe data domain. Lihat docs/06-ARSITEKTUR-TEKNIS.md bagian 4.

export type Bangun = 'kubus' | 'balok';
export type KunciUkuran = 's' | 'p' | 'l' | 't';
export type SatuanPanjang = 'cm' | 'dm' | 'm';
export type JenisSatuan = 'panjang' | 'luas' | 'volume';
export type LevelBantuan = 1 | 2 | 3 | 4;

export interface Ukuran {
  s?: number;
  p?: number;
  l?: number;
  t?: number;
}

export interface Pecahan {
  pembilang: number;
  penyebut: number;
}

export interface Soal {
  id: string;
  modul: number;
  level: number;
  bangun: Bangun;
  /** nama benda di kalimat kesimpulan, mis. "kotak pensil" */
  benda: string;
  /** baris soal; angka ukuran ditulis {p:20}, huruf berwarna {p}, tebal **teks** */
  teks: string[];
  ukuran: Ukuran;
  pecahan?: Pecahan | null;
  satuan: SatuanPanjang;
  /** jawaban akhir dalam satuan³ */
  jawaban: number;
  /** opsional; bila kosong dibuat otomatis oleh engine/petunjuk.ts */
  petunjuk?: string[];
}

export interface StatusBantuan {
  level: LevelBantuan;
  benarBeruntun: number;
  salahBeruntun: number;
}

export interface HasilSoal {
  benar: boolean;
  kesalahan: number;
  petunjukDipakai: number;
  waktuDetik: number;
}
