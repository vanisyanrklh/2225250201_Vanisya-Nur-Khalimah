import { useState, type ReactNode } from 'react';
import { hitungBintang, xpUntukSoal } from '../engine/gamifikasi';
import type { HasilSoal, Soal } from '../engine/tipe';
import { ukuranPLT } from '../engine/volume';
import { useProgres } from '../store/progres';
import AlatSorot from './AlatSorot';
import LangkahSolver from './LangkahSolver';
import SelesaiModul from './SelesaiModul';
import Bangun3D from './three/Bangun3D';
import { TitikProgres, Umpan } from './ui/Dasar';
import TeksSoal from './ui/TeksSoal';

interface Props {
  modul: number;
  daftar: Soal[];
  /** soal cerita: ukuran dicari dengan Alat Sorot lebih dulu */
  cerita?: boolean;
  /** tampilkan air (volume sebagian) pada gambar */
  tampilAir?: boolean;
  /** konten tambahan setelah semua soal (mis. Jelaskan Kembali). Panggil selesai() di dalamnya. */
  penutup?: (selesai: () => void) => ReactNode;
}

const NAMA_LEVEL = { 1: 'Bantuan penuh', 2: 'Bantuan sedang', 3: 'Bantuan sedikit', 4: 'Mandiri' } as const;

export default function SesiLatihan({ modul, daftar, cerita = false, tampilAir = false, penutup }: Props) {
  const bantuan = useProgres((s) => s.bantuan);
  const catatHasil = useProgres((s) => s.catatHasil);

  const [idx, setIdx] = useState(0);
  const [fase, setFase] = useState<'sorot' | 'langkah'>(cerita ? 'sorot' : 'langkah');
  const [kesalahanSorot, setKesalahanSorot] = useState(0);
  const [hasil, setHasil] = useState<HasilSoal[]>([]);
  const [tahapAkhir, setTahapAkhir] = useState<'ringkasan' | 'penutup' | null>(null);

  const soal = daftar[idx];

  function soalSelesai(h: HasilSoal) {
    catatHasil(soal, h);
    setHasil((x) => [...x, h]);
    if (idx + 1 < daftar.length) {
      setIdx(idx + 1);
      setFase(cerita ? 'sorot' : 'langkah');
      setKesalahanSorot(0);
      window.scrollTo({ top: 0 });
    } else {
      setTahapAkhir(penutup ? 'penutup' : 'ringkasan');
    }
  }

  if (tahapAkhir === 'penutup' && penutup) {
    return <>{penutup(() => setTahapAkhir('ringkasan'))}</>;
  }

  if (tahapAkhir === 'ringkasan') {
    const tanpaSalah = hasil.filter((h) => h.benar).length;
    return (
      <SelesaiModul
        modul={modul}
        bintang={hitungBintang(tanpaSalah, hasil.length)}
        xpSoal={hasil.reduce((n, h) => n + xpUntukSoal(h), 0)}
        onUlangi={() => window.location.reload()}
      >
        <p>
          <strong>{tanpaSalah}</strong> dari <strong>{hasil.length}</strong> soal selesai tanpa kesalahan.
        </p>
        {tanpaSalah < hasil.length && (
          <Umpan jenis="info">Tidak apa-apa salah. Kesalahan membantu kita tahu bagian mana yang perlu dilatih.</Umpan>
        )}
      </SelesaiModul>
    );
  }

  const { p, l, t } = ukuranPLT(soal.bangun, soal.ukuran);
  const level = bantuan[soal.bangun].level;
  const air = tampilAir && soal.pecahan ? soal.pecahan.pembilang / soal.pecahan.penyebut : null;

  return (
    <div className="sesi">
      <div className="sesi-atas">
        <TitikProgres total={daftar.length} posisi={idx} />
        {fase === 'langkah' && <span className="lencana-level">{NAMA_LEVEL[level]}</span>}
      </div>

      <div className="tata-dua">
        <div className="kolom-gambar">
          <Bangun3D
            bangun={soal.bangun}
            p={p}
            l={l}
            t={t}
            satuan={soal.satuan}
            label={fase === 'sorot' ? false : 'nilai'}
            air={air}
            tinggi={240}
          />
          {fase === 'langkah' && <TeksSoal baris={soal.teks} className="kartu" />}
        </div>
        <div className="kolom-kerja">
          {fase === 'sorot' ? (
            <AlatSorot
              key={soal.id}
              soal={soal}
              onSelesai={(k) => {
                setKesalahanSorot(k);
                setFase('langkah');
              }}
            />
          ) : (
            <LangkahSolver
              key={soal.id}
              soal={soal}
              level={level}
              diketahuiSudah={cerita}
              kesalahanAwal={kesalahanSorot}
              onSelesai={soalSelesai}
            />
          )}
        </div>
      </div>
    </div>
  );
}
