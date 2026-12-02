// Setelah salah 2× di satu langkah, siswa BOLEH meminta Kubi (AI) menjelaskan kesalahannya.
// Tidak otomatis — siswa yang memutuskan (kendali di tangan siswa, hemat kuota).
import { useState } from 'react';
import { GalatKubi, tanyaKubi, useAIAktif } from '../ai/klien';
import { mainkan } from '../audio/suara';
import type { KonteksSoal } from '../engine/ai';
import { Umpan } from './ui/Dasar';

interface Props {
  konteks: KonteksSoal;
  sensor: number[];
}

export default function PenjelasanKubi({ konteks, sensor }: Props) {
  const aktif = useAIAktif();
  const [memuat, setMemuat] = useState(false);
  const [jawab, setJawab] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  if (!aktif) return null;

  async function minta() {
    mainkan('buka');
    setMemuat(true);
    setGalat(null);
    try {
      setJawab(await tanyaKubi({ mode: 'kesalahan', konteks, sensor }));
    } catch (e) {
      setGalat(e instanceof GalatKubi ? e.message : 'Kubi sedang tidak bisa dihubungi.');
    } finally {
      setMemuat(false);
    }
  }

  if (jawab) {
    return (
      <Umpan jenis="info">
        <strong>Kubi:</strong> {jawab}
      </Umpan>
    );
  }
  return (
    <div className="penjelasan-kubi">
      <button type="button" className="tombol tombol-sekunder tombol-kecil" onClick={minta} disabled={memuat}>
        {memuat ? 'Kubi sedang berpikir…' : '🤖 Minta Kubi jelaskan kesalahanku'}
      </button>
      {galat && <Umpan jenis="salah">{galat}</Umpan>}
    </div>
  );
}
