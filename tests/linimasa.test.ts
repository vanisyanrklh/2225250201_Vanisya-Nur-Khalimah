import { describe, expect, it } from 'vitest';
import videoData from '../src/content/video.json';
import { JEDA_ADEGAN, lapisPada, perkiraanDurasi, posisiPada, tahap, waktuMulai } from '../src/video/linimasa';

describe('linimasa video', () => {
  const d = [2, 3, 1];

  it('menghitung adegan aktif & kemajuan', () => {
    expect(posisiPada(0, d)).toMatchObject({ indeks: 0, lokal: 0, kemajuan: 0 });
    expect(posisiPada(2 + JEDA_ADEGAN + 1, d)).toMatchObject({ indeks: 1, lokal: 1 });
    const akhir = posisiPada(999, d);
    expect(akhir.indeks).toBe(2);
    expect(akhir.kemajuan).toBe(1);
    expect(akhir.total).toBeCloseTo(6 + 3 * JEDA_ADEGAN);
  });

  it('waktu mulai tiap adegan', () => {
    expect(waktuMulai(d)).toEqual([0, 2 + JEDA_ADEGAN, 5 + 2 * JEDA_ADEGAN]);
  });

  it('perkiraan durasi dari jumlah kata (minimal 2,5 detik)', () => {
    expect(perkiraanDurasi('satu dua')).toBe(2.5);
    expect(perkiraanDurasi(Array(24).fill('kata').join(' '))).toBeCloseTo(10);
  });

  it('tahap & lapis bertambah bertahap', () => {
    expect(tahap(0, 0.2, 0.8)).toBe(0);
    expect(tahap(1, 0.2, 0.8)).toBe(1);
    expect(tahap(0.5, 0.2, 0.8)).toBeCloseTo(0.5);
    expect(lapisPada(0, 0, 2)).toBe(0);
    expect(lapisPada(0.3, 0, 2)).toBe(1);
    expect(lapisPada(0.9, 0, 2)).toBe(2);
    expect(lapisPada(0.5, 2, 2)).toBe(2);
  });
});

describe('naskah video', () => {
  const daftar = videoData as { id: string; berkas: string; adegan: { id: string; narasi: string; teks: string; visual: { jenis: string } }[] }[];

  it('4 video dengan id & nama berkas unik', () => {
    expect(daftar).toHaveLength(4);
    expect(new Set(daftar.map((v) => v.berkas)).size).toBe(4);
  });

  it.each(daftar.map((v) => [v.id, v] as const))('%s: narasi tanpa angka/simbol (agar dibaca benar oleh TTS)', (_, v) => {
    for (const a of v.adegan) {
      expect(a.narasi, `${v.id}/${a.id}`).not.toMatch(/[0-9×=³²/]/);
      expect(a.teks.length, `${v.id}/${a.id}`).toBeLessThanOrEqual(110);
    }
  });

  it.each(daftar.map((v) => [v.id, v] as const))('%s: diawali judul & diakhiri penutup', (_, v) => {
    expect(v.adegan[0].visual.jenis).toBe('judul');
    expect(v.adegan[v.adegan.length - 1].visual.jenis).toBe('penutup');
  });
});
