import { useState, type ReactNode } from 'react';
import { mainkan } from '../audio/suara';
import SelesaiModul from '../components/SelesaiModul';
import TanyaKubi from '../components/TanyaKubi';
import Bangun3D from '../components/three/Bangun3D';
import type { ModeLabel, Sorot } from '../components/three/KotakBangun';
import { Halaman, InputAngka, TitikProgres, Umpan } from '../components/ui/Dasar';
import { Ukur } from '../components/ui/TeksSoal';
import { hitungBintang } from '../engine/gamifikasi';
import type { Bangun } from '../engine/tipe';
import { bacaAngka } from '../engine/volume';
import { useAnimasiNilai } from '../hooks/useAnimasiNilai';

interface Layar {
  judul: string;
  teks: ReactNode;
  /** teks polos untuk konteks Kubi (AI) */
  polos?: string;
  sorot: Sorot;
  label: ModeLabel;
  bangun?: Bangun;
  pilihBangun?: boolean;
  jaring?: boolean;
}

const LAYAR: Layar[] = [
  { judul: 'Sisi', teks: 'Sisi adalah bidang datar yang membatasi bangun. Kubus dan balok punya 6 sisi.', sorot: 'sisi', label: false, pilihBangun: true },
  { judul: 'Rusuk', teks: 'Rusuk adalah garis pertemuan dua sisi. Kubus dan balok punya 12 rusuk.', sorot: 'rusuk', label: false, pilihBangun: true },
  { judul: 'Titik sudut', teks: 'Titik sudut adalah pertemuan tiga rusuk. Ada 8 titik sudut.', sorot: 'titik', label: false, pilihBangun: true },
  {
    judul: 'Ukuran balok',
    teks: <>Balok punya tiga ukuran: <Ukur k="p">panjang (p)</Ukur>, <Ukur k="l">lebar (l)</Ukur>, dan <Ukur k="t">tinggi (t)</Ukur>.</>,
    polos: 'Balok punya tiga ukuran: panjang (p), lebar (l), dan tinggi (t).',
    sorot: null, label: 'nama', bangun: 'balok',
  },
  {
    judul: 'Ukuran kubus',
    teks: <>Semua rusuk kubus sama panjang. Ukurannya disebut <Ukur k="s">sisi (s)</Ukur>.</>,
    polos: 'Semua rusuk kubus sama panjang. Ukurannya disebut sisi (s).',
    sorot: null, label: 'nama', bangun: 'kubus',
  },
  { judul: 'Jaring-jaring', teks: 'Jika dibuka, bangun ruang menjadi jaring-jaring: 6 bidang datar yang saling terhubung.', sorot: null, label: false, pilihBangun: true, jaring: true },
];

const SARAN_UNSUR = ['Apa bedanya sisi dan rusuk?', 'Kenapa titik sudutnya ada 8?', 'Contoh benda berbentuk balok?'];

const KUIS = [
  { tanya: 'Berapa banyak sisi pada kubus?', jawaban: 6 },
  { tanya: 'Berapa banyak rusuk pada balok?', jawaban: 12 },
  { tanya: 'Berapa banyak titik sudut pada balok?', jawaban: 8 },
];

