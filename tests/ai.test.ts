import { describe, expect, it } from 'vitest';
import {
  angkaDiSoal, angkaTantangan, angkaTerlarang, bolehCobaUlang, bersihkanPertanyaan, galatDariStatus, pesanGalat, potongRiwayat, rapikanBalasan, sensorJawaban, teksSoalPolos,
} from '../src/engine/ai';
import type { Soal } from '../src/engine/tipe';

const akuarium: Soal = {
  id: 'uji-air', modul: 6, level: 4, bangun: 'balok', benda: 'air', satuan: 'cm',
  teks: ['Akuarium: panjang {p:60} cm, lebar {l:30} cm, tinggi {t:40} cm.', 'Diisi air **2/3 bagian**.', '**Berapa volume air?**'],
  ukuran: { p: 60, l: 30, t: 40 }, pecahan: { pembilang: 2, penyebut: 3 }, jawaban: 48000,
};
const kubus: Soal = {
  id: 'uji-kubus', modul: 4, level: 1, bangun: 'kubus', benda: 'kubus', satuan: 'cm',
  teks: ['Kubus dengan sisi {s:6} cm.', '**Berapa volumenya?**'], ukuran: { s: 6 }, jawaban: 216,
};

describe('konteks soal', () => {
  it('membuang token format dari teks soal', () => {
    expect(teksSoalPolos(akuarium.teks)).toBe(
      'Akuarium: panjang 60 cm, lebar 30 cm, tinggi 40 cm. Diisi air 2/3 bagian. Berapa volume air?',
    );
  });

  it('merapikan pertanyaan siswa', () => {
    expect(bersihkanPertanyaan('  aku   bingung\n mulai dari mana? ')).toBe('aku bingung mulai dari mana?');
    expect(bersihkanPertanyaan('   ')).toBeNull();
    expect(bersihkanPertanyaan('a'.repeat(500))).toHaveLength(300);
  });

  it('hanya mengirim 10 pesan terakhir', () => {
    const r = Array.from({ length: 14 }, (_, i) => ({ peran: 'siswa' as const, teks: `p${i}` }));
    expect(potongRiwayat(r)).toHaveLength(10);
    expect(potongRiwayat(r)[0].teks).toBe('p4');
  });
});

describe('sensor jawaban', () => {
  it('mendaftar hasil hitung, volume penuh, dan jawaban akhir', () => {
    expect(angkaTerlarang(akuarium).sort((a, b) => a - b)).toEqual([1800, 48000, 72000, 144000]);
    expect(angkaTerlarang(kubus).sort((a, b) => a - b)).toEqual([36, 216]);
  });

  it('menyensor angka terlarang dalam berbagai format', () => {
    const n = angkaTerlarang(akuarium);
    expect(sensorJawaban('Volume airnya 48.000 cm³.', n)).toBe('Volume airnya ▢ cm³.');
    expect(sensorJawaban('Hasilnya 48000 atau 72,000.', n)).toBe('Hasilnya ▢ atau ▢.');
  });

  it('tidak menyensor ukuran di soal atau angka lain', () => {
    const n = angkaTerlarang(kubus);
    expect(sensorJawaban('Sisinya 6 cm, jadi hitung 6 × 6 dulu.', n)).toBe('Sisinya 6 cm, jadi hitung 6 × 6 dulu.');
    expect(sensorJawaban('Coba 2160 dan 1216.', n)).toBe('Coba 2160 dan 1216.');
    expect(sensorJawaban('6 × 6 = 36, lalu 36 × 6 = 216.', n)).toBe('6 × 6 = ▢, lalu ▢ × 6 = ▢.');
  });
});

describe('sensor mode khusus', () => {
  it('Alat Sorot: semua angka ukuran di soal ikut disensor, termasuk yang kecil', () => {
    const n = angkaDiSoal(kubus);
    expect(n).toContain(6);
    expect(sensorJawaban('Cari angka 6 di kalimat sisi.', n)).toBe('Cari angka ▢ di kalimat sisi.');
    expect(angkaDiSoal(akuarium)).toEqual(expect.arrayContaining([60, 30, 40, 48000]));
  });
  it('Tantangan: semua pembagi target disensor, target sendiri tidak', () => {
    expect(angkaTantangan(24)).toEqual([2, 3, 4, 6, 8, 12]);
    expect(angkaTantangan(7)).toEqual([]);
    const n = angkaTantangan(192);
    expect(sensorJawaban('Target 192, coba panjang 8 dan lebar 4.', n)).toBe('Target 192, coba panjang ▢ dan lebar ▢.');
  });
});

describe('balasan & galat', () => {
  it('membuang markdown dan membatasi kalimat', () => {
    expect(rapikanBalasan('**Bagus!** Coba lihat `p`. Lalu l. Lalu t. Kalimat kelima.')).toBe('Bagus! Coba lihat p. Lalu l. Lalu t.');
    expect(rapikanBalasan('x'.repeat(500)).length).toBeLessThanOrEqual(400);
  });

  it('memetakan status HTTP dan memberi pesan ramah', () => {
    expect(galatDariStatus(429)).toBe('batas');
    expect(galatDariStatus(429, 'kuota-harian')).toBe('kuota-harian');
    expect(bolehCobaUlang('server')).toBe(true);
    expect(bolehCobaUlang('waktu')).toBe(true);
    expect(bolehCobaUlang('batas')).toBe(false);
    expect(bolehCobaUlang('kuota-harian')).toBe(false);
    expect(bolehCobaUlang('offline')).toBe(false);
    expect(pesanGalat('kuota-harian')).toContain('besok');
    expect(galatDariStatus(504)).toBe('waktu');
    expect(galatDariStatus(500)).toBe('server');
    expect(pesanGalat('offline')).toContain('internet');
    expect(pesanGalat('batas')).toContain('1 menit');
  });
});
