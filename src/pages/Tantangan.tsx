// Tantangan "Tepat Penuh" (F-17): atur ukuran kotak agar volumenya sama dengan target.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mainkan } from '../audio/suara';
import TanyaKubi from '../components/TanyaKubi';
import Bangun3D from '../components/three/Bangun3D';
import { Halaman, SliderUkur, TitikProgres, Umpan } from '../components/ui/Dasar';
import Perayaan from '../components/ui/Perayaan';
import { Ukur } from '../components/ui/TeksSoal';
import { angkaTantangan } from '../engine/ai';
import { hitungBintang, XP_TANTANGAN_BENAR } from '../engine/gamifikasi';
import { formatAngka, volumeBalok } from '../engine/volume';
import { useProgres } from '../store/progres';

const RONDE = 5;

function targetBaru(): number {
  const r = () => 2 + Math.floor(Math.random() * 7); // 2..8
  return r() * r() * r();
}

export default function Tantangan() {
  const navigate = useNavigate();
  const terbaik = useProgres((s) => s.skorTantanganTerbaik);
  const simpanSkor = useProgres((s) => s.simpanSkorTantangan);
  const tambahXP = useProgres((s) => s.tambahXP);
  const [ronde, setRonde] = useState(0);
  const [skor, setSkor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [target, setTarget] = useState(targetBaru);
  const [p, setP] = useState(3);
  const [l, setL] = useState(3);
  const [t, setT] = useState(3);
  const [umpan, setUmpan] = useState<{ jenis: 'benar' | 'salah'; teks: string } | null>(null);
  const [berhasil, setBerhasil] = useState(false);
  const [mencoba, setMencoba] = useState(0);

  const V = volumeBalok(p, l, t);
  const selesai = ronde >= RONDE;

  function cek() {
    if (V === target) {
      mainkan('benar');
      setSkor(skor + 1);
      // tebakan pertama tepat → combo bertambah
      setCombo(mencoba === 0 ? combo + 1 : 1);
      tambahXP(XP_TANTANGAN_BENAR);
      setBerhasil(true);
      setUmpan({ jenis: 'benar', teks: `Tepat! ${p} × ${l} × ${t} = ${formatAngka(V)} cm³.` });
    } else {
      mainkan('salah');
      setMencoba(mencoba + 1);
      setCombo(0);
      setUmpan({
        jenis: 'salah',
        teks: `Volume kotakmu ${formatAngka(V)} cm³, target ${formatAngka(target)} cm³. Kotakmu terlalu ${V > target ? 'besar' : 'kecil'}.`,
      });
    }
  }

  function berikut() {
    const r = ronde + 1;
    if (!berhasil) setCombo(0);
    setRonde(r);
    setTarget(targetBaru());
    setUmpan(null);
    setBerhasil(false);
    setMencoba(0);
    if (r >= RONDE) simpanSkor(skor);
  }

  if (selesai) {
    return (
      <Halaman judul="Tantangan">
        <Perayaan
          judul={skor === RONDE ? 'Sempurna! Jawara Tepat Penuh!' : 'Tantangan selesai!'}
          bintang={skor > 0 ? hitungBintang(skor, RONDE) : null}
          xp={skor * XP_TANTANGAN_BENAR}
          aksi={
            <>
              <button type="button" className="tombol tombol-sekunder" onClick={() => navigate('/')}>Beranda</button>
              <button
                type="button"
                className="tombol tombol-utama"
                autoFocus
                onClick={() => { setRonde(0); setSkor(0); setCombo(0); }}
              >
                Main lagi ▶
              </button>
            </>
          }
        >
          <p className="teks-besar">
            Skormu <strong>{skor}</strong> dari {RONDE}. Skor terbaik: <strong>{Math.max(terbaik, skor)}</strong>.
          </p>
        </Perayaan>
      </Halaman>
    );
  }

  return (
    <Halaman
      judul="Tantangan: Tepat Penuh"
      lebar
      kanan={<TitikProgres total={RONDE} posisi={ronde} />}
    >
      <div className="tata-dua">
        <div className="kolom-gambar">
          <div className="papan-skor" aria-live="polite">
            <span>Skor <strong>{skor}</strong></span>
            {combo >= 2 && <span className="combo" key={combo}>🔥 Beruntun ×{combo}</span>}
          </div>
          <Bangun3D bangun="balok" p={p} l={l} t={t} tinggi={300} />
        </div>
        <div className="kolom-kerja">
          <div className="kartu">
            <p className="tanya-besar">
              Buat kotak dengan volume tepat <strong className="target">{formatAngka(target)} cm³</strong>
            </p>
            <SliderUkur kunci="p" label="panjang" nilai={p} onUbah={(n) => { setP(n); setUmpan(null); }} max={10} />
            <SliderUkur kunci="l" label="lebar" nilai={l} onUbah={(n) => { setL(n); setUmpan(null); }} max={10} />
            <SliderUkur kunci="t" label="tinggi" nilai={t} onUbah={(n) => { setT(n); setUmpan(null); }} max={10} />
            <p className="rumus-besar">
              V = <Ukur k="p">{p}</Ukur> × <Ukur k="l">{l}</Ukur> × <Ukur k="t">{t}</Ukur> = ?
            </p>
          </div>
          {umpan && <Umpan jenis={umpan.jenis}>{umpan.teks}</Umpan>}
          {berhasil && <span className="xp-pop">+{XP_TANTANGAN_BENAR} XP</span>}
          <div className="aksi">
            <button type="button" className={`tombol ${berhasil ? 'tombol-utama' : 'tombol-sekunder'}`} onClick={berikut}>
              {berhasil ? 'Berikutnya ▶' : 'Lewati'}
            </button>
            {!berhasil && (
              // hanya petunjuk strategi umum: aturan "tantangan" di server + semua pembagi target disensor
              <TanyaKubi
                key={`tanya-tantangan-${ronde}`}
                mode="tantangan"
                konteks={{
                  soal: `Buat kotak balok dengan volume tepat ${target} cm³ dengan mengatur panjang, lebar, tinggi (1–10 cm). Volume kotak siswa sekarang ${V} cm³.`,
                  langkah: `Tantangan ronde ${ronde + 1}`,
                }}
                sensor={angkaTantangan(target)}
                saran={['Bagaimana strategi mencari ukurannya?', 'Volumeku terlalu besar, harus apa?']}
                sapaan="Hai! Aku beri tips strateginya saja, ya. Ukurannya kamu cari sendiri!"
              />
            )}
            {!berhasil && (
              <button type="button" className="tombol tombol-utama" onClick={cek}>Cek ▶</button>
            )}
          </div>
        </div>
      </div>
    </Halaman>
  );
}
