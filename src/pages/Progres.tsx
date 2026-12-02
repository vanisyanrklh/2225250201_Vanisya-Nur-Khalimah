import NavBawah from '../components/ui/NavBawah';
import { useStatistik } from '../hooks/useStatistik';

export default function Progres() {
  const { streak, bagian, lencana } = useStatistik();

  return (
    <div className="halaman halaman-tab">
      <header className="kepala-tab">
        <h1>Progresku</h1>
      </header>

      <section className="kartu-streak">
        <span className="streak-api" aria-hidden>🔥</span>
        <span>
          <strong>{streak ? `${streak} hari berturut-turut!` : 'Mulai streak-mu hari ini'}</strong>
          <small>{streak ? 'Pertahankan, belajar lagi besok ya.' : 'Kerjakan satu soal untuk memulai.'}</small>
        </span>
      </section>

      <h2 className="judul-bagian">Per bagian</h2>
      <ul className="daftar-bagian">
        {bagian.map((b) => (
          <li key={b.nama} className="kartu baris-bagian">
            <span className={`titik-warna ubin-${b.warna}`} aria-hidden />
            <span className="baris-bagian-nama">
              <strong>{b.nama}</strong>
              <small>{b.ket}</small>
            </span>
            <span className={`bar-progres bar-${b.warna}`} aria-hidden><span style={{ width: `${b.persen}%` }} /></span>
            <span className="persen">{b.persen}%</span>
          </li>
        ))}
      </ul>
      <p className="catatan">Persen = soal yang selesai tanpa kesalahan.</p>

      <h2 className="judul-bagian">Lencana</h2>
      <ul className="grid-lencana">
        {lencana.map((l) => (
          <li key={l.id} className={`lencana-item ${l.dapat ? 'dapat' : 'terkunci'}`}>
            <span className="lencana-ikon" aria-hidden>{l.dapat ? l.ikon : '🔒'}</span>
            <strong>{l.nama}</strong>
            <small>{l.syarat}</small>
            <span className="sr-only">{l.dapat ? 'sudah didapat' : 'belum didapat'}</span>
          </li>
        ))}
      </ul>
      <NavBawah />
    </div>
  );
}
