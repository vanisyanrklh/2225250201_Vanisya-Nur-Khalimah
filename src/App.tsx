import { useEffect } from 'react';
import { aturMusik } from './audio/musik';
import { bukaKunciAudio, mainkan } from './audio/suara';
import { zonaMain } from './engine/zona';
import ToastLencana from './components/ui/ToastLencana';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Belajar from './pages/Belajar';
import Beranda from './pages/Beranda';
import Kenalan from './pages/Kenalan';
import Lab3D from './pages/Lab3D';
import Modul0TesAwal from './pages/Modul0TesAwal';
import Modul1Unsur from './pages/Modul1Unsur';
import Modul2KubusSatuan from './pages/Modul2KubusSatuan';
import Modul3Contoh from './pages/Modul3Contoh';
import { Modul4Latihan, Modul5Cerita, Modul6Sebagian, Modul7Akhir } from './pages/ModulLatihan';
import Pengaturan from './pages/Pengaturan';
import Profil from './pages/Profil';
import Progres from './pages/Progres';
import Tantangan from './pages/Tantangan';
import { useProgres } from './store/progres';

export default function App() {
  const { hurufBesar, kurangiGerak, musik } = useProgres((s) => s.pengaturan);
  const nama = useProgres((s) => s.nama);
  const lokasi = useLocation();

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.huruf = hurufBesar ? 'besar' : 'normal';
    el.dataset.gerak = kurangiGerak ? 'kurang' : 'normal';
  }, [hurufBesar, kurangiGerak]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [lokasi.pathname]);

  // Musik latar hanya di zona main; berhenti pelan saat masuk layar belajar.
  useEffect(() => {
    aturMusik(musik !== false && zonaMain(lokasi.pathname));
  }, [musik, lokasi.pathname]);

  // Suara: buka kunci audio di sentuhan pertama (wajib di iOS), dan bunyi "ketuk" untuk tautan & pilihan.
  useEffect(() => {
    const buka = () => bukaKunciAudio();
    const ketuk = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('a, .pilihan-item, .tombol-sekunder, .slot');
      if (el) mainkan('ketuk');
    };
    window.addEventListener('pointerdown', buka, { once: true });
    document.addEventListener('click', ketuk);
    return () => {
      window.removeEventListener('pointerdown', buka);
      document.removeEventListener('click', ketuk);
    };
  }, []);

  // Siswa baru diperkenalkan dulu dengan Kubi dan mengisi nama.
  if (!nama && lokasi.pathname !== '/kenalan') return <Navigate to="/kenalan" replace />;

  return (
    <>
    <ToastLencana />
    <Routes>
      <Route path="/kenalan" element={<Kenalan />} />
      <Route path="/progres" element={<Progres />} />
      <Route path="/profil" element={<Profil />} />
      <Route path="/" element={<Beranda />} />
      <Route path="/belajar" element={<Belajar />} />
      <Route path="/modul/0" element={<Modul0TesAwal />} />
      <Route path="/modul/1" element={<Modul1Unsur />} />
      <Route path="/modul/2" element={<Modul2KubusSatuan />} />
      <Route path="/modul/3" element={<Modul3Contoh />} />
      <Route path="/modul/4" element={<Modul4Latihan />} />
      <Route path="/modul/5" element={<Modul5Cerita />} />
      <Route path="/modul/6" element={<Modul6Sebagian />} />
      <Route path="/modul/7" element={<Modul7Akhir />} />
      <Route path="/lab" element={<Lab3D />} />
      <Route path="/tantangan" element={<Tantangan />} />
      <Route path="/pengaturan" element={<Pengaturan />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}
