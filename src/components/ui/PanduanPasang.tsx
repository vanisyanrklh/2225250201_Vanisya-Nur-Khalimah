// Lembar panduan memasang Geokubal di layar utama HP. iPhone tidak mengizinkan tombol instal
// otomatis, jadi siswa dipandu langkah demi langkah (Bagikan → Tambah ke Layar Utama).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { browserDalamAplikasi, letakTombolBagikanIos } from '../../engine/perangkat';
import { useStatusPasang } from '../../pwa/pasang';
import Ikon from './Ikon';

const LINK = 'https://geokubal.github.io/';

function Langkah({ no, children }: { no: number; children: ReactNode }) {
  return (
    <li className="langkah-pasang">
      <span className="langkah-pasang-no" aria-hidden>{no}</span>
      <span>{children}</span>
    </li>
  );
}

export default function PanduanPasang({ onTutup }: { onTutup: () => void }) {
  const { cara, ua } = useStatusPasang();
  const tutupRef = useRef<HTMLButtonElement>(null);
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    tutupRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onTutup]);

  async function salin() {
    try {
      await navigator.clipboard.writeText(LINK);
      setTersalin(true);
    } catch {
      window.prompt('Salin link ini:', LINK);
    }
  }

  const ios = /iPhone|iPad|iPod|Macintosh/i.test(ua);

  // dirender ke <body> agar selalu menempel di layar, tidak terkurung transform/animasi halaman
  return createPortal(
    <div className="lapisan-panduan" onClick={onTutup}>
      <div
        className="lembar-panduan"
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-pasang"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lembar-kepala">
          <h2 id="judul-pasang">Pasang Geokubal di HP</h2>
          <button ref={tutupRef} type="button" className="tombol-ikon" onClick={onTutup} aria-label="Tutup">
            <Ikon nama="tutup" />
          </button>
        </div>
        <p className="catatan">
          Setelah dipasang, Geokubal muncul sebagai ikon di layar utama, terbuka layar penuh,
          dan bisa dipakai tanpa internet. Gratis, tanpa Play Store / App Store.
        </p>

        {cara === 'sudah-terpasang' && (
          <p className="teks-besar">✅ Geokubal sudah terpasang dan sedang kamu buka dari layar utama.</p>
        )}

        {cara === 'ios-bagikan' && (
          <ol className="daftar-langkah">
            <Langkah no={1}>
              Ketuk tombol <strong>Bagikan</strong> <span className="ikon-sebaris"><Ikon nama="bagikan" ukuran={20} /></span>{' '}
              di {letakTombolBagikanIos(ua) === 'atas' ? 'bilah alamat bagian atas' : 'bagian bawah layar Safari'}.
            </Langkah>
            <Langkah no={2}>
              Gulir ke bawah, pilih <strong>Tambah ke Layar Utama</strong>{' '}
              <span className="ikon-sebaris"><Ikon nama="tambah" ukuran={20} /></span>.
            </Langkah>
            <Langkah no={3}>
              Ketuk <strong>Tambah</strong> di pojok kanan atas. Ikon Kubi muncul di layar utama.
            </Langkah>
          </ol>
        )}

        {cara === 'android-menu' && (
          <ol className="daftar-langkah">
            <Langkah no={1}>
              Ketuk menu <strong>⋮</strong> <span className="ikon-sebaris"><Ikon nama="menu" ukuran={20} /></span> di pojok kanan atas browser.
            </Langkah>
            <Langkah no={2}>
              Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.
            </Langkah>
            <Langkah no={3}>Ketuk <strong>Instal</strong> / <strong>Tambah</strong>.</Langkah>
          </ol>
        )}

        {cara === 'desktop-menu' && (
          <ol className="daftar-langkah">
            <Langkah no={1}>
              Buka link ini di <strong>Chrome</strong> atau <strong>Edge</strong>.
            </Langkah>
            <Langkah no={2}>
              Klik ikon <strong>Instal</strong> <span className="ikon-sebaris"><Ikon nama="unduh" ukuran={20} /></span> di ujung kanan bilah alamat,
              atau menu ⋮ → <strong>Instal Geokubal</strong>.
            </Langkah>
          </ol>
        )}

        {cara === 'buka-di-browser' && (
          <>
            <p className="teks-besar">
              Kamu membuka Geokubal di dalam <strong>{browserDalamAplikasi(ua)}</strong>. Dari sini aplikasi tidak bisa dipasang.
            </p>
            <ol className="daftar-langkah">
              <Langkah no={1}>
                Ketuk menu <strong>⋯</strong> / <strong>⋮</strong> di pojok layar, lalu pilih{' '}
                <strong>{ios ? 'Buka di Safari' : 'Buka di Chrome'}</strong> (atau "Buka di browser").
              </Langkah>
              <Langkah no={2}>Atau salin link di bawah, lalu tempel di {ios ? 'Safari' : 'Chrome'}.</Langkah>
              <Langkah no={3}>Setelah terbuka di browser, ketuk lagi <strong>Pasang aplikasi</strong>.</Langkah>
            </ol>
          </>
        )}

        {cara === 'tombol' && <p className="teks-besar">Ketuk <strong>Pasang</strong> lalu pilih <strong>Instal</strong>.</p>}

        <div className="kotak-link">
          <code>{LINK}</code>
          <button type="button" className="tombol tombol-sekunder tombol-kecil" onClick={salin}>
            <Ikon nama="salin" ukuran={18} /> {tersalin ? 'Tersalin!' : 'Salin link'}
          </button>
        </div>
      </div>
    </div>
  , document.body);
}
