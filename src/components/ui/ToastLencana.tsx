// Mengumumkan lencana baru — hanya di zona main (tidak mengganggu saat mengerjakan soal).
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { mainkan } from '../../audio/suara';
import type { Lencana } from '../../engine/statistik';
import { useStatistik } from '../../hooks/useStatistik';
import { useProgres } from '../../store/progres';

const ZONA_MAIN = ['/', '/belajar', '/progres', '/profil'];

export default function ToastLencana() {
  const { pathname } = useLocation();
  const { lencana } = useStatistik();
  const diumumkan = useProgres((s) => s.lencanaDiumumkan);
  const umumkan = useProgres((s) => s.umumkanLencana);
  const [toast, setToast] = useState<Lencana | null>(null);

  useEffect(() => {
    if (!ZONA_MAIN.includes(pathname)) return;
    const baru = lencana.filter((l) => l.dapat && !diumumkan.includes(l.id));
    if (!baru.length) return;
    umumkan(baru.map((l) => l.id));
    setToast(baru[baru.length - 1]);
    mainkan('lencana');
  }, [pathname, lencana, diumumkan, umumkan]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  // jangan tampil di zona belajar (mis. bila siswa langsung membuka modul saat toast masih ada)
  if (!toast || !ZONA_MAIN.includes(pathname)) return null;
  return (
    <button type="button" className="toast-lencana" role="status" onClick={() => setToast(null)}>
      <span className="toast-ikon" aria-hidden>{toast.ikon}</span>
      <span>
        <small>Lencana baru!</small>
        <strong>{toast.nama}</strong>
      </span>
    </button>
  );
}
