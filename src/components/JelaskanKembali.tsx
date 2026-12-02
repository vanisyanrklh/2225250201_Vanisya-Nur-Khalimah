// Self-explanation (F-15): pilih pernyataan yang benar lalu jelaskan dengan kata-kata sendiri.
import { useState } from 'react';
import { PERNYATAAN_JELASKAN } from '../content';
import { mainkan } from '../audio/suara';
import { useProgres } from '../store/progres';
import { Umpan } from './ui/Dasar';

export default function JelaskanKembali({ onSelesai }: { onSelesai: () => void }) {
  const simpanPenjelasan = useProgres((s) => s.simpanPenjelasan);
  const [dipilih, setDipilih] = useState<boolean[]>(PERNYATAAN_JELASKAN.map(() => false));
  const [dicek, setDicek] = useState(false);
  const [tulisan, setTulisan] = useState('');

  const semuaBenar = PERNYATAAN_JELASKAN.every((p, i) => p.benar === dipilih[i]);

  return (
    <div className="kartu">
      <h2>Jelaskan kembali</h2>
      <p className="teks-besar">Pilih semua pernyataan yang <strong>benar</strong>.</p>
      <div className="pilihan">
        {PERNYATAAN_JELASKAN.map((p, i) => {
          const status = dicek ? (p.benar === dipilih[i] ? 'benar' : 'salah') : '';
          return (
            <button
              key={i}
              type="button"
              role="checkbox"
              aria-checked={dipilih[i]}
              className={`pilihan-item ${dipilih[i] ? 'dipilih' : ''} ${status}`}
              onClick={() => {
                setDicek(false);
                setDipilih(dipilih.map((d, j) => (j === i ? !d : d)));
              }}
            >
              <span aria-hidden>{dipilih[i] ? '☑' : '☐'}</span> {p.teks}
            </button>
          );
        })}
      </div>
      {dicek && (
        <Umpan jenis={semuaBenar ? 'benar' : 'salah'}>
          {semuaBenar ? 'Hebat! Semua pilihanmu tepat.' : 'Ada yang belum tepat (ditandai merah). Coba lagi.'}
        </Umpan>
      )}

      {dicek && semuaBenar && (
        <label className="tulis-sendiri">
          <span className="teks-besar">Sekarang, tulis dengan kata-katamu: bagaimana cara menghitung volume balok?</span>
          <textarea
            rows={4}
            value={tulisan}
            onChange={(e) => setTulisan(e.target.value)}
            placeholder="Contoh: Pertama aku cari panjang, lebar, dan tinggi…"
          />
        </label>
      )}

      <div className="aksi">
        <span />
        {!(dicek && semuaBenar) ? (
          <button
            type="button"
            className="tombol tombol-utama"
            onClick={() => {
              setDicek(true);
              mainkan(semuaBenar ? 'benar' : 'salah');
            }}
          >
            Cek ▶
          </button>
        ) : (
          <button
            type="button"
            className="tombol tombol-utama"
            onClick={() => {
              if (tulisan.trim()) simpanPenjelasan(tulisan.trim());
              onSelesai();
            }}
          >
            Selesai ▶
          </button>
        )}
      </div>
    </div>
  );
}
