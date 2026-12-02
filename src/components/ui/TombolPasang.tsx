// Tombol "Pasang aplikasi": di Chrome/Edge/Samsung Internet langsung membuka dialog instal;
// di iPhone & browser lain membuka panduan. Tidak tampil bila sudah dibuka dari layar utama.
import { useState } from 'react';
import { mainkan } from '../../audio/suara';
import { tampilkanDialogPasang, useStatusPasang } from '../../pwa/pasang';
import { useProgres } from '../../store/progres';
import Ikon from './Ikon';
import PanduanPasang from './PanduanPasang';

interface Props {
  /** kartu = kartu besar di Beranda (bisa ditutup); baris = menu Profil; tautan = layar sambut */
  gaya: 'kartu' | 'baris' | 'tautan';
}

export default function TombolPasang({ gaya }: Props) {
  const { cara, baruTerpasang } = useStatusPasang();
  const ditutup = useProgres((s) => s.kartuPasangDitutup);
  const tutupKartu = useProgres((s) => s.tutupKartuPasang);
  const [panduan, setPanduan] = useState(false);

  if (cara === 'sudah-terpasang') return null;
  if (gaya === 'kartu' && ditutup && !baruTerpasang) return null;

  async function pasang() {
    mainkan('buka');
    if (cara === 'tombol') {
      const ok = await tampilkanDialogPasang();
      if (ok) mainkan('selesai');
      return;
    }
    setPanduan(true);
  }

  const lembar = panduan && <PanduanPasang onTutup={() => setPanduan(false)} />;

  if (baruTerpasang) {
    return gaya === 'tautan' ? null : (
      <div className="kartu kartu-pasang terpasang" role="status">
        <span className="pasang-ikon" aria-hidden>✅</span>
        <span className="pasang-teks">
          <strong>Geokubal sudah terpasang!</strong>
          <small>Buka dari ikon Kubi di layar utama HP-mu.</small>
        </span>
      </div>
    );
  }

  if (gaya === 'tautan') {
    return (
      <>
        <button type="button" className="tautan-pasang" onClick={pasang}>
          <Ikon nama="unduh" ukuran={18} /> Pasang di HP
        </button>
        {lembar}
      </>
    );
  }

  if (gaya === 'baris') {
    return (
      <>
        <button type="button" className="menu-baris" onClick={pasang}>
          <Ikon nama="unduh" /> Pasang aplikasi di HP <Ikon nama="panah" ukuran={18} />
        </button>
        {lembar}
      </>
    );
  }

  return (
    <>
      <section className="kartu kartu-pasang">
        <span className="pasang-ikon" aria-hidden><Ikon nama="unduh" ukuran={26} /></span>
        <span className="pasang-teks">
          <strong>Pasang di HP</strong>
          <small>Jadi ikon di layar utama, bisa tanpa internet.</small>
        </span>
        <button type="button" className="tombol tombol-utama tombol-kecil" onClick={pasang}>
          Pasang
        </button>
        <button type="button" className="tombol-tutup-kecil" onClick={tutupKartu} aria-label="Sembunyikan kartu pasang">
          <Ikon nama="tutup" ukuran={16} />
        </button>
      </section>
      {lembar}
    </>
  );
}
