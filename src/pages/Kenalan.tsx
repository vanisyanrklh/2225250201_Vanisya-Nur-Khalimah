// Layar pembuka & perkenalan: Kubi si penyihir kubus menanyakan nama siswa.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mainkan } from '../audio/suara';
import Maskot from '../components/ui/Maskot';
import TombolPasang from '../components/ui/TombolPasang';
import { useProgres } from '../store/progres';

export default function Kenalan() {
  const navigate = useNavigate();
  const namaLama = useProgres((s) => s.nama);
  const setNama = useProgres((s) => s.setNama);
  const [tahap, setTahap] = useState<'sambut' | 'nama'>(namaLama ? 'nama' : 'sambut');
  const [isi, setIsi] = useState(namaLama ?? '');

  if (tahap === 'sambut') {
    return (
      <div className="layar-sambut">
        <Maskot ukuran={170} ekspresi="senang" goyang />
        <h1 className="logo">Geokubal</h1>
        <p>Akademi sihir volume kubus &amp; balok</p>
        <button type="button" className="tombol tombol-putih" onClick={() => { mainkan('buka'); setTahap('nama'); }} autoFocus>
          Masuk akademi
        </button>
        <TombolPasang gaya="tautan" />
      </div>
    );
  }

  function lanjut() {
    if (!isi.trim()) return;
    setNama(isi);
    mainkan('selesai');
    navigate(namaLama ? '/profil' : '/', { replace: true });
  }

  return (
    <div className="layar-kenalan">
      <Maskot ukuran={150} goyang />
      <h1 className="judul-sihir">Hai! Aku Kubi.</h1>
      <p className="teks-besar">Aku penyihir kubus. Siapa namamu?</p>
      <input
        className="input-teks"
        value={isi}
        maxLength={20}
        placeholder="Tulis namamu"
        aria-label="Namamu"
        autoFocus
        onChange={(e) => setIsi(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && lanjut()}
      />
      <button type="button" className="tombol tombol-utama lebar-penuh" disabled={!isi.trim()} onClick={lanjut}>
        Lanjut
      </button>
      <p className="catatan">Namamu hanya disimpan di perangkat ini.</p>
    </div>
  );
}
