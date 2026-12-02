import type { ReactNode } from 'react';
import { uraiTeks } from '../../engine/teks';
import type { KunciUkuran } from '../../engine/tipe';
import { formatAngka } from '../../engine/volume';

/** Huruf/angka berwarna sesuai ukurannya (p biru, l hijau, t oranye, s ungu). */
export function Ukur({ k, children }: { k: KunciUkuran; children: ReactNode }) {
  return <span className={`uk uk-${k}`}>{children}</span>;
}

interface Props {
  baris: string[];
  /** 'warna' = angka diberi warna; 'polos' = tanpa warna; 'sorot' = angka bisa diketuk */
  mode?: 'warna' | 'polos' | 'sorot';
  /** untuk mode sorot: indeks token yang sudah ditempatkan → kunci */
  terpasang?: Record<string, KunciUkuran>;
  onPilih?: (idToken: string, kunci: KunciUkuran, nilai: number) => void;
  barisDisorot?: number | null;
  className?: string;
}

export default function TeksSoal({ baris, mode = 'warna', terpasang = {}, onPilih, barisDisorot = null, className }: Props) {
  return (
    <div className={`teks-soal ${className ?? ''}`}>
      {baris.map((b, i) => (
        <p key={i} className={barisDisorot === i ? 'baris-disorot' : undefined}>
          {uraiTeks(b).map((pot, j) => {
            const id = `${i}-${j}`;
            if (pot.jenis === 'teks') return <span key={j}>{pot.isi}</span>;
            if (pot.jenis === 'tebal') return <strong key={j}>{pot.isi}</strong>;
            if (pot.jenis === 'huruf') return <Ukur key={j} k={pot.kunci}>{pot.kunci}</Ukur>;
            if (mode === 'sorot') {
              const k = terpasang[id];
              return (
                <button
                  key={j}
                  type="button"
                  className={`chip-angka ${k ? `uk-bg-${k}` : ''}`}
                  disabled={!!k}
                  onClick={() => onPilih?.(id, pot.kunci, pot.nilai)}
                  aria-label={k ? `${pot.nilai}, sudah dipakai sebagai ${k}` : `Pilih angka ${pot.nilai}`}
                >
                  {formatAngka(pot.nilai)}
                </button>
              );
            }
            if (mode === 'polos') return <strong key={j}>{formatAngka(pot.nilai)}</strong>;
            return <Ukur key={j} k={pot.kunci}>{formatAngka(pot.nilai)}</Ukur>;
          })}
        </p>
      ))}
    </div>
  );
}
