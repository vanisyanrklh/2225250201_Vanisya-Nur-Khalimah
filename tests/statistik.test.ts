import { describe, expect, it } from 'vitest';
import { daftarLencana, hitungAkurasi, hitungStreak, keTanggal } from '../src/engine/statistik';

const pada = (bulan: number, tgl: number, jam = 10) => new Date(2026, bulan, tgl, jam).toISOString();
const hariIni = new Date(2026, 10, 11, 15);

describe('streak', () => {
  it('menulis tanggal lokal', () => {
    expect(keTanggal(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('menghitung hari berturut-turut sampai hari ini', () => {
    expect(hitungStreak([pada(10, 11), pada(10, 10), pada(10, 9), pada(10, 7)], hariIni)).toBe(3);
  });

  it('beberapa latihan di hari yang sama dihitung satu hari', () => {
    expect(hitungStreak([pada(10, 11, 8), pada(10, 11, 20)], hariIni)).toBe(1);
  });

  it('tetap hidup bila hari ini belum latihan tapi kemarin sudah', () => {
    expect(hitungStreak([pada(10, 10), pada(10, 9)], hariIni)).toBe(2);
  });

  it('putus bila terakhir latihan dua hari lalu atau belum pernah', () => {
    expect(hitungStreak([pada(10, 9)], hariIni)).toBe(0);
    expect(hitungStreak([], hariIni)).toBe(0);
  });

  it('melewati pergantian bulan', () => {
    expect(hitungStreak([pada(10, 1), pada(9, 31)], new Date(2026, 10, 1, 12))).toBe(2);
  });
});

describe('akurasi', () => {
  const r = [
    { soalId: 'a1', benar: true, tanggal: '' },
    { soalId: 'a2', benar: false, tanggal: '' },
    { soalId: 'a3', benar: true, tanggal: '' },
    { soalId: 'b1', benar: false, tanggal: '' },
  ];
  it('menghitung persen soal tanpa kesalahan', () => {
    expect(hitungAkurasi(r, (id) => id.startsWith('a'))).toEqual({ dikerjakan: 3, benar: 2, persen: 67 });
  });
  it('0% bila belum ada soal', () => {
    expect(hitungAkurasi(r, () => false)).toEqual({ dikerjakan: 0, benar: 0, persen: 0 });
  });
});

describe('lencana', () => {
  const kosong = { modulSelesai: [], riwayat: [], streak: 0, skorTantanganTerbaik: 0, jumlahModul: 8 };

  it('belum ada lencana di awal', () => {
    expect(daftarLencana(kosong).filter((l) => l.dapat)).toHaveLength(0);
  });

  it('memberi lencana sesuai syarat', () => {
    const dapat = daftarLencana({
      ...kosong,
      modulSelesai: [0, 1, 5],
      streak: 3,
      skorTantanganTerbaik: 5,
      riwayat: Array.from({ length: 10 }, (_, i) => ({ soalId: `x${i}`, benar: true, tanggal: '' })),
    })
      .filter((l) => l.dapat)
      .map((l) => l.id);
    expect(dapat).toEqual(['pertama', 'unsur', 'teliti', 'cerita', 'rajin', 'jawara']);
  });

  it('lencana tamat bila semua modul selesai', () => {
    const l = daftarLencana({ ...kosong, modulSelesai: [0, 1, 2, 3, 4, 5, 6, 7] });
    expect(l.find((x) => x.id === 'tamat')?.dapat).toBe(true);
  });
});
