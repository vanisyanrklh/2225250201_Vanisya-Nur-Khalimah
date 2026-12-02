import type { Soal } from '../engine/tipe';
import dataSoal from './soal.json';

export const SEMUA_SOAL = dataSoal as unknown as Soal[];

export function soalModul(modul: number): Soal[] {
  return SEMUA_SOAL.filter((s) => s.modul === modul);
}

export interface InfoModul {
  no: number;
  judul: string;
  ringkas: string;
  path: string;
  menit: number;
}

export const DAFTAR_MODUL: InfoModul[] = [
  { no: 0, judul: 'Tes Awal', ringkas: '5 soal singkat untuk menentukan titik mulai.', path: '/modul/0', menit: 3 },
  { no: 1, judul: 'Unsur Kubus & Balok', ringkas: 'Sisi, rusuk, titik sudut, ukuran, jaring-jaring.', path: '/modul/1', menit: 5 },
  { no: 2, judul: 'Dari Kubus Satuan ke Rumus', ringkas: 'Mengisi balok dengan kubus kecil lapis demi lapis.', path: '/modul/2', menit: 7 },
  { no: 3, judul: 'Contoh Soal Bertahap', ringkas: 'Ikuti contoh langkah demi langkah.', path: '/modul/3', menit: 5 },
  { no: 4, judul: 'Latihan Berpemandu', ringkas: 'Latihan dengan bantuan yang makin berkurang.', path: '/modul/4', menit: 10 },
  { no: 5, judul: 'Soal Cerita', ringkas: 'Temukan ukuran penting di soal cerita.', path: '/modul/5', menit: 10 },
  { no: 6, judul: 'Volume Sebagian', ringkas: 'Air mengisi 1/2, 2/3, 3/4 bagian.', path: '/modul/6', menit: 8 },
  { no: 7, judul: 'Latihan Akhir', ringkas: 'Soal campuran dan jelaskan kembali.', path: '/modul/7', menit: 10 },
];

export interface SoalTesAwal {
  tanya: string;
  jawaban: number;
  satuan?: string;
}

export const TES_AWAL: SoalTesAwal[] = [
  { tanya: 'Berapa banyak rusuk pada balok?', jawaban: 12 },
  { tanya: 'Sebuah balok tersusun dari 3 lapis. Tiap lapis berisi 4 × 2 kubus satuan. Berapa kubus satuan seluruhnya?', jawaban: 24 },
  { tanya: 'Sebuah kubus memiliki sisi 4 cm. Berapa volumenya?', jawaban: 64, satuan: 'cm³' },
  { tanya: 'Balok dengan p = 7 cm, l = 3 cm, t = 2 cm. Berapa volumenya?', jawaban: 42, satuan: 'cm³' },
  { tanya: 'Kotak susu berukuran 6 cm × 4 cm × 10 cm. Berapa volumenya?', jawaban: 240, satuan: 'cm³' },
];

export interface LangkahContoh {
  judul: string;
  isi: string[];
  penjelasan: string;
}

export interface Contoh {
  bangun: 'kubus' | 'balok';
  ukuran: { p: number; l: number; t: number };
  soal: string[];
  langkah: LangkahContoh[];
}

export const CONTOH: Contoh[] = [
  {
    bangun: 'balok',
    ukuran: { p: 8, l: 4, t: 3 },
    soal: ['Sebuah balok memiliki panjang {p:8} cm, lebar {l:4} cm, dan tinggi {t:3} cm.', '**Berapa volume balok tersebut?**'],
    langkah: [
      { judul: '1. Diketahui', isi: ['{p} = {p:8} cm, {l} = {l:4} cm, {t} = {t:3} cm'], penjelasan: 'Tulis dulu semua ukuran dari soal.' },
      { judul: '2. Ditanya', isi: ['Volume balok (V)'], penjelasan: 'Apa yang dicari? Volume.' },
      { judul: '3. Rumus', isi: ['V = {p} × {l} × {t}'], penjelasan: 'Rumus volume balok: panjang × lebar × tinggi.' },
      { judul: '4. Substitusi', isi: ['V = {p:8} × {l:4} × {t:3}'], penjelasan: 'Ganti huruf dengan angka yang warnanya sama.' },
      { judul: '5. Hitung', isi: ['{p:8} × {l:4} = 32', '32 × {t:3} = 96'], penjelasan: 'Kalikan dua angka dulu, lalu kali angka ketiga.' },
      { judul: '6. Simpulkan', isi: ['Jadi, volume balok adalah **96 cm³**.'], penjelasan: 'Jangan lupa satuan kubik (cm³).' },
      { judul: '7. Cek ulang', isi: ['Angka sama dengan soal? ✓', 'Satuan kubik (cm³)? ✓'], penjelasan: 'Cocokkan lagi dengan soal.' },
    ],
  },
  {
    bangun: 'kubus',
    ukuran: { p: 6, l: 6, t: 6 },
    soal: ['Sebuah kubus memiliki panjang sisi {s:6} cm.', '**Berapa volume kubus tersebut?**'],
    langkah: [
      { judul: '1. Diketahui', isi: ['{s} = {s:6} cm'], penjelasan: 'Kubus hanya punya satu ukuran: sisi.' },
      { judul: '2. Ditanya', isi: ['Volume kubus (V)'], penjelasan: 'Apa yang dicari? Volume.' },
      { judul: '3. Rumus', isi: ['V = {s} × {s} × {s} = {s}³'], penjelasan: 's³ artinya s dikali dirinya sendiri 3 kali.' },
      { judul: '4. Substitusi', isi: ['V = {s:6} × {s:6} × {s:6}'], penjelasan: 'Ganti s dengan 6.' },
      { judul: '5. Hitung', isi: ['{s:6} × {s:6} = 36', '36 × {s:6} = 216'], penjelasan: 'Kalikan bertahap agar tidak salah.' },
      { judul: '6. Simpulkan', isi: ['Jadi, volume kubus adalah **216 cm³**.'], penjelasan: 'Ingat: 6³ bukan 6 × 3.' },
      { judul: '7. Cek ulang', isi: ['Angka sama dengan soal? ✓', 'Satuan kubik (cm³)? ✓'], penjelasan: 'Cocokkan lagi dengan soal.' },
    ],
  },
];

export const PERNYATAAN_JELASKAN: { teks: string; benar: boolean }[] = [
  { teks: 'Volume adalah banyaknya kubus satuan yang mengisi bangun ruang.', benar: true },
  { teks: 'Volume balok dihitung dengan menjumlahkan panjang, lebar, dan tinggi.', benar: false },
  { teks: 'Satu lapis alas balok berisi p × l kubus, dan ada t lapis.', benar: true },
  { teks: 's³ pada kubus artinya s × 3.', benar: false },
  { teks: 'Volume 2/3 bagian dihitung: volume penuh × 2, lalu dibagi 3.', benar: true },
  { teks: 'Satuan volume adalah satuan kubik, misalnya cm³.', benar: true },
];
