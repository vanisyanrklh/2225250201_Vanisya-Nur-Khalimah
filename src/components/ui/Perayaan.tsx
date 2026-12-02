// Layar perayaan di AKHIR modul/tantangan (bukan selama mengerjakan soal), agar motivasi naik
// tanpa menambah beban saat belajar. Konfeti sekali jalan & mati bila "kurangi gerakan".
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { mainkan } from '../../audio/suara';
import { useProgres } from '../../store/progres';
import Maskot from './Maskot';

interface Props {
  judul: string;
  /** 1–3, atau null bila tanpa bintang */
  bintang?: number | null;
  xp?: number;
  children?: ReactNode;
  aksi: ReactNode;
}

const WARNA_KONFETI = ['var(--ubin-ungu)', 'var(--ubin-mint)', 'var(--ubin-biru)', 'var(--ubin-pink)', 'var(--ubin-kuning)', 'var(--coral)'];

export default function Perayaan({ judul, bintang = null, xp, children, aksi }: Props) {
  const kurangiGerakSetel = useProgres((s) => s.pengaturan.kurangiGerak);
  const kurangiGerak =
    kurangiGerakSetel || (typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [tampil, setTampil] = useState(kurangiGerak ? (bintang ?? 0) : 0);

  useEffect(() => {
    mainkan('selesai');
    if (!bintang || kurangiGerak) return;
    const t = Array.from({ length: bintang }, (_, i) =>
      window.setTimeout(() => {
        setTampil(i + 1);
        mainkan('bintang', { ke: i });
      }, 600 + i * 380),
    );
    return () => t.forEach(clearTimeout);
  }, [bintang, kurangiGerak]);

  const konfeti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        kiri: (i * 37) % 100,
        tunda: (i % 7) * 0.08,
        durasi: 1.4 + ((i * 13) % 9) / 10,
        putar: (i * 47) % 360,
        warna: WARNA_KONFETI[i % WARNA_KONFETI.length],
        bulat: i % 3 === 0,
      })),
    [],
  );

  return (
    <div className="perayaan kartu" role="status">
      {!kurangiGerak && (
        <div className="konfeti" aria-hidden>
          {konfeti.map((k, i) => (
            <span
              key={i}
              className={k.bulat ? 'bulat' : ''}
              style={{
                left: `${k.kiri}%`,
                background: k.warna,
                animationDelay: `${k.tunda}s`,
                animationDuration: `${k.durasi}s`,
                transform: `rotate(${k.putar}deg)`,
              }}
            />
          ))}
        </div>
      )}
      <Maskot ukuran={120} ekspresi="bangga" judul="Kubi senang" />
      <h2>{judul}</h2>
      {bintang !== null && bintang !== undefined && (
        <div className="bintang-baris" aria-label={`${bintang} dari 3 bintang`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`bintang ${i < tampil ? 'nyala' : ''}`} aria-hidden>
              ★
            </span>
          ))}
        </div>
      )}
      {xp !== undefined && xp > 0 && <p className="xp-dapat">+{xp} XP</p>}
      {children}
      <div className="aksi">{aksi}</div>
    </div>
  );
}
