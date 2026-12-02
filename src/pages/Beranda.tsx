import { Link } from 'react-router-dom';
import Cincin from '../components/ui/Cincin';
import Ikon from '../components/ui/Ikon';
import Maskot, { MataIntip } from '../components/ui/Maskot';
import NavBawah from '../components/ui/NavBawah';
import TombolPasang from '../components/ui/TombolPasang';
import { DAFTAR_MODUL } from '../content';
import { useStatistik } from '../hooks/useStatistik';
import { useProgres } from '../store/progres';

export default function Beranda() {
  const nama = useProgres((s) => s.nama);
  const selesai = useProgres((s) => s.modulSelesai);
  const { persenModul, streak, level, misi } = useStatistik();
  const berikut = DAFTAR_MODUL.find((m) => !selesai.includes(m.no));

  const ubin = [
    { ke: '/belajar', judul: 'Modul', ket: `${selesai.length}/${DAFTAR_MODUL.length} selesai`, warna: 'ungu', ikon: 'modul' as const },
    { ke: '/lab', judul: 'Lab 3D', ket: 'Sulap & putar bangun', warna: 'mint', ikon: 'kubus' as const },
    { ke: '/tantangan', judul: 'Tantangan', ket: 'Arena kotak tepat penuh', warna: 'biru', ikon: 'target' as const },
    { ke: '/progres', judul: 'Progres', ket: streak ? `${streak} hari berturut` : 'Lihat lencanamu', warna: 'pink', ikon: 'progres' as const },
  ];

  return (
    <div className="halaman halaman-tab">
      <header className="sapa">
        <span className="avatar"><Maskot ukuran={44} judul="" goyang /></span>
        <span className="sapa-teks">
          <strong>Halo, {nama}!</strong>
          <small>Siap meracik mantra volume hari ini?</small>
        </span>
        <Link to="/profil" className="pil-level" aria-label={`Level ${level.level}, ${level.xpDalamLevel} dari ${level.xpPerLevel} XP`}>
          <span className="pil-level-angka">Lv {level.level}</span>
          <span className="bar-progres bar-mini" aria-hidden><span style={{ width: `${level.persen}%` }} /></span>
        </Link>
      </header>

      <section className="kartu kartu-progres">
        <Cincin persen={persenModul} />
        <div className="kartu-progres-teks">
          <strong>{berikut ? `Lanjut: ${berikut.judul}` : 'Semua modul selesai! 🎉'}</strong>
          <small>{selesai.length} dari {DAFTAR_MODUL.length} modul selesai</small>
          {berikut && (
            <Link to={berikut.path} className="tombol tombol-utama tombol-kecil">
              {selesai.length ? 'Lanjutkan' : 'Mulai'} <Ikon nama="panah" ukuran={18} />
            </Link>
          )}
        </div>
      </section>

      <TombolPasang gaya="kartu" />

      <section className={`kartu kartu-misi ${misi.tercapai ? 'tercapai' : ''}`}>
        <span className="misi-ikon" aria-hidden>{misi.tercapai ? '🏅' : '🎯'}</span>
        <span className="misi-teks">
          <strong>{misi.tercapai ? 'Misi hari ini tercapai!' : 'Misi hari ini'}</strong>
          <small>Kerjakan {misi.target} soal · {misi.selesai}/{misi.target}</small>
          <span className="bar-progres" aria-hidden>
            <span style={{ width: `${(misi.selesai / misi.target) * 100}%` }} />
          </span>
        </span>
      </section>

      <h2 className="judul-bagian">Menu Akademi</h2>
      <div className="grid-ubin">
        {ubin.map((u) => (
          <Link key={u.ke} to={u.ke} className={`ubin ubin-${u.warna}`}>
            <MataIntip />
            <span className="ubin-ikon"><Ikon nama={u.ikon} ukuran={28} /></span>
            <strong>{u.judul}</strong>
            <small>{u.ket}</small>
          </Link>
        ))}
      </div>
      <NavBawah />
    </div>
  );
}
