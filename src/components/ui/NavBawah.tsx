import { NavLink } from 'react-router-dom';
import Ikon from './Ikon';

const TAB = [
  { ke: '/', label: 'Beranda', ikon: 'beranda' },
  { ke: '/belajar', label: 'Modul', ikon: 'modul' },
  { ke: '/progres', label: 'Progres', ikon: 'progres' },
  { ke: '/profil', label: 'Profil', ikon: 'profil' },
] as const;

/** Navigasi bawah — hanya di halaman utama, tidak di layar belajar (satu layar, satu tugas). */
export default function NavBawah() {
  return (
    <nav className="nav-bawah" aria-label="Navigasi utama">
      {TAB.map((t) => (
        <NavLink key={t.ke} to={t.ke} end className={({ isActive }) => `nav-item ${isActive ? 'aktif' : ''}`}>
          <Ikon nama={t.ikon} />
          <span className="nav-label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
