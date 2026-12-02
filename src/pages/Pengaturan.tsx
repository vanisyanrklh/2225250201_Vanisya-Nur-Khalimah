import { useState } from 'react';
import { aiTersedia } from '../ai/klien';
import { Halaman, Umpan } from '../components/ui/Dasar';
import { useProgres, type Pengaturan as TPengaturan } from '../store/progres';

const OPSI: { kunci: keyof TPengaturan; judul: string; ket: string }[] = [
  { kunci: 'musik', judul: 'Musik latar', ket: 'Musik seru di menu. Diam saat belajar agar fokus.' },
  { kunci: 'suara', judul: 'Efek suara', ket: 'Bunyi saat menjawab, naik langkah, dan dapat bintang.' },
  { kunci: 'hurufBesar', judul: 'Huruf besar', ket: 'Perbesar ukuran tulisan.' },
  { kunci: 'kurangiGerak', judul: 'Kurangi gerakan', ket: 'Matikan animasi buka-tutup.' },
  { kunci: 'modeRingan', judul: 'Mode ringan', ket: 'Gambar 3D lebih ringan untuk HP yang lambat.' },
];

export default function Pengaturan() {
  const pengaturan = useProgres((s) => s.pengaturan);
  const atur = useProgres((s) => s.aturPengaturan);
  const hapus = useProgres((s) => s.hapusProgres);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [terhapus, setTerhapus] = useState(false);
  const [mintaSetuju, setMintaSetuju] = useState(false);
  const aiAktif = pengaturan.ai === true;

  return (
    <Halaman judul="Pengaturan" kembali="/profil">
      <div className="kartu">
        {OPSI.map((o) => (
          <label key={o.kunci} className="saklar">
            <span>
              <strong>{o.judul}</strong>
              <small>{o.ket}</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={pengaturan[o.kunci] !== false}
              onChange={(e) => atur({ [o.kunci]: e.target.checked })}
            />
          </label>
        ))}
      </div>

      {aiTersedia() && (
        <div className="kartu">
          <label className="saklar">
            <span>
              <strong>🤖 Tanya Kubi (AI)</strong>
              <small>Asisten belajar di layar soal. Butuh internet.</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={aiAktif}
              onChange={(e) => (e.target.checked ? setMintaSetuju(true) : atur({ ai: false }))}
            />
          </label>
          {mintaSetuju && !aiAktif && (
            <div className="kotak-setuju" role="alertdialog" aria-labelledby="judul-setuju">
              <strong id="judul-setuju">Sebelum menyalakan Tanya Kubi</strong>
              <ul>
                <li>Pertanyaanmu dan teks soal dikirim lewat internet ke layanan AI Groq (server di Amerika Serikat).</li>
                <li>Namamu dan progresmu <strong>tidak</strong> ikut dikirim. Groq tidak memakai pertanyaanmu untuk melatih AI.</li>
                <li>Jangan menulis data pribadi (nama lengkap, alamat, nomor HP) di pertanyaan.</li>
                <li>Kubi hanya memberi petunjuk, bukan jawaban. Jawaban AI bisa keliru — cek lagi dengan langkahmu.</li>
              </ul>
              <p className="catatan">Siswa di bawah 18 tahun: minta izin guru atau orang tua dulu, ya.</p>
              <div className="aksi kiri">
                <button type="button" className="tombol tombol-utama" onClick={() => { atur({ ai: true }); setMintaSetuju(false); }}>
                  Setuju &amp; nyalakan
                </button>
                <button type="button" className="tombol tombol-sekunder" onClick={() => setMintaSetuju(false)}>
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="kartu">
        <strong>Progres belajar</strong>
        <p className="catatan">
          Progres hanya disimpan di perangkat ini.{' '}
          {aiAktif ? 'Hanya pertanyaan untuk Kubi (AI) yang dikirim ke internet.' : 'Tidak ada data yang dikirim ke internet.'}
        </p>
        {!konfirmasi ? (
          <button type="button" className="tombol tombol-sekunder" onClick={() => setKonfirmasi(true)}>
            Hapus progres
          </button>
        ) : (
          <div className="aksi kiri">
            <button
              type="button"
              className="tombol tombol-bahaya"
              onClick={() => { hapus(); setKonfirmasi(false); setTerhapus(true); }}
            >
              Ya, hapus semua
            </button>
            <button type="button" className="tombol tombol-sekunder" onClick={() => setKonfirmasi(false)}>Batal</button>
          </div>
        )}
        {terhapus && <Umpan jenis="info">Progres sudah dihapus.</Umpan>}
      </div>
    </Halaman>
  );
}
