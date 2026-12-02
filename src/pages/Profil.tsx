import { Link } from 'react-router-dom';
import Ikon from '../components/ui/Ikon';
import Maskot from '../components/ui/Maskot';
import NavBawah from '../components/ui/NavBawah';
import TombolPasang from '../components/ui/TombolPasang';
import { useStatistik } from '../hooks/useStatistik';
import { useProgres } from '../store/progres';

export default function Profil() {
  const nama = useProgres((s) => s.nama);
  const { streak, lencana, soalDikerjakan, level, xp } = useStatistik();
  const didapat = lencana.filter((l) => l.dapat);

  return (
    <div className="halaman halaman-tab">
      <header className="profil-kepala">
        <span className="avatar avatar-besar"><Maskot ukuran={84} judul="" ekspresi="senang" goyang /></span>
        <h1>{nama}</h1>
        <small>🔥 {streak} hari berturut-turut</small>
      </header>

      <section className="kartu kartu-level">
        <span className="lencana-level-besar">Lv {level.level}</span>
        <span className="kartu-level-teks">
          <strong>{xp} XP</strong>
          <small>{level.xpPerLevel - level.xpDalamLevel} XP lagi ke Level {level.level + 1}</small>
          <span className="bar-progres" aria-hidden><span style={{ width: `${level.persen}%` }} /></span>
        </span>
      </section>

      <section className="kartu statistik-baris">
        <span><strong>{soalDikerjakan}</strong><small>soal</small></span>
        <span><strong>{didapat.length}</strong><small>lencana</small></span>
        <span><strong>{streak}</strong><small>hari streak</small></span>
      </section>

      <h2 className="judul-bagian">Lemari piala</h2>
      <div className="lemari-piala">
        {lencana.slice(0, 4).map((l) => (
          <span key={l.id} className={`piala ${l.dapat ? '' : 'terkunci'}`} title={l.nama}>
            <span aria-hidden>{l.dapat ? l.ikon : '🔒'}</span>
            <span className="sr-only">{l.nama} {l.dapat ? '(didapat)' : '(terkunci)'}</span>
          </span>
        ))}
      </div>

      <nav className="daftar-menu" aria-label="Menu profil">
        <Link to="/kenalan" className="menu-baris"><Ikon nama="profil" /> Ubah nama <Ikon nama="panah" ukuran={18} /></Link>
        <Link to="/progres" className="menu-baris"><Ikon nama="progres" /> Semua lencana <Ikon nama="panah" ukuran={18} /></Link>
        <TombolPasang gaya="baris" />
        <Link to="/pengaturan" className="menu-baris"><Ikon nama="pengaturan" /> Pengaturan <Ikon nama="panah" ukuran={18} /></Link>
      </nav>
      <NavBawah />
    </div>
  );
}
