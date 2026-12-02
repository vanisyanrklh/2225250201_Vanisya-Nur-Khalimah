import { useMemo } from 'react';
import { DAFTAR_MODUL, SEMUA_SOAL } from '../content';
import { infoLevel, misiHarian } from '../engine/gamifikasi';
import { daftarLencana, hitungAkurasi, hitungStreak } from '../engine/statistik';
import { useProgres } from '../store/progres';

const SOAL = new Map(SEMUA_SOAL.map((s) => [s.id, s]));

/** Menggabungkan progres tersimpan dengan bank soal menjadi angka untuk Progres & Profil. */
export function useStatistik() {
  const modulSelesai = useProgres((s) => s.modulSelesai);
  const riwayat = useProgres((s) => s.riwayat);
  const skorTantanganTerbaik = useProgres((s) => s.skorTantanganTerbaik);
  const xp = useProgres((s) => s.xp);

  return useMemo(() => {
    const streak = hitungStreak(riwayat.map((r) => r.tanggal), new Date());
    const jumlahModul = DAFTAR_MODUL.length;
    const lencana = daftarLencana({ modulSelesai, riwayat, streak, skorTantanganTerbaik, jumlahModul });
    const konsep = [1, 2, 3].filter((m) => modulSelesai.includes(m)).length;

    const bagian = [
      { nama: 'Unsur & konsep', warna: 'ungu', persen: Math.round((konsep / 3) * 100), ket: `${konsep}/3 modul` },
      ...(
        [
          ['Volume kubus', 'biru', (id: string) => SOAL.get(id)?.bangun === 'kubus' && !SOAL.get(id)?.pecahan],
          ['Volume balok', 'mint', (id: string) => SOAL.get(id)?.bangun === 'balok' && !SOAL.get(id)?.pecahan],
          ['Soal cerita', 'kuning', (id: string) => SOAL.get(id)?.modul === 5],
          ['Volume sebagian', 'pink', (id: string) => !!SOAL.get(id)?.pecahan],
        ] as const
      ).map(([nama, warna, saring]) => {
        const a = hitungAkurasi(riwayat, saring);
        return { nama, warna, persen: a.persen, ket: a.dikerjakan ? `${a.benar}/${a.dikerjakan} tepat` : 'belum dicoba' };
      }),
    ];

    return {
      xp,
      level: infoLevel(xp),
      misi: misiHarian(riwayat.map((r) => r.tanggal), new Date()),
      streak,
      lencana,
      bagian,
      jumlahModul,
      persenModul: Math.round((modulSelesai.length / jumlahModul) * 100),
      soalDikerjakan: riwayat.length,
      soalTepat: riwayat.filter((r) => r.benar).length,
    };
  }, [modulSelesai, riwayat, skorTantanganTerbaik, xp]);
}
