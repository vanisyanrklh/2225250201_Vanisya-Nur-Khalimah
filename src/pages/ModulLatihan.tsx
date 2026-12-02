// Modul 4 (Latihan Berpemandu), 5 (Soal Cerita), 6 (Volume Sebagian), 7 (Latihan Akhir).
import { useState } from 'react';
import { mainkan } from '../audio/suara';
import JelaskanKembali from '../components/JelaskanKembali';
import SesiLatihan from '../components/SesiLatihan';
import Bangun3D from '../components/three/Bangun3D';
import { Halaman } from '../components/ui/Dasar';
import { Ukur } from '../components/ui/TeksSoal';
import { soalModul } from '../content';

export function Modul4Latihan() {
  return (
    <Halaman judul="Modul 4 · Latihan Berpemandu" kembali="/belajar" lebar>
      <SesiLatihan modul={4} daftar={soalModul(4)} />
    </Halaman>
  );
}

export function Modul5Cerita() {
  return (
    <Halaman judul="Modul 5 · Soal Cerita" kembali="/belajar" lebar>
      <SesiLatihan modul={5} daftar={soalModul(5)} cerita />
    </Halaman>
  );
}

const PECAHAN = [
  { a: 1, b: 4 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 1, b: 1 },
];

export function Modul6Sebagian() {
  const [mulaiLatihan, setMulaiLatihan] = useState(false);
  const [pIdx, setPIdx] = useState(2);
  const f = PECAHAN[pIdx];
  const dim = { p: 6, l: 4, t: 6 };
  const V = dim.p * dim.l * dim.t;

  return (
    <Halaman judul="Modul 6 · Volume Sebagian" kembali="/belajar" lebar>
      {mulaiLatihan ? (
        <SesiLatihan modul={6} daftar={soalModul(6)} tampilAir />
      ) : (
        <div className="tata-dua">
          <div className="kolom-gambar">
            <Bangun3D bangun="balok" {...dim} air={f.a / f.b} tinggi={300} />
          </div>
          <div className="kolom-kerja">
            <div className="kartu">
              <h2>Air mengisi sebagian</h2>
              <p className="teks-besar">Pilih seberapa penuh balok diisi air.</p>
              <div className="pilih-satuan" role="radiogroup" aria-label="Bagian terisi">
                {PECAHAN.map((x, i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={pIdx === i}
                    className={`pilihan-item kecil ${pIdx === i ? 'dipilih' : ''}`}
                    onClick={() => { mainkan('buka'); setPIdx(i); }}
                  >
                    {x.a === x.b ? 'Penuh' : `${x.a}/${x.b}`}
                  </button>
                ))}
              </div>
              <p className="teks-besar">
                Volume penuh = <Ukur k="p">{dim.p}</Ukur> × <Ukur k="l">{dim.l}</Ukur> × <Ukur k="t">{dim.t}</Ukur> = <strong>{V} cm³</strong>
              </p>
              {f.a !== f.b && (
                <p className="teks-besar">
                  Air {f.a}/{f.b} bagian = {V} × {f.a} : {f.b} = <strong>{(V * f.a) / f.b} cm³</strong>
                </p>
              )}
              <p className="catatan">Tinggi air = {f.a}/{f.b} dari tinggi balok, panjang dan lebarnya tetap.</p>
            </div>
            <div className="aksi">
              <span />
              <button type="button" className="tombol tombol-utama" onClick={() => setMulaiLatihan(true)}>
                Mulai latihan ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </Halaman>
  );
}

export function Modul7Akhir() {
  return (
    <Halaman judul="Modul 7 · Latihan Akhir" kembali="/belajar" lebar>
      <SesiLatihan modul={7} daftar={soalModul(7)} tampilAir penutup={(selesai) => <JelaskanKembali onSelesai={selesai} />} />
    </Halaman>
  );
}
