import { useState } from 'react';
import { mainkan } from '../audio/suara';
import SelesaiModul from '../components/SelesaiModul';
import TanyaKubi from '../components/TanyaKubi';
import Bangun3D from '../components/three/Bangun3D';
import { Halaman, InputAngka, TitikProgres, Umpan } from '../components/ui/Dasar';
import { Ukur } from '../components/ui/TeksSoal';
import { hitungBintang } from '../engine/gamifikasi';
import type { Bangun } from '../engine/tipe';
import { bacaAngka } from '../engine/volume';

const PUTARAN: { bangun: Bangun; p: number; l: number; t: number }[] = [
  { bangun: 'balok', p: 4, l: 3, t: 2 },
  { bangun: 'balok', p: 5, l: 2, t: 3 },
  { bangun: 'kubus', p: 3, l: 3, t: 3 },
];

export default function Modul2KubusSatuan() {
  const [salahTotal, setSalahTotal] = useState(0);
  const [putaran, setPutaran] = useState(0);
  const [lapis, setLapis] = useState(0);
  const [isi, setIsi] = useState('');
  const [benar, setBenar] = useState(false);
  const [salah, setSalah] = useState(false);

  const selesaiSemua = putaran >= PUTARAN.length;

  if (selesaiSemua) {
    return (
      <Halaman judul="Modul 2 · Kubus Satuan" kembali="/belajar">
        <SelesaiModul
          modul={2}
          bintang={hitungBintang(Math.max(0, PUTARAN.length - salahTotal), PUTARAN.length)}
          onUlangi={() => { setPutaran(0); setLapis(0); setSalahTotal(0); }}
        >
          <p className="teks-besar">Volume adalah banyaknya kubus satuan yang mengisi bangun ruang.</p>
          <p className="rumus-besar rumus-tengah">
            Balok: V = <Ukur k="p">p</Ukur> × <Ukur k="l">l</Ukur> × <Ukur k="t">t</Ukur>
          </p>
          <p className="rumus-besar rumus-tengah">
            Kubus: V = <Ukur k="s">s</Ukur> × <Ukur k="s">s</Ukur> × <Ukur k="s">s</Ukur> = <Ukur k="s">s</Ukur>³
          </p>
        </SelesaiModul>
      </Halaman>
    );
  }

  const b = PUTARAN[putaran];
  const perLapis = b.p * b.l;
  const kubus = b.bangun === 'kubus';
  const penuh = lapis >= b.t;

  function cek() {
    if (bacaAngka(isi) === b.p * b.l * b.t) {
      mainkan('benar');
      setBenar(true);
      setSalah(false);
    } else {
      mainkan('salah');
      setSalah(true);
      setSalahTotal((n) => n + 1);
    }
  }

  function berikut() {
    setPutaran(putaran + 1);
    setLapis(0);
    setIsi('');
    setBenar(false);
    setSalah(false);
  }

  return (
    <Halaman judul="Modul 2 · Kubus Satuan" kembali="/belajar" kanan={<TitikProgres total={PUTARAN.length} posisi={putaran} />}>
      <div className="tata-dua">
        <div className="kolom-gambar">
          <Bangun3D bangun={b.bangun} p={b.p} l={b.l} t={b.t} lapis={lapis} tinggi={300} />
        </div>
        <div className="kolom-kerja">
          <div className="kartu">
            {lapis === 0 && (
              <p className="teks-besar">
                Kita isi {kubus ? 'kubus' : 'balok'} ini dengan kubus kecil berukuran 1 cm × 1 cm × 1 cm (kubus satuan).
              </p>
            )}
            {lapis >= 1 && (
              <p className="teks-besar">
                Satu lapis alas berisi {kubus ? <Ukur k="s">{b.p}</Ukur> : <Ukur k="p">{b.p}</Ukur>} ×{' '}
                {kubus ? <Ukur k="s">{b.l}</Ukur> : <Ukur k="l">{b.l}</Ukur>} = <strong>{perLapis}</strong> kubus.
              </p>
            )}
            {lapis >= 2 && (
              <p className="teks-besar">
                Sudah {lapis} lapis: {lapis} × {perLapis} = <strong>{lapis * perLapis}</strong> kubus.
              </p>
            )}

            {!penuh && (
              <div className="aksi">
                <button type="button" className="tombol tombol-sekunder" disabled={lapis === 0} onClick={() => setLapis(lapis - 1)}>
                  ◀ Kurangi
                </button>
                <button type="button" className="tombol tombol-utama" onClick={() => { mainkan('langkah'); setLapis(lapis + 1); }}>
                  Isi lapis ke-{lapis + 1} ▶
                </button>
              </div>
            )}

            {penuh && !benar && (
              <>
                <p className="tanya-besar">
                  Penuh! Ada {b.t} lapis. Berapa kubus satuan seluruhnya?
                </p>
                <div className="baris-isian">
                  <InputAngka label="Banyak kubus satuan" nilai={isi} onUbah={setIsi} onEnter={cek} autoFocus lebar="sedang" />
                  kubus
                </div>
                {salah && <Umpan jenis="salah">Belum tepat. Kalikan banyak kubus per lapis ({perLapis}) dengan banyak lapis ({b.t}).</Umpan>}
                <div className="aksi">
                  <button type="button" className="tombol tombol-sekunder" onClick={() => setLapis(0)}>Ulangi</button>
                  <button type="button" className="tombol tombol-utama" onClick={cek}>Cek ▶</button>
                </div>
              </>
            )}

            {benar && (
              <>
                <Umpan jenis="benar">Benar! {b.p * b.l * b.t} kubus satuan.</Umpan>
                <p className="rumus-besar">
                  {kubus ? (
                    <>V = <Ukur k="s">{b.p}</Ukur> × <Ukur k="s">{b.l}</Ukur> × <Ukur k="s">{b.t}</Ukur></>
                  ) : (
                    <>V = <Ukur k="p">{b.p}</Ukur> × <Ukur k="l">{b.l}</Ukur> × <Ukur k="t">{b.t}</Ukur></>
                  )}{' '}
                  = {b.p * b.l * b.t} cm³
                </p>
                <div className="aksi">
                  <span />
                  <button type="button" className="tombol tombol-utama" onClick={berikut} autoFocus>Lanjut ▶</button>
                </div>
              </>
            )}
          </div>
          <div className="aksi kiri">
            <TanyaKubi
              key={`tanya-satuan-${putaran}`}
              mode="konsep"
              konteks={{
                soal: `Modul 2 Kubus Satuan: mengisi ${kubus ? 'kubus' : 'balok'} berukuran ${b.p} × ${b.l} × ${b.t} cm dengan kubus satuan 1 cm × 1 cm × 1 cm, lapis demi lapis. Sudah terisi ${lapis} dari ${b.t} lapis.${penuh && !benar ? ' Siswa sekarang harus menjawab sendiri: berapa kubus satuan seluruhnya?' : ''}`,
                langkah: penuh && !benar ? 'Modul 2 – Hitung kubus satuan' : `Modul 2 – Lapis ${lapis}/${b.t}`,
                isianSiswa: penuh && !benar && isi ? isi : undefined,
              }}
              sensor={penuh && !benar ? [b.p * b.l * b.t] : []}
              saran={['Apa itu kubus satuan?', 'Kenapa dihitung per lapis?', 'Apa hubungannya dengan rumus volume?']}
              sapaan="Hai! Mau tanya apa tentang kubus satuan dan volume?"
            />
          </div>
        </div>
      </div>
    </Halaman>
  );
}
