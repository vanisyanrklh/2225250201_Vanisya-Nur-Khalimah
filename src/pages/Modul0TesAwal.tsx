import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mainkan } from '../audio/suara';
import { Halaman, InputAngka, TitikProgres, Umpan } from '../components/ui/Dasar';
import Perayaan from '../components/ui/Perayaan';
import { DAFTAR_MODUL, TES_AWAL } from '../content';
import { tentukanModulAwal } from '../engine/penilaian';
import { bacaAngka } from '../engine/volume';
import { useProgres } from '../store/progres';

export default function Modul0TesAwal() {
  const navigate = useNavigate();
  const simpanTesAwal = useProgres((s) => s.simpanTesAwal);
  const [idx, setIdx] = useState(0);
  const [isi, setIsi] = useState('');
  const [benar, setBenar] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [peringatan, setPeringatan] = useState(false);

  function jawab(lewati = false) {
    const n = bacaAngka(isi);
    if (!lewati && n === null) return setPeringatan(true);
    const b = benar + (n === TES_AWAL[idx].jawaban ? 1 : 0);
    setBenar(b);
    setIsi('');
    setPeringatan(false);
    mainkan('langkah');
    if (idx + 1 < TES_AWAL.length) setIdx(idx + 1);
    else {
      simpanTesAwal(b);
      setSelesai(true);
    }
  }

  if (selesai) {
    const awal = tentukanModulAwal(benar);
    const m = DAFTAR_MODUL[awal];
    return (
      <Halaman judul="Tes Awal" kembali="/belajar">
        <Perayaan
          judul="Tes awal selesai!"
          aksi={
            <>
              <button type="button" className="tombol tombol-sekunder" onClick={() => navigate('/belajar')}>
                Semua modul
              </button>
              <button type="button" className="tombol tombol-utama" onClick={() => navigate(m.path)} autoFocus>
                Mulai Modul {m.no} ▶
              </button>
            </>
          }
        >
          <p>
            Kamu menjawab benar <strong>{benar}</strong> dari {TES_AWAL.length} soal.
          </p>
          <p>
            Saran: mulai dari <strong>Modul {m.no} — {m.judul}</strong>. Kamu tetap boleh membuka modul lain.
          </p>
        </Perayaan>
      </Halaman>
    );
  }

  const soal = TES_AWAL[idx];
  return (
    <Halaman judul="Tes Awal" kembali="/belajar" kanan={<TitikProgres total={TES_AWAL.length} posisi={idx} />}>
      <div className="kartu">
        <p className="catatan">Jawab sebisamu. Tidak ada nilai, ini hanya untuk menentukan titik mulai.</p>
        <p className="tanya-besar">{soal.tanya}</p>
        <div className="baris-isian">
          <InputAngka key={idx} label="Jawaban" lebar="sedang" nilai={isi} onUbah={setIsi} onEnter={() => jawab()} autoFocus />
          {soal.satuan}
        </div>
        {peringatan && <Umpan jenis="salah">Isi jawabanmu dulu, atau pilih "Belum tahu".</Umpan>}
        <div className="aksi">
          <button type="button" className="tombol tombol-sekunder" onClick={() => jawab(true)}>
            Belum tahu
          </button>
          <button type="button" className="tombol tombol-utama" onClick={() => jawab()}>
            Lanjut ▶
          </button>
        </div>
      </div>
    </Halaman>
  );
}
