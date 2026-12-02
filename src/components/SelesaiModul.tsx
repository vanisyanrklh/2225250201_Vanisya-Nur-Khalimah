// Penutup setiap modul: mencatat selesai + bintang, lalu menampilkan perayaan dan tombol modul berikut.
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { DAFTAR_MODUL } from '../content';
import { XP_MODUL_SELESAI } from '../engine/gamifikasi';
import { useProgres } from '../store/progres';
import Perayaan from './ui/Perayaan';

interface Props {
  modul: number;
  bintang: 1 | 2 | 3;
  /** XP yang sudah didapat dari soal di sesi ini (untuk ditampilkan) */
  xpSoal?: number;
  children?: ReactNode;
  onUlangi?: () => void;
}

export default function SelesaiModul({ modul, bintang, xpSoal = 0, children, onUlangi }: Props) {
  const navigate = useNavigate();
  const tandaiSelesai = useProgres((s) => s.tandaiSelesai);
  const simpanBintang = useProgres((s) => s.simpanBintang);
  const [baru] = useState(() => !useProgres.getState().modulSelesai.includes(modul));

  useEffect(() => {
    tandaiSelesai(modul);
    simpanBintang(modul, bintang);
  }, [modul, bintang, tandaiSelesai, simpanBintang]);

  const berikut = DAFTAR_MODUL.find((m) => m.no === modul + 1);
  const pujian = bintang === 3 ? 'Luar biasa!' : bintang === 2 ? 'Kerja bagus!' : 'Kamu berhasil!';

  return (
    <Perayaan
      judul={`${pujian} Modul ${modul} selesai`}
      bintang={bintang}
      xp={xpSoal + (baru ? XP_MODUL_SELESAI : 0)}
      aksi={
        <>
          {onUlangi ? (
            <button type="button" className="tombol tombol-sekunder" onClick={onUlangi}>Ulangi</button>
          ) : (
            <button type="button" className="tombol tombol-sekunder" onClick={() => navigate('/belajar')}>Daftar modul</button>
          )}
          <button
            type="button"
            className="tombol tombol-utama"
            onClick={() => navigate(berikut ? berikut.path : '/progres')}
            autoFocus
          >
            {berikut ? `Modul ${berikut.no} ▶` : 'Lihat progres ▶'}
          </button>
        </>
      }
    >
      {children}
    </Perayaan>
  );
}
