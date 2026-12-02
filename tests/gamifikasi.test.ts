import { describe, expect, it } from 'vitest';
import { hitungBintang, infoLevel, misiHarian, xpUntukSoal } from '../src/engine/gamifikasi';

describe('XP & level', () => {
  it('memberi XP soal sesuai hasil dan petunjuk', () => {
    expect(xpUntukSoal({ benar: true, petunjukDipakai: 0 })).toBe(10);
    expect(xpUntukSoal({ benar: false, petunjukDipakai: 0 })).toBe(6);
    expect(xpUntukSoal({ benar: true, petunjukDipakai: 2 })).toBe(8);
    expect(xpUntukSoal({ benar: false, petunjukDipakai: 3 })).toBe(3);
  });

  it('menghitung level dari XP', () => {
    expect(infoLevel(0)).toEqual({ level: 1, xpDalamLevel: 0, xpPerLevel: 100, persen: 0 });
    expect(infoLevel(99).level).toBe(1);
    expect(infoLevel(100)).toEqual({ level: 2, xpDalamLevel: 0, xpPerLevel: 100, persen: 0 });
    expect(infoLevel(245)).toEqual({ level: 3, xpDalamLevel: 45, xpPerLevel: 100, persen: 45 });
    expect(infoLevel(-5).level).toBe(1);
  });
});

describe('bintang', () => {
  it('3 / 2 / 1 bintang sesuai persentase tanpa kesalahan', () => {
    expect(hitungBintang(8, 8)).toBe(3);
    expect(hitungBintang(9, 10)).toBe(3);
    expect(hitungBintang(5, 8)).toBe(2);
    expect(hitungBintang(4, 8)).toBe(1);
    expect(hitungBintang(0, 6)).toBe(1);
    expect(hitungBintang(0, 0)).toBe(3);
  });
});

describe('misi harian', () => {
  const hariIni = new Date(2026, 10, 12, 15);
  const pada = (tgl: number, jam = 9) => new Date(2026, 10, tgl, jam).toISOString();

  it('hanya menghitung soal hari ini', () => {
    expect(misiHarian([pada(12), pada(11), pada(12, 13)], hariIni)).toEqual({ selesai: 2, target: 3, tercapai: false });
  });

  it('tercapai setelah target, angka tidak melebihi target', () => {
    expect(misiHarian([pada(12), pada(12), pada(12), pada(12)], hariIni)).toEqual({ selesai: 3, target: 3, tercapai: true });
  });
});
