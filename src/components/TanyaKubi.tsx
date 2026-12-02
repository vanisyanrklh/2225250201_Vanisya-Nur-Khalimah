// "Tanya Kubi": tutor AI di layar soal. Siswa bertanya dengan kata-katanya sendiri; Kubi membimbing
// dengan petunjuk/pertanyaan balik (tanpa jawaban akhir — dikunci di server & disensor di sini).
// Zona belajar: tanpa gambar maskot bergerak, teks pendek.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GalatKubi, tanyaKubi, useAIAktif } from '../ai/klien';
import { mainkan } from '../audio/suara';
import { BATAS_PERTANYAAN, bersihkanPertanyaan, type KonteksSoal, type ModeAI, type PesanChat } from '../engine/ai';
import Ikon from './ui/Ikon';

const SARAN_BAWAAN = ['Aku bingung mulai dari mana', 'Kenapa harus dikali?', 'Apa bedanya kubus dan balok?'];

interface Props {
  konteks: KonteksSoal;
  /** angka yang disensor dari balasan */
  sensor: number[];
  /** tutor (layar soal), konsep (materi/Lab), sorot (soal cerita), tantangan — aturan tiap mode dikunci di server */
  mode?: Exclude<ModeAI, 'kesalahan'>;
  /** contoh pertanyaan yang bisa langsung diketuk */
  saran?: string[];
  /** kalimat pembuka dari Kubi */
  sapaan?: string;
}

export default function TanyaKubi({
  konteks, sensor, mode = 'tutor', saran = SARAN_BAWAAN, sapaan = 'Hai! Bagian mana yang membuatmu bingung?',
}: Props) {
  const aktif = useAIAktif();
  const [buka, setBuka] = useState(false);
  const [riwayat, setRiwayat] = useState<PesanChat[]>([]);
  const [isi, setIsi] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const bawahRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ block: 'end' });
  }, [riwayat, memuat]);

  useEffect(() => {
    if (!buka) return;
    inputRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setBuka(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [buka]);

  if (!aktif) return null;

  async function kirim(teks: string) {
    const tanya = bersihkanPertanyaan(teks);
    if (!tanya || memuat) return;
    const baru: PesanChat[] = [...riwayat, { peran: 'siswa', teks: tanya }];
    setRiwayat(baru);
    setIsi('');
    setGalat(null);
    setMemuat(true);
    try {
      const jawab = await tanyaKubi({ mode, konteks, riwayat: baru, sensor });
      setRiwayat([...baru, { peran: 'kubi', teks: jawab }]);
      mainkan('langkah');
    } catch (e) {
      setGalat(e instanceof GalatKubi ? e.message : 'Kubi sedang tidak bisa dihubungi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="tombol tombol-sekunder tombol-tanya"
        onClick={() => {
          mainkan('buka');
          setBuka(true);
        }}
      >
        💬 Tanya Kubi
      </button>

      {/* dirender ke <body> agar selalu menempel di layar, tidak terkurung transform/animasi halaman */}
      {buka && createPortal(
        <div className="lapisan-panduan" onClick={() => setBuka(false)}>
          <div
            className="lembar-panduan lembar-chat"
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-tanya"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lembar-kepala">
              <h2 id="judul-tanya">Tanya Kubi</h2>
              <button type="button" className="tombol-ikon" onClick={() => setBuka(false)} aria-label="Tutup">
                <Ikon nama="tutup" />
              </button>
            </div>
            <p className="catatan">
              Kubi membantu dengan petunjuk, bukan jawaban. Kamu sedang di: <strong>{konteks.langkah}</strong>.
            </p>

            <div className="obrolan" aria-live="polite">
              {riwayat.length === 0 && (
                <div className="gelembung kubi">{sapaan}</div>
              )}
              {riwayat.map((p, i) => (
                <div key={i} className={`gelembung ${p.peran}`}>
                  {p.teks}
                </div>
              ))}
              {memuat && <div className="gelembung kubi memuat">Kubi sedang berpikir…</div>}
              {galat && <div className="gelembung galat" role="alert">{galat}</div>}
              <div ref={bawahRef} />
            </div>

            {riwayat.length === 0 && (
              <div className="saran-tanya">
                {saran.map((s) => (
                  <button key={s} type="button" className="pilihan-item kecil" onClick={() => kirim(s)} disabled={memuat}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              className="form-tanya"
              onSubmit={(e) => {
                e.preventDefault();
                void kirim(isi);
              }}
            >
              <input
                ref={inputRef}
                className="input-teks"
                value={isi}
                maxLength={BATAS_PERTANYAAN}
                placeholder="Tulis pertanyaanmu…"
                aria-label="Pertanyaan untuk Kubi"
                onChange={(e) => setIsi(e.target.value)}
              />
              <button type="submit" className="tombol tombol-utama" disabled={memuat || !isi.trim()}>
                Kirim
              </button>
            </form>
            <p className="catatan kecil">Pertanyaanmu dikirim ke layanan AI tanpa namamu.</p>
          </div>
        </div>
      , document.body)}
    </>
  );
}
