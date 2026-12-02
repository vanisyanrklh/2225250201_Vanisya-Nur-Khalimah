// Statistik untuk halaman Progres & Profil: streak harian, akurasi, lencana. Fungsi murni.

export interface CatatanSoal {
  soalId: string;
  benar: boolean;
  tanggal: string; // ISO
}

/** Tanggal lokal "YYYY-MM-DD". */
export function keTanggal(d: Date): string {
  const b = String(d.getMonth() + 1).padStart(2, '0');
  const h = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${b}-${h}`;
}

/**
 * Banyak hari berturut-turut siswa berlatih, dihitung mundur dari hari ini.
 * Bila hari ini belum berlatih tapi kemarin sudah, streak masih dihitung (belum putus).
 */
export function hitungStreak(tanggalISO: string[], hariIni: Date): number {
  const hari = new Set(tanggalISO.map((t) => keTanggal(new Date(t))));
  const d = new Date(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate());
  if (!hari.has(keTanggal(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (hari.has(keTanggal(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export interface Akurasi {
  dikerjakan: number;
  benar: number;
  /** 0..100, dibulatkan */
  persen: number;
}

/** Akurasi (soal tanpa kesalahan) untuk soal yang lolos saringan. */
export function hitungAkurasi(riwayat: CatatanSoal[], saring: (soalId: string) => boolean): Akurasi {
  const r = riwayat.filter((x) => saring(x.soalId));
  const benar = r.filter((x) => x.benar).length;
  return { dikerjakan: r.length, benar, persen: r.length ? Math.round((benar / r.length) * 100) : 0 };
}

export interface Lencana {
  id: string;
  nama: string;
  syarat: string;
  ikon: string;
  dapat: boolean;
}

export interface DataLencana {
  modulSelesai: number[];
  riwayat: CatatanSoal[];
  streak: number;
  skorTantanganTerbaik: number;
  jumlahModul: number;
}

export function daftarLencana(d: DataLencana): Lencana[] {
  const benar = d.riwayat.filter((x) => x.benar).length;
  const ada = (m: number) => d.modulSelesai.includes(m);
  return [
    { id: 'pertama', nama: 'Langkah Pertama', syarat: 'Selesaikan 1 modul', ikon: '🌱', dapat: d.modulSelesai.length >= 1 },
    { id: 'unsur', nama: 'Kenal Bangun', syarat: 'Selesaikan Modul 1', ikon: '🧊', dapat: ada(1) },
    { id: 'teliti', nama: 'Teliti', syarat: '10 soal tanpa kesalahan', ikon: '🎯', dapat: benar >= 10 },
    { id: 'cerita', nama: 'Detektif Soal', syarat: 'Selesaikan Modul 5', ikon: '🔍', dapat: ada(5) },
    { id: 'air', nama: 'Ahli Air', syarat: 'Selesaikan Modul 6', ikon: '💧', dapat: ada(6) },
    { id: 'rajin', nama: 'Rajin', syarat: 'Belajar 3 hari berturut-turut', ikon: '🔥', dapat: d.streak >= 3 },
    { id: 'jawara', nama: 'Jawara', syarat: 'Skor 5/5 di Tantangan', ikon: '🏆', dapat: d.skorTantanganTerbaik >= 5 },
    { id: 'tamat', nama: 'Tamat!', syarat: 'Selesaikan semua modul', ikon: '⭐', dapat: d.modulSelesai.length >= d.jumlahModul },
  ];
}
