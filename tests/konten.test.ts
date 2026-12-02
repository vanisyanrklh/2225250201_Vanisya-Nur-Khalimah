// Memastikan bank soal konsisten: jawaban benar, angka di teks sesuai ukuran, aturan penulisan soal.
import { describe, expect, it } from 'vitest';
import { CONTOH, DAFTAR_MODUL, SEMUA_SOAL, TES_AWAL } from '../src/content';
import { ukuranDalamTeks } from '../src/engine/teks';
import { jawabanSoal, kunciUkuran } from '../src/engine/volume';

describe('bank soal', () => {
  it('id soal unik', () => {
    const id = SEMUA_SOAL.map((s) => s.id);
    expect(new Set(id).size).toBe(id.length);
  });

  it.each(SEMUA_SOAL.map((s) => [s.id, s] as const))('%s: jawaban sesuai perhitungan', (_, s) => {
    expect(jawabanSoal(s)).toBe(s.jawaban);
    expect(Number.isInteger(s.jawaban)).toBe(true);
  });

  it.each(SEMUA_SOAL.map((s) => [s.id, s] as const))('%s: angka di teks sesuai ukuran', (_, s) => {
    const diTeks = ukuranDalamTeks(s.teks);
    for (const k of kunciUkuran(s.bangun)) {
      const cocok = diTeks.filter((x) => x.kunci === k);
      expect(cocok, `ukuran ${k} harus muncul tepat sekali`).toHaveLength(1);
      expect(cocok[0].nilai).toBe(s.ukuran[k]);
    }
  });

  it.each(SEMUA_SOAL.map((s) => [s.id, s] as const))('%s: maksimal 3 kalimat, pertanyaan di akhir', (_, s) => {
    expect(s.teks.length).toBeLessThanOrEqual(3);
    expect(s.teks[s.teks.length - 1]).toMatch(/^\*\*.+\?\*\*$/);
  });

  it('setiap modul latihan punya soal', () => {
    for (const m of [4, 5, 6, 7]) expect(SEMUA_SOAL.some((s) => s.modul === m)).toBe(true);
  });

  it('modul 6 berisi soal volume sebagian', () => {
    expect(SEMUA_SOAL.filter((s) => s.modul === 6).every((s) => s.pecahan)).toBe(true);
  });
});

describe('konten lain', () => {
  it('daftar modul 0–7 berurutan', () => {
    expect(DAFTAR_MODUL.map((m) => m.no)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
  it('tes awal berisi 5 soal', () => {
    expect(TES_AWAL).toHaveLength(5);
  });
  it('contoh soal memiliki 7 langkah', () => {
    for (const c of CONTOH) expect(c.langkah).toHaveLength(7);
  });
});
