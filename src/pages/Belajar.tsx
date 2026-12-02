import { Link } from 'react-router-dom';
import Ikon from '../components/ui/Ikon';
import NavBawah from '../components/ui/NavBawah';
import { DAFTAR_MODUL } from '../content';
import { useProgres } from '../store/progres';

export default function Belajar() {
  const selesai = useProgres((s) => s.modulSelesai);
  const modulAwal = useProgres((s) => s.modulAwal);
  const bintangModul = useProgres((s) => s.bintangModul);
  const disarankan =
    modulAwal !== null && !selesai.includes(modulAwal)
      ? modulAwal
      : DAFTAR_MODUL.find((m) => !selesai.includes(m.no))?.no;
  const total = DAFTAR_MODUL.length;

  return (
    <div className="halaman-tab">
      <header className="spanduk spanduk-biru">
        <div className="spanduk-isi">
          <span className="spanduk-ikon"><Ikon nama="kubus" ukuran={32} /></span>
          <span>
            <h1>Volume Kubus &amp; Balok</h1>
            <small>Matematika · {total} modul</small>
          </span>
        </div>
      </header>

      <div className="halaman">
        <section className="kartu kartu-tumpang">
          <p>Belajar menghitung volume kubus dan balok, dari kubus satuan sampai soal cerita.</p>
          <div className="progres-mini">
            <span>{selesai.length} dari {total} modul selesai</span>
            <span className="bar-progres"><span style={{ width: `${(selesai.length / total) * 100}%` }} /></span>
          </div>
        </section>

        <h2 className="judul-bagian">Modul</h2>
        <ol className="daftar-modul">
          {DAFTAR_MODUL.map((m) => {
            const sudah = selesai.includes(m.no);
            return (
              <li key={m.no}>
                <Link to={m.path} className={`modul-item ${disarankan === m.no ? 'disarankan' : ''}`}>
                  <span className={`modul-no ${sudah ? 'selesai' : ''}`} aria-hidden>
                    {sudah ? '✓' : m.no}
                  </span>
                  <span className="modul-teks">
                    <strong>{m.judul}</strong>
                    <small>{m.ringkas} · ±{m.menit} menit</small>
                    {sudah && m.no > 0 && (
                      <span className="bintang-mini" aria-label={`${bintangModul[m.no] ?? 3} dari 3 bintang`}>
                        {[0, 1, 2].map((i) => (
                          <span key={i} className={i < (bintangModul[m.no] ?? 3) ? 'nyala' : ''} aria-hidden>★</span>
                        ))}
                      </span>
                    )}
                  </span>
                  {disarankan === m.no ? <span className="lencana">Mulai di sini</span> : <Ikon nama="panah" ukuran={18} />}
                  {sudah && <span className="sr-only">(selesai)</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      <NavBawah />
    </div>
  );
}
