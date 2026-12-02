// Progres & pengaturan, disimpan di perangkat (localStorage). Tanpa server.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { BANTUAN_AWAL, perbaruiBantuan } from '../engine/fading';
import { XP_MODUL_SELESAI, xpUntukSoal } from '../engine/gamifikasi';
import { tentukanModulAwal } from '../engine/penilaian';
import type { Bangun, HasilSoal, Soal, StatusBantuan } from '../engine/tipe';

export interface Riwayat extends HasilSoal {
  soalId: string;
  tanggal: string;
}

export interface Pengaturan {
  hurufBesar: boolean;
  kurangiGerak: boolean;
  modeRingan: boolean;
  /** efek suara & getar; undefined (data lama) dianggap aktif */
  suara?: boolean;
  /** musik latar di zona main; undefined dianggap aktif */
  musik?: boolean;
  /** fitur AI "Tanya Kubi" — default MATI, aktif hanya setelah siswa menyetujui */
  ai?: boolean;
}

interface State {
  /** nama panggilan siswa (diisi saat perkenalan), hanya disimpan di perangkat */
  nama: string | null;
  modulSelesai: number[];
  modulAwal: number | null;
  skorTesAwal: number | null;
  bantuan: Record<Bangun, StatusBantuan>;
  riwayat: Riwayat[];
  penjelasan: string[];
  skorTantanganTerbaik: number;
  xp: number;
  /** bintang terbaik (1–3) per modul latihan */
  bintangModul: Record<number, number>;
  /** id lencana yang sudah diumumkan lewat toast */
  lencanaDiumumkan: string[];
  /** kartu "Pasang aplikasi" di Beranda sudah ditutup siswa */
  kartuPasangDitutup?: boolean;
  pengaturan: Pengaturan;

  setNama: (nama: string) => void;
  tandaiSelesai: (modul: number) => void;
  simpanTesAwal: (benar: number) => void;
  catatHasil: (soal: Soal, hasil: HasilSoal) => void;
  simpanPenjelasan: (teks: string) => void;
  simpanSkorTantangan: (skor: number) => void;
  tambahXP: (n: number) => void;
  simpanBintang: (modul: number, bintang: number) => void;
  umumkanLencana: (id: string[]) => void;
  tutupKartuPasang: () => void;
  aturPengaturan: (p: Partial<Pengaturan>) => void;
  hapusProgres: () => void;
}

const AWAL = {
  modulSelesai: [] as number[],
  modulAwal: null,
  skorTesAwal: null,
  bantuan: { kubus: BANTUAN_AWAL, balok: BANTUAN_AWAL },
  riwayat: [] as Riwayat[],
  penjelasan: [] as string[],
  skorTantanganTerbaik: 0,
  xp: 0,
  bintangModul: {} as Record<number, number>,
  lencanaDiumumkan: [] as string[],
};

export const useProgres = create<State>()(
  persist(
    (set) => ({
      ...AWAL,
      nama: null,
      pengaturan: { hurufBesar: false, kurangiGerak: false, modeRingan: false, suara: true, musik: true },

      setNama: (nama) => set({ nama: nama.trim().slice(0, 20) || null }),

      tandaiSelesai: (modul) =>
        set((s) =>
          s.modulSelesai.includes(modul)
            ? s
            : { modulSelesai: [...s.modulSelesai, modul].sort((a, b) => a - b), xp: s.xp + XP_MODUL_SELESAI },
        ),

      simpanTesAwal: (benar) =>
        set((s) => {
          const modulAwal = tentukanModulAwal(benar);
          // Siswa mahir mulai dengan bantuan lebih sedikit (expertise reversal).
          const level = modulAwal >= 5 ? 3 : 1;
          return {
            skorTesAwal: benar,
            modulAwal,
            bantuan: {
              kubus: { ...BANTUAN_AWAL, level },
              balok: { ...BANTUAN_AWAL, level },
            },
            modulSelesai: s.modulSelesai.includes(0) ? s.modulSelesai : [0, ...s.modulSelesai],
          };
        }),

      catatHasil: (soal, hasil) =>
        set((s) => ({
          bantuan: { ...s.bantuan, [soal.bangun]: perbaruiBantuan(s.bantuan[soal.bangun], hasil.benar) },
          riwayat: [...s.riwayat, { ...hasil, soalId: soal.id, tanggal: new Date().toISOString() }].slice(-300),
          xp: s.xp + xpUntukSoal(hasil),
        })),

      simpanPenjelasan: (teks) => set((s) => ({ penjelasan: [...s.penjelasan, teks].slice(-20) })),

      simpanSkorTantangan: (skor) =>
        set((s) => ({ skorTantanganTerbaik: Math.max(s.skorTantanganTerbaik, skor) })),

      tambahXP: (n) => set((s) => ({ xp: s.xp + n })),

      simpanBintang: (modul, bintang) =>
        set((s) => ({ bintangModul: { ...s.bintangModul, [modul]: Math.max(s.bintangModul[modul] ?? 0, bintang) } })),

      tutupKartuPasang: () => set({ kartuPasangDitutup: true }),

      umumkanLencana: (id) => set((s) => ({ lencanaDiumumkan: [...new Set([...s.lencanaDiumumkan, ...id])] })),

      aturPengaturan: (p) => set((s) => ({ pengaturan: { ...s.pengaturan, ...p } })),

      hapusProgres: () => set({ ...AWAL }),
    }),
    {
      // kunci lama dipertahankan agar progres siswa tidak hilang setelah ganti nama ke Geokubal
      name: 'ruangku:progres:v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
