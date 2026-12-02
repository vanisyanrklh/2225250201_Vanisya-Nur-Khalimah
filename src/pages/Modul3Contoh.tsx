import { useState } from 'react';
import { mainkan } from '../audio/suara';
import SelesaiModul from '../components/SelesaiModul';
import TanyaKubi from '../components/TanyaKubi';
import Bangun3D from '../components/three/Bangun3D';
import { Halaman, TitikProgres } from '../components/ui/Dasar';
import TeksSoal from '../components/ui/TeksSoal';
import { CONTOH } from '../content';
import { teksSoalPolos } from '../engine/ai';

/** Worked example: satu langkah per tekan, siswa mengatur kecepatannya sendiri (F-06). */
export default function Modul3Contoh() {
  const [cIdx, setCIdx] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [langkah, setLangkah] = useState(0);

  const c = CONTOH[cIdx];
  const terakhir = langkah === c.langkah.length - 1;

  function lanjut() {
    mainkan('langkah');
    if (!terakhir) return setLangkah(langkah + 1);
    if (cIdx + 1 < CONTOH.length) {
      setCIdx(cIdx + 1);
      setLangkah(0);
      window.scrollTo({ top: 0 });
    } else {
      setSelesai(true);
    }
  }

  if (selesai) {
    return (
      <Halaman judul="Modul 3 · Contoh" kembali="/belajar">
        <SelesaiModul modul={3} bintang={3} onUlangi={() => { setSelesai(false); setCIdx(0); setLangkah(0); }}>
          <p>Ingat polanya: Diketahui → Ditanya → Rumus → Substitusi → Hitung → Simpulkan → Cek ulang.</p>
        </SelesaiModul>
      </Halaman>
    );
  }

  return (
    <Halaman
      judul={`Modul 3 · Contoh ${cIdx + 1}`}
      kembali="/belajar"
      kanan={<TitikProgres total={c.langkah.length} posisi={langkah} />}
    >
      <div className="tata-dua">
        <div className="kolom-gambar">
          <Bangun3D bangun={c.bangun} {...c.ukuran} tinggi={240} />
          <TeksSoal baris={c.soal} className="kartu" />
        </div>
        <div className="kolom-kerja">
          <ol className="langkah-ringkas contoh">
            {c.langkah.slice(0, langkah + 1).map((l, i) => (
              <li key={i} className={i === langkah ? 'aktif' : ''}>
                <span className="langkah-judul">{l.judul}</span>
                <TeksSoal baris={l.isi} />
                {i === langkah && <p className="catatan">💬 {l.penjelasan}</p>}
              </li>
            ))}
          </ol>
          <div className="aksi">
            <button type="button" className="tombol tombol-sekunder" disabled={langkah === 0} onClick={() => setLangkah(langkah - 1)}>
              ◀ Ulangi langkah
            </button>
            <TanyaKubi
              key={`tanya-contoh-${cIdx}`}
              mode="konsep"
              konteks={{
                soal: `Contoh soal yang sudah diselesaikan (siswa sedang mempelajarinya): ${teksSoalPolos(c.soal)} Langkah yang sudah tampil: ${c.langkah
                  .slice(0, langkah + 1)
                  .map((l) => `${l.judul} ${teksSoalPolos(l.isi)}`)
                  .join(' | ')}`,
                langkah: `Contoh ${cIdx + 1} – ${c.langkah[langkah].judul}`,
              }}
              sensor={[]}
              saran={['Kenapa langkah ini perlu?', 'Bisa dijelaskan dengan cara lain?', 'Bagaimana kalau angkanya berbeda?']}
              sapaan="Hai! Bagian mana dari contoh ini yang ingin kamu tanyakan?"
            />
            <button type="button" className="tombol tombol-utama" onClick={lanjut} autoFocus>
              {terakhir ? (cIdx + 1 < CONTOH.length ? 'Contoh berikutnya ▶' : 'Mulai latihan ▶') : 'Lanjut ▶'}
            </button>
          </div>
        </div>
      </div>
    </Halaman>
  );
}