export default function Modul1Unsur() {
  const [idx, setIdx] = useState(0);
  const [salahKuis, setSalahKuis] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [bangunPilih, setBangunPilih] = useState<Bangun>('balok');
  const [targetBuka, setTargetBuka] = useState(0);
  const [buka, setBuka] = useAnimasiNilai(targetBuka);
  const [kuisIdx, setKuisIdx] = useState(0);
  const [isi, setIsi] = useState('');
  const [umpan, setUmpan] = useState<{ jenis: 'benar' | 'salah'; teks: string } | null>(null);

  const total = LAYAR.length + 1;
  const diKuis = idx >= LAYAR.length;
  const layar = LAYAR[Math.min(idx, LAYAR.length - 1)];
  const bangun = layar.bangun ?? bangunPilih;
  const ukuran = bangun === 'kubus' ? { p: 4, l: 4, t: 4 } : { p: 6, l: 3, t: 4 };
  const teksLayar = layar.polos ?? (typeof layar.teks === 'string' ? layar.teks : layar.judul);

  function cekKuis() {
    if (bacaAngka(isi) === KUIS[kuisIdx].jawaban) {
      mainkan('benar');
      setUmpan({ jenis: 'benar', teks: 'Benar!' });
      setTimeout(() => {
        setUmpan(null);
        setIsi('');
        if (kuisIdx + 1 < KUIS.length) setKuisIdx(kuisIdx + 1);
        else setSelesai(true);
      }, 700);
    } else {
      mainkan('salah');
      setSalahKuis((n) => n + 1);
      setUmpan({ jenis: 'salah', teks: 'Belum tepat. Kamu bisa kembali ke layar sebelumnya untuk melihat lagi.' });
    }
  }

  if (selesai) {
    return (
      <Halaman judul="Modul 1 · Unsur" kembali="/belajar">
        <SelesaiModul modul={1} bintang={hitungBintang(Math.max(0, KUIS.length - salahKuis), KUIS.length)}>
          <p>Kamu sudah kenal sisi, rusuk, titik sudut, dan jaring-jaring kubus &amp; balok.</p>
        </SelesaiModul>
      </Halaman>
    );
  }

  return (
    <Halaman judul="Modul 1 · Unsur" kembali="/belajar" kanan={<TitikProgres total={total} posisi={idx} />}>
      {!diKuis ? (
        <div className="tata-dua">
          <div className="kolom-gambar">
            <Bangun3D
              bangun={bangun}
              {...ukuran}
              sorot={layar.sorot}
              label={layar.label}
              jaring={layar.jaring ? buka : 0}
              tinggi={300}
            />
          </div>
          <div className="kolom-kerja">
            <div className="kartu">
              <h2>{layar.judul}</h2>
              <p className="teks-besar">{layar.teks}</p>
              {layar.pilihBangun && (
                <div className="pilih-satuan" role="radiogroup" aria-label="Pilih bangun">
                  {(['kubus', 'balok'] as Bangun[]).map((b) => (
                    <button
                      key={b}
                      type="button"
                      role="radio"
                      aria-checked={bangunPilih === b}
                      className={`pilihan-item kecil ${bangunPilih === b ? 'dipilih' : ''}`}
                      onClick={() => setBangunPilih(b)}
                    >
                      {b === 'kubus' ? 'Kubus' : 'Balok'}
                    </button>
                  ))}
                </div>
              )}
              {layar.jaring && (
                <>
                  <label className="slider-ukur">
                    <span className="slider-label">Buka jaring-jaring</span>
                    <input
                      type="range" min={0} max={1} step={0.01} value={buka}
                      onChange={(e) => { const v = Number(e.target.value); setTargetBuka(v); setBuka(v); }}
                      className="slider"
                    />
                  </label>
                  <div className="aksi kiri">
                    <button type="button" className="tombol tombol-sekunder" onClick={() => { mainkan('buka'); setTargetBuka(1); }}>Buka</button>
                    <button type="button" className="tombol tombol-sekunder" onClick={() => setTargetBuka(0)}>Tutup</button>
                  </div>
                </>
              )}
              <p className="catatan">Geser gambar untuk memutar bangun.</p>
            </div>
            <div className="aksi">
              <button type="button" className="tombol tombol-sekunder" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
                ◀ Kembali
              </button>
              <TanyaKubi
                key="tanya-unsur"
                mode="konsep"
                konteks={{ soal: `Modul 1 Unsur Kubus & Balok (gambar ${bangun}). ${layar.judul}: ${teksLayar}`, langkah: `Modul 1 – ${layar.judul}` }}
                sensor={[]}
                saran={SARAN_UNSUR}
                sapaan="Hai! Mau tanya apa tentang sisi, rusuk, titik sudut, atau jaring-jaring?"
              />
              <button type="button" className="tombol tombol-utama" onClick={() => { mainkan('langkah'); setIdx(idx + 1); }}>
                Lanjut ▶
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="kartu">
          <h2>Cek pemahaman ({kuisIdx + 1}/{KUIS.length})</h2>
          <p className="tanya-besar">{KUIS[kuisIdx].tanya}</p>
          <div className="baris-isian">
            <InputAngka key={kuisIdx} label="Jawaban" nilai={isi} onUbah={setIsi} onEnter={cekKuis} autoFocus />
          </div>
          {umpan && <Umpan jenis={umpan.jenis}>{umpan.teks}</Umpan>}
          <div className="aksi">
            <button type="button" className="tombol tombol-sekunder" onClick={() => { setIdx(idx - 1); setUmpan(null); }}>
              ◀ Lihat lagi
            </button>
            <TanyaKubi
              key={`tanya-kuis-${kuisIdx}`}
              mode="konsep"
              konteks={{
                soal: `Kuis Modul 1 (siswa harus menjawab sendiri): ${KUIS[kuisIdx].tanya}`,
                langkah: `Kuis unsur ${kuisIdx + 1}/${KUIS.length}`,
                isianSiswa: isi || undefined,
              }}
              sensor={[KUIS[kuisIdx].jawaban]}
              saran={['Bagaimana cara menghitungnya?', 'Apa maksud pertanyaan ini?']}
            />
            <button type="button" className="tombol tombol-utama" onClick={cekKuis}>Cek ▶</button>
          </div>
        </div>
      )}
    </Halaman>
  );
}
