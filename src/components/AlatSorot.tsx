// Alat Soal Cerita (F-08): ketuk kolom ukuran, lalu ketuk angka yang sesuai di soal.
import { useState } from 'react';
import { mainkan } from '../audio/suara';
import { angkaDiSoal, teksSoalPolos } from '../engine/ai';
import type { KunciUkuran, Soal } from '../engine/tipe';
import { formatAngka, kunciUkuran } from '../engine/volume';
import TanyaKubi from './TanyaKubi';
import { Umpan } from './ui/Dasar';
import TeksSoal, { Ukur } from './ui/TeksSoal';

const NAMA: Record<KunciUkuran, string> = { s: 'sisi', p: 'panjang', l: 'lebar', t: 'tinggi' };

interface Props {
  soal: Soal;
  onSelesai: (kesalahan: number) => void;
}

export default function AlatSorot({ soal, onSelesai }: Props) {
  const kunci = kunciUkuran(soal.bangun);
  const [aktif, setAktif] = useState<KunciUkuran>(kunci[0]);
  const [terisi, setTerisi] = useState<Partial<Record<KunciUkuran, number>>>({});
  const [terpasang, setTerpasang] = useState<Record<string, KunciUkuran>>({});
  const [kesalahan, setKesalahan] = useState(0);
  const [umpan, setUmpan] = useState<{ jenis: 'benar' | 'salah'; teks: string } | null>(null);
  const [bantuSorot, setBantuSorot] = useState(false);

  const lengkap = kunci.every((k) => terisi[k] !== undefined);
  // baris yang memuat ukuran aktif (bantuan bila siswa kesulitan)
  const barisAktif = soal.teks.findIndex((b) => b.includes(`{${aktif}:`));

  function pilih(id: string, k: KunciUkuran, nilai: number) {
    if (lengkap) return;
    if (k !== aktif) {
      mainkan('salah');
      setKesalahan((x) => x + 1);
      setBantuSorot(true);
      setUmpan({
        jenis: 'salah',
        teks: `Angka ${formatAngka(nilai)} bukan ${NAMA[aktif]}. Baca lagi kalimat yang disorot.`,
      });
      return;
    }
    const baru = { ...terisi, [k]: nilai };
    setTerisi(baru);
    setTerpasang({ ...terpasang, [id]: k });
    setBantuSorot(false);
    setUmpan({ jenis: 'benar', teks: `Tepat! ${NAMA[k]} = ${formatAngka(nilai)} ${soal.satuan}.` });
    const berikut = kunci.find((x) => baru[x] === undefined);
    mainkan(berikut ? 'langkah' : 'benar');
    if (berikut) setAktif(berikut);
  }

  return (
    <div className="alat-sorot">
      <p className="instruksi">
        Ketuk angka di soal yang menunjukkan <Ukur k={aktif}>{NAMA[aktif]}</Ukur>.
      </p>
      <TeksSoal
        baris={soal.teks}
        mode="sorot"
        terpasang={terpasang}
        onPilih={pilih}
        barisDisorot={bantuSorot && !lengkap ? barisAktif : null}
        className="kartu"
      />

      <div className="slot-diketahui" aria-label="Diketahui">
        <span className="langkah-judul">Diketahui</span>
        {kunci.map((k) => (
          <button
            key={k}
            type="button"
            className={`slot uk-border-${k} ${aktif === k && !lengkap ? 'aktif' : ''}`}
            onClick={() => terisi[k] === undefined && setAktif(k)}
            aria-pressed={aktif === k}
          >
            <Ukur k={k}>{k}</Ukur> = {terisi[k] !== undefined ? <strong>{formatAngka(terisi[k]!)}</strong> : '…'}
          </button>
        ))}
      </div>

      {umpan && <Umpan jenis={umpan.jenis}>{umpan.teks}</Umpan>}

      {!lengkap && (
        <div className="aksi kiri">
          {/* Kubi tidak boleh menyebut angka: aturan "sorot" di server + semua angka soal disensor di sini */}
          <TanyaKubi
            key={`sorot-${soal.id}`}
            mode="sorot"
            konteks={{
              soal: teksSoalPolos(soal.teks),
              langkah: `Membaca soal – mencari ${NAMA[aktif]}`,
              isianSiswa: `Sudah ditemukan: ${kunci.filter((k) => terisi[k] !== undefined).map((k) => NAMA[k]).join(', ') || 'belum ada'}`,
            }}
            sensor={angkaDiSoal(soal)}
            saran={[`Kata apa yang menunjukkan ${NAMA[aktif]}?`, 'Bagaimana cara membaca soal cerita?', 'Aku bingung dengan kalimatnya']}
            sapaan="Hai! Aku bantu kamu membaca soal ceritanya, ya. Bagian mana yang membingungkan?"
          />
        </div>
      )}

      {lengkap && (
        <div className="aksi">
          <span />
          <button type="button" className="tombol tombol-utama" onClick={() => onSelesai(kesalahan)} autoFocus>
            Lanjut menghitung ▶
          </button>
        </div>
      )}
    </div>
  );
}
