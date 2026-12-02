// Lab 3D (F-03, F-04, F-05, F-18): eksplorasi bebas + mode presentasi untuk proyektor.
import { useRef, useState } from 'react';
import TanyaKubi from '../components/TanyaKubi';
import Bangun3D from '../components/three/Bangun3D';
import { Halaman, SliderUkur } from '../components/ui/Dasar';
import { Ukur } from '../components/ui/TeksSoal';
import type { Bangun } from '../engine/tipe';
import { formatAngka, volumeBalok } from '../engine/volume';
import { useAnimasiNilai } from '../hooks/useAnimasiNilai';

type Isi = 'kosong' | 'kubus' | 'air';

export default function Lab3D() {
  const [bangun, setBangun] = useState<Bangun>('balok');
  const [p, setP] = useState(6);
  const [l, setL] = useState(3);
  const [t, setT] = useState(4);
  const [s, setS] = useState(4);
  const [isi, setIsi] = useState<Isi>('kosong');
  const [lapis, setLapis] = useState(99);
  const [air, setAir] = useState(0.5);
  const [targetBuka, setTargetBuka] = useState(0);
  const [buka, setBuka] = useAnimasiNilai(targetBuka);
  const [presentasi, setPresentasi] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);

  const kubus = bangun === 'kubus';
  const d = kubus ? { p: s, l: s, t: s } : { p, l, t };
  const V = volumeBalok(d.p, d.l, d.t);

  async function togglePresentasi() {
    const nyala = !presentasi;
    setPresentasi(nyala);
    try {
      if (nyala && wadah.current?.requestFullscreen) await wadah.current.requestFullscreen();
      if (!nyala && document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* layar penuh tidak didukung: tetap pakai tampilan besar */
    }
  }

  return (
    <Halaman judul="Lab 3D" lebar>
      <div ref={wadah} className={`lab ${presentasi ? 'presentasi' : ''}`}>
        <div className="tata-dua">
          <div className="kolom-gambar">
            <Bangun3D
              bangun={bangun}
              {...d}
              lapis={isi === 'kubus' ? Math.min(lapis, d.t) : null}
              air={isi === 'air' ? air : null}
              jaring={buka}
              tinggi={presentasi ? 520 : 340}
            />
            <p className="rumus-besar rumus-lab" aria-live="polite">
              {kubus ? (
                <>V = <Ukur k="s">{s}</Ukur> × <Ukur k="s">{s}</Ukur> × <Ukur k="s">{s}</Ukur></>
              ) : (
                <>V = <Ukur k="p">{p}</Ukur> × <Ukur k="l">{l}</Ukur> × <Ukur k="t">{t}</Ukur></>
              )}{' '}
              = <strong>{formatAngka(V)} cm³</strong>
            </p>
            {isi === 'air' && (
              <p className="teks-besar rumus-lab">
                Air: {formatAngka(Math.round(V * air * 100) / 100)} cm³ ({Math.round(air * 100)}% penuh)
              </p>
            )}
          </div>

          <div className="kolom-kerja">
            <div className="kartu">
              <div className="pilih-satuan" role="radiogroup" aria-label="Pilih bangun">
                {(['kubus', 'balok'] as Bangun[]).map((b) => (
                  <button
                    key={b} type="button" role="radio" aria-checked={bangun === b}
                    className={`pilihan-item kecil ${bangun === b ? 'dipilih' : ''}`}
                    onClick={() => setBangun(b)}
                  >
                    {b === 'kubus' ? 'Kubus' : 'Balok'}
                  </button>
                ))}
              </div>

              {kubus ? (
                <SliderUkur kunci="s" label="sisi" nilai={s} onUbah={setS} />
              ) : (
                <>
                  <SliderUkur kunci="p" label="panjang" nilai={p} onUbah={setP} />
                  <SliderUkur kunci="l" label="lebar" nilai={l} onUbah={setL} />
                  <SliderUkur kunci="t" label="tinggi" nilai={t} onUbah={setT} />
                </>
              )}
            </div>

            <div className="kartu">
              <span className="langkah-judul">Isi bangun</span>
              <div className="pilih-satuan" role="radiogroup" aria-label="Isi bangun">
                {([['kosong', 'Kosong'], ['kubus', 'Kubus satuan'], ['air', 'Air']] as [Isi, string][]).map(([k, n]) => (
                  <button
                    key={k} type="button" role="radio" aria-checked={isi === k}
                    className={`pilihan-item kecil ${isi === k ? 'dipilih' : ''}`}
                    onClick={() => { setIsi(k); setTargetBuka(0); setBuka(0); }}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {isi === 'kubus' && (
                <label className="slider-ukur">
                  <span className="slider-label">Lapis terisi: <strong>{Math.min(lapis, d.t)} dari {d.t}</strong></span>
                  <input type="range" className="slider" min={0} max={d.t} value={Math.min(lapis, d.t)} onChange={(e) => setLapis(Number(e.target.value))} />
                </label>
              )}
              {isi === 'air' && (
                <label className="slider-ukur">
                  <span className="slider-label">Tinggi air: <strong>{Math.round(air * 100)}%</strong></span>
                  <input type="range" className="slider" min={0} max={1} step={0.05} value={air} onChange={(e) => setAir(Number(e.target.value))} />
                </label>
              )}
            </div>

            <div className="kartu">
              <label className="slider-ukur">
                <span className="slider-label">Jaring-jaring</span>
                <input
                  type="range" className="slider" min={0} max={1} step={0.01} value={buka}
                  onChange={(e) => { const v = Number(e.target.value); setIsi('kosong'); setTargetBuka(v); setBuka(v); }}
                />
              </label>
              <div className="aksi kiri">
                <button type="button" className="tombol tombol-sekunder" onClick={() => { setIsi('kosong'); setTargetBuka(1); }}>Buka</button>
                <button type="button" className="tombol tombol-sekunder" onClick={() => setTargetBuka(0)}>Tutup</button>
                <button type="button" className="tombol tombol-sekunder" onClick={togglePresentasi}>
                  {presentasi ? 'Keluar presentasi' : '📽 Presentasi'}
                </button>
              </div>
            </div>
            {!presentasi && (
              <div className="aksi kiri">
                <TanyaKubi
                  key="tanya-lab"
                  mode="konsep"
                  konteks={{
                    soal: `Lab 3D (eksplorasi bebas): ${kubus ? `kubus sisi ${d.p} cm` : `balok ${d.p} × ${d.l} × ${d.t} cm`}, volume yang tampil di layar ${formatAngka(V)} cm³. Isi bangun: ${isi === 'kubus' ? 'kubus satuan' : isi === 'air' ? `air ${Math.round(air * 100)}%` : 'kosong'}.`,
                    langkah: 'Lab 3D – eksplorasi',
                  }}
                  sensor={[]}
                  saran={['Kalau panjangnya dua kali lipat, volumenya jadi berapa kali?', 'Apa itu jaring-jaring?', 'Kenapa air setengah penuh volumenya setengah?']}
                  sapaan="Hai! Coba ubah ukurannya, lalu tanyakan apa saja yang kamu amati."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </Halaman>
  );
}
