import { describe, expect, it } from 'vitest';
import { diagnosis } from '../src/engine/diagnosis';
import { langkahMulai, perbaruiBantuan } from '../src/engine/fading';
import { acakTetap, cekDiketahui, cekSubstitusi, langkahHitung, tentukanModulAwal } from '../src/engine/penilaian';
import { petunjukUntuk } from '../src/engine/petunjuk';
import { uraiTeks } from '../src/engine/teks';
import type { Soal } from '../src/engine/tipe';
import {
  bacaAngka, formatAngka, jawabanSoal, keLiter, konversiVolume, volumeBalok, volumeKubus, volumeSebagian,
} from '../src/engine/volume';

const balok: Soal = {
  id: 'uji-balok', modul: 4, level: 1, bangun: 'balok', benda: 'balok', satuan: 'cm',
  teks: [], ukuran: { p: 8, l: 4, t: 3 }, jawaban: 96,
};
const kubus: Soal = {
  id: 'uji-kubus', modul: 4, level: 1, bangun: 'kubus', benda: 'kubus', satuan: 'cm',
  teks: [], ukuran: { s: 6 }, jawaban: 216,
};
const akuarium: Soal = {
  id: 'uji-air', modul: 6, level: 4, bangun: 'balok', benda: 'air', satuan: 'cm',
  teks: [], ukuran: { p: 60, l: 30, t: 40 }, pecahan: { pembilang: 2, penyebut: 3 }, jawaban: 48000,
};

describe('volume', () => {
  it('menghitung volume kubus dan balok', () => {
    expect(volumeKubus(6)).toBe(216);
    expect(volumeKubus(1)).toBe(1);
    expect(volumeKubus(10)).toBe(1000);
    expect(volumeBalok(8, 4, 3)).toBe(96);
    expect(volumeBalok(20, 6, 4)).toBe(480);
  });

  it('menghitung volume sebagian tanpa galat desimal', () => {
    expect(volumeSebagian(72000, { pembilang: 2, penyebut: 3 })).toBe(48000);
    expect(volumeSebagian(729000, { pembilang: 1, penyebut: 2 })).toBe(364500);
    expect(jawabanSoal(akuarium)).toBe(48000);
  });

  it('mengonversi satuan volume', () => {
    expect(konversiVolume(1000, 'cm', 'dm')).toBe(1);
    expect(konversiVolume(1, 'm', 'cm')).toBe(1_000_000);
    expect(keLiter(48000, 'cm')).toBe(48);
    expect(keLiter(6, 'm')).toBe(6000);
  });

  it('membaca dan menulis angka gaya Indonesia', () => {
    expect(bacaAngka('48.000')).toBe(48000);
    expect(bacaAngka(' 96 ')).toBe(96);
    expect(bacaAngka('364,5')).toBe(364.5);
    expect(bacaAngka('')).toBeNull();
    expect(bacaAngka('abc')).toBeNull();
    expect(formatAngka(48000)).toBe('48.000');
    expect(formatAngka(364.5)).toBe('364,5');
  });
});

describe('diagnosis', () => {
  it('mengenali jawaban benar dan salah satuan', () => {
    expect(diagnosis(balok, 96, 'volume').kode).toBe('BENAR');
    expect(diagnosis(balok, 96, 'luas').kode).toBe('SATUAN');
    expect(diagnosis(balok, null, 'volume').kode).toBe('KOSONG');
  });

  it('mengenali rumus luas permukaan', () => {
    expect(diagnosis(balok, 136, 'volume').kode).toBe('RUMUS_LUAS');
    expect(diagnosis({ ...kubus, ukuran: { s: 4 }, jawaban: 64 }, 96, 'volume').kode).toBe('RUMUS_LUAS');
  });

  it('mengenali s × 3 dan ukuran yang dijumlah', () => {
    expect(diagnosis(kubus, 18, 'volume').kode).toBe('S_KALI_3');
    expect(diagnosis(kubus, 36, 'volume').kode).toBe('KURANG_SATU_KALI');
    expect(diagnosis(balok, 15, 'volume').kode).toBe('DIJUMLAH');
    expect(diagnosis(balok, 32, 'volume').kode).toBe('KURANG_SATU_KALI');
    expect(diagnosis(balok, 86, 'volume').kode).toBe('SALAH_HITUNG');
  });

  it('mengenali kesalahan volume sebagian', () => {
    expect(diagnosis(akuarium, 48000, 'volume').kode).toBe('BENAR');
    expect(diagnosis(akuarium, 72000, 'volume').kode).toBe('LUPA_PECAHAN');
    expect(diagnosis(akuarium, 24000, 'volume').kode).toBe('PECAHAN_SISA');
  });
});

describe('fading', () => {
  it('naik level setelah 2 benar berturut', () => {
    let s = { level: 1 as const, benarBeruntun: 0, salahBeruntun: 0 };
    const s1 = perbaruiBantuan(s, true);
    expect(s1).toEqual({ level: 1, benarBeruntun: 1, salahBeruntun: 0 });
    expect(perbaruiBantuan(s1, true)).toEqual({ level: 2, benarBeruntun: 0, salahBeruntun: 0 });
    s = { level: 1, benarBeruntun: 1, salahBeruntun: 0 };
    expect(perbaruiBantuan(s, false).benarBeruntun).toBe(0);
  });

  it('turun level setelah 2 salah berturut, dan tidak melewati batas', () => {
    const s = perbaruiBantuan(perbaruiBantuan({ level: 3, benarBeruntun: 0, salahBeruntun: 0 }, false), false);
    expect(s.level).toBe(2);
    expect(perbaruiBantuan({ level: 1, benarBeruntun: 0, salahBeruntun: 1 }, false).level).toBe(1);
    expect(perbaruiBantuan({ level: 4, benarBeruntun: 1, salahBeruntun: 0 }, true).level).toBe(4);
  });

  it('menentukan langkah mulai sesuai level', () => {
    expect(langkahMulai(1)).toBe(4);
    expect(langkahMulai(2)).toBe(3);
    expect(langkahMulai(3)).toBe(1);
    expect(langkahMulai(4)).toBe(0);
    expect(langkahMulai(4, true)).toBe(1);
  });
});

describe('penilaian', () => {
  it('memeriksa isian diketahui dan substitusi', () => {
    expect(cekDiketahui(balok, { p: 8, l: 4, t: 3 })).toEqual([]);
    expect(cekDiketahui(balok, { p: 8, l: 3, t: 4 })).toEqual(['l', 't']);
    expect(cekSubstitusi(balok, [8, 4, 3])).toEqual([]);
    expect(cekSubstitusi(balok, [8, 4, 4])).toEqual([2]);
    expect(cekSubstitusi(kubus, [6, 6, null])).toEqual([2]);
  });

  it('membuat langkah hitung bertahap', () => {
    expect(langkahHitung(balok)).toEqual([
      { a: 8, op: '×', b: 4, hasil: 32 },
      { a: 32, op: '×', b: 3, hasil: 96 },
    ]);
    const l = langkahHitung(akuarium);
    expect(l.map((x) => x.hasil)).toEqual([1800, 72000, 144000, 48000]);
    const setengah = langkahHitung({ ...akuarium, pecahan: { pembilang: 1, penyebut: 2 } });
    expect(setengah).toHaveLength(3);
    expect(setengah[2]).toEqual({ a: 72000, op: ':', b: 2, hasil: 36000 });
  });

  it('menentukan modul awal dari tes awal', () => {
    expect(tentukanModulAwal(5)).toBe(5);
    expect(tentukanModulAwal(4)).toBe(5);
    expect(tentukanModulAwal(3)).toBe(3);
    expect(tentukanModulAwal(2)).toBe(3);
    expect(tentukanModulAwal(1)).toBe(1);
    expect(tentukanModulAwal(0)).toBe(1);
  });

  it('mengacak dengan urutan tetap', () => {
    const a = acakTetap([1, 2, 3, 4], 'x');
    expect(acakTetap([1, 2, 3, 4], 'x')).toEqual(a);
    expect([...a].sort()).toEqual([1, 2, 3, 4]);
  });
});

describe('teks & petunjuk', () => {
  it('mengurai token soal', () => {
    expect(uraiTeks('p = {p:8} cm, **Berapa?** {t}')).toEqual([
      { jenis: 'teks', isi: 'p = ' },
      { jenis: 'ukuran', kunci: 'p', nilai: 8 },
      { jenis: 'teks', isi: ' cm, ' },
      { jenis: 'tebal', isi: 'Berapa?' },
      { jenis: 'teks', isi: ' ' },
      { jenis: 'huruf', kunci: 't' },
    ]);
  });

  it('membuat 3 petunjuk bertingkat', () => {
    expect(petunjukUntuk(balok)).toHaveLength(3);
    expect(petunjukUntuk(kubus)[1]).toContain('6 × 6 × 6');
    expect(petunjukUntuk(akuarium)[1]).toContain('bagi 3');
  });
});

import { zonaMain } from '../src/engine/zona';

describe('zonaMain', () => {
  it('beranda, menu modul, progres, profil, pengaturan, kenalan = zona main', () => {
    for (const r of ['/', '/kenalan', '/belajar', '/progres', '/profil', '/pengaturan', '/profil/']) {
      expect(zonaMain(r)).toBe(true);
    }
  });
  it('modul, lab, dan tantangan = zona belajar (tanpa musik)', () => {
    for (const r of ['/modul/0', '/modul/5', '/lab', '/tantangan', '/tidak-ada']) {
      expect(zonaMain(r)).toBe(false);
    }
  });
});
