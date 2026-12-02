// Pengerjaan soal dengan pola baku: Diketahui → Ditanya → Rumus → Substitusi → Hitung → Simpulkan → Cek.
// Bantuan memudar sesuai level (docs/03 bagian 5–6).
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { mainkan } from '../audio/suara';
import { angkaTerlarang, teksSoalPolos, type KonteksSoal } from '../engine/ai';
import { diagnosis } from '../engine/diagnosis';
import { xpUntukSoal } from '../engine/gamifikasi';
import { langkahMulai } from '../engine/fading';
import { acakTetap, cekDiketahui, cekSubstitusi, langkahHitung } from '../engine/penilaian';
import { petunjukUntuk } from '../engine/petunjuk';
import type { HasilSoal, JenisSatuan, KunciUkuran, LevelBantuan, Soal } from '../engine/tipe';
import { bacaAngka, faktorSubstitusi, formatAngka, jawabanSoal, keLiter, kunciUkuran } from '../engine/volume';
import PenjelasanKubi from './PenjelasanKubi';
import TanyaKubi from './TanyaKubi';
import { InputAngka, Petunjuk, Pilihan, Umpan } from './ui/Dasar';
import { Ukur } from './ui/TeksSoal';

const NAMA: Record<KunciUkuran, string> = { s: 'sisi', p: 'panjang', l: 'lebar', t: 'tinggi' };
const JUDUL = ['Diketahui', 'Ditanya', 'Rumus', 'Substitusi', 'Hitung', 'Simpulkan'];

interface Props {
  soal: Soal;
  level: LevelBantuan;
  /** true bila "Diketahui" sudah diisi lewat Alat Sorot soal cerita */
  diketahuiSudah?: boolean;
  kesalahanAwal?: number;
  onSelesai: (h: HasilSoal) => void;
}

function RumusDasar({ soal }: { soal: Soal }) {
  return soal.bangun === 'kubus' ? (
    <>V = <Ukur k="s">s</Ukur> × <Ukur k="s">s</Ukur> × <Ukur k="s">s</Ukur></>
  ) : (
    <>V = <Ukur k="p">p</Ukur> × <Ukur k="l">l</Ukur> × <Ukur k="t">t</Ukur></>
  );
}

export default function LangkahSolver({ soal, level, diketahuiSudah = false, kesalahanAwal = 0, onSelesai }: Props) {
  const mulai = langkahMulai(level, diketahuiSudah);
  const [aktif, setAktif] = useState(mulai);
  const [kesalahan, setKesalahan] = useState(kesalahanAwal);
  const [petunjukDipakai, setPetunjukDipakai] = useState(0);
  const [umpan, setUmpan] = useState<{ jenis: 'benar' | 'salah'; teks: string } | null>(null);
  const waktuMulai = useRef(Date.now());

  const kunci = kunciUkuran(soal.bangun);
  const faktor = faktorSubstitusi(soal.bangun, soal.ukuran);
  const hitung = useMemo(() => langkahHitung(soal), [soal]);
  const u = soal.satuan;
  const pec = soal.pecahan;
  const jawaban = jawabanSoal(soal);

  // isian per langkah
  const [isiDiketahui, setIsiDiketahui] = useState<Record<string, string>>({});
  const [salahDiketahui, setSalahDiketahui] = useState<KunciUkuran[]>([]);
  const [pilihDitanya, setPilihDitanya] = useState<number | null>(null);
  const [pilihRumus, setPilihRumus] = useState<number | null>(null);
  const [salahPilih, setSalahPilih] = useState<number | null>(null);
  const [isiSub, setIsiSub] = useState<string[]>(['', '', '']);
  const [salahSub, setSalahSub] = useState<number[]>([]);
  const [subHitung, setSubHitung] = useState(0);
  const [isiHitung, setIsiHitung] = useState('');
  const [isiAkhir, setIsiAkhir] = useState('');
  const [satuanAkhir, setSatuanAkhir] = useState<JenisSatuan | null>(null);
  const [statusInput, setStatusInput] = useState<'salah' | null>(null);
  /** salah berturut-turut di langkah ini (≥ 2 → boleh minta penjelasan Kubi/AI) */
  const [salahDiLangkah, setSalahDiLangkah] = useState(0);
  const sensor = useMemo(() => angkaTerlarang(soal), [soal]);

  const teksPecahan = pec ? ` (${pec.pembilang}/${pec.penyebut} bagian)` : '';

  const opsiDitanya = useMemo(
    () =>
      acakTetap(
        [
          { teks: `Volume ${soal.benda}${teksPecahan}`, benar: true },
          { teks: `Luas permukaan ${soal.benda}`, benar: false },
          { teks: `Panjang semua rusuk ${soal.benda}`, benar: false },
        ],
        soal.id + 'tanya',
      ),
    [soal, teksPecahan],
  );

  const opsiRumus = useMemo(() => {
    const daftar: { isi: ReactNode; teks: string; benar: boolean }[] =
      soal.bangun === 'kubus'
        ? [
            { isi: <RumusDasar soal={soal} />, teks: 'V = s × s × s', benar: true },
            { isi: <>V = <Ukur k="s">s</Ukur> × 3</>, teks: 'V = s × 3', benar: false },
            { isi: <>L = 6 × <Ukur k="s">s</Ukur> × <Ukur k="s">s</Ukur></>, teks: 'L = 6 × s × s', benar: false },
          ]
        : [
            { isi: <RumusDasar soal={soal} />, teks: 'V = p × l × t', benar: true },
            { isi: <>V = <Ukur k="p">p</Ukur> + <Ukur k="l">l</Ukur> + <Ukur k="t">t</Ukur></>, teks: 'V = p + l + t', benar: false },
            { isi: <>L = 2 × (pl + pt + lt)</>, teks: 'L = 2 × (pl + pt + lt)', benar: false },
          ];
    return acakTetap(daftar, soal.id + 'rumus');
  }, [soal]);

  function salah(teks: string) {
    mainkan('salah');
    setKesalahan((k) => k + 1);
    setSalahDiLangkah((n) => n + 1);
    setUmpan({ jenis: 'salah', teks });
  }

  function maju() {
    // langkah terakhir (Simpulkan) benar → bunyi "benar"; langkah lain → bunyi "langkah"
    mainkan(aktif >= 5 ? 'benar' : 'langkah');
    setUmpan(null);
    setSalahPilih(null);
    setStatusInput(null);
    setSalahDiLangkah(0);
    setAktif((a) => a + 1);
  }

  /* ---------- pemeriksa tiap langkah ---------- */
  function cekLangkah() {
    switch (aktif) {
      case 0: {
        const isian = Object.fromEntries(kunci.map((k) => [k, bacaAngka(isiDiketahui[k] ?? '')]));
        const s = cekDiketahui(soal, isian);
        setSalahDiketahui(s);
        if (s.length) return salah(`Cek lagi nilai ${s.map((k) => `${k} (${NAMA[k]})`).join(', ')} di soal.`);
        return maju();
      }
      case 1: {
        if (pilihDitanya === null) return setUmpan({ jenis: 'salah', teks: 'Pilih salah satu dulu, ya.' });
        if (!opsiDitanya[pilihDitanya].benar) {
          setSalahPilih(pilihDitanya);
          return salah('Baca lagi kalimat pertanyaannya. Apa yang ditanyakan?');
        }
        return maju();
      }
      case 2: {
        if (pilihRumus === null) return setUmpan({ jenis: 'salah', teks: 'Pilih salah satu rumus dulu, ya.' });
        if (!opsiRumus[pilihRumus].benar) {
          setSalahPilih(pilihRumus);
          return salah(
            soal.bangun === 'kubus'
              ? 'Volume kubus = sisi dikali sisi dikali sisi.'
              : 'Volume balok = panjang dikali lebar dikali tinggi.',
          );
        }
        return maju();
      }
      case 3: {
        const s = cekSubstitusi(soal, isiSub.map(bacaAngka));
        setSalahSub(s);
        if (s.length) return salah('Angka di kotak merah belum sesuai. Samakan warnanya dengan ukuran di soal.');
        return maju();
      }
      case 4: {
        const l = hitung[subHitung];
        if (bacaAngka(isiHitung) !== l.hasil) {
          setStatusInput('salah');
          return salah(`Belum tepat. Hitung lagi ${formatAngka(l.a)} ${l.op} ${formatAngka(l.b)} pelan-pelan.`);
        }
        setStatusInput(null);
        setUmpan(null);
        setIsiHitung('');
        if (subHitung + 1 < hitung.length) {
          mainkan('langkah');
          setSalahDiLangkah(0);
          return setSubHitung(subHitung + 1);
        }
        return maju();
      }
      case 5: {
        const d = diagnosis(soal, bacaAngka(isiAkhir), satuanAkhir);
        if (d.kode === 'KOSONG') return setUmpan({ jenis: 'salah', teks: d.pesan });
        if (satuanAkhir === null) return setUmpan({ jenis: 'salah', teks: 'Pilih satuannya dulu, ya.' });
        if (d.kode !== 'BENAR') {
          setStatusInput('salah');
          return salah(d.pesan);
        }
        return maju();
      }
    }
  }

  function selesai() {
    onSelesai({
      benar: kesalahan === 0,
      kesalahan,
      petunjukDipakai,
      waktuDetik: Math.round((Date.now() - waktuMulai.current) / 1000),
    });
  }

  /* ---------- ringkasan langkah yang sudah selesai / diisi aplikasi ---------- */
  function ringkasan(i: number): ReactNode {
    switch (i) {
      case 0:
        return kunci.map((k, j) => (
          <span key={k}>
            {j > 0 && ', '}
            <Ukur k={k}>{k}</Ukur> = <Ukur k={k}>{formatAngka(soal.ukuran[k] ?? 0)}</Ukur> {u}
          </span>
        ));
      case 1:
        return `Volume ${soal.benda}${teksPecahan}`;
      case 2:
        return (
          <>
            <RumusDasar soal={soal} />
            {pec && <> → lalu × {pec.pembilang}/{pec.penyebut}</>}
          </>
        );
      case 3:
        return (
          <>
            V = {faktor.map((f, j) => (
              <span key={j}>
                {j > 0 && ' × '}
                <Ukur k={f.kunci}>{formatAngka(f.nilai)}</Ukur>
              </span>
            ))}
          </>
        );
      case 4:
        return hitung.map((h, j) => (
          <span key={j} className="baris-hitung">
            {formatAngka(h.a)} {h.op} {formatAngka(h.b)} = <strong>{formatAngka(h.hasil)}</strong>
          </span>
        ));
      case 5:
        return (
          <>
            Jadi, volume {soal.benda} adalah <strong>{formatAngka(jawaban)} {u}³</strong>.
          </>
        );
    }
  }

  /* ---------- tampilan langkah aktif ---------- */
  function langkahAktif(): ReactNode {
    switch (aktif) {
      case 0:
        return (
          <div className="baris-isian">
            {kunci.map((k, j) => (
              <label key={k} className="isian-ukur">
                <Ukur k={k}>{k}</Ukur> ({NAMA[k]}) =
                <InputAngka
                  label={`${NAMA[k]}`}
                  kunci={k}
                  nilai={isiDiketahui[k] ?? ''}
                  status={salahDiketahui.includes(k) ? 'salah' : null}
                  onUbah={(v) => setIsiDiketahui({ ...isiDiketahui, [k]: v })}
                  onEnter={cekLangkah}
                  autoFocus={j === 0}
                />
                {u}
              </label>
            ))}
          </div>
        );
      case 1:
        return (
          <Pilihan
            opsi={opsiDitanya.map((o) => o.teks)}
            dipilih={pilihDitanya}
            salah={salahPilih}
            onPilih={(i) => { setPilihDitanya(i); setSalahPilih(null); }}
          />
        );
      case 2:
        return (
          <Pilihan
            opsi={opsiRumus.map((o) => o.isi)}
            dipilih={pilihRumus}
            salah={salahPilih}
            onPilih={(i) => { setPilihRumus(i); setSalahPilih(null); }}
          />
        );
      case 3:
        return (
          <div className="baris-isian rumus-besar">
            V =
            {faktor.map((f, j) => (
              <span key={j} className="isian-sub">
                {j > 0 && <span className="op">×</span>}
                <InputAngka
                  label={`Kotak ${j + 1}: ${NAMA[f.kunci]}`}
                  kunci={f.kunci}
                  nilai={isiSub[j]}
                  status={salahSub.includes(j) ? 'salah' : null}
                  onUbah={(v) => setIsiSub(isiSub.map((x, i) => (i === j ? v : x)))}
                  onEnter={cekLangkah}
                  autoFocus={j === 0}
                />
              </span>
            ))}
          </div>
        );
      case 4: {
        const l = hitung[subHitung];
        return (
          <div>
            {hitung.slice(0, subHitung).map((h, j) => (
              <p key={j} className="hitung-selesai">
                ✓ {formatAngka(h.a)} {h.op} {formatAngka(h.b)} = <strong>{formatAngka(h.hasil)}</strong>
              </p>
            ))}
            {pec && subHitung >= 2 && (
              <p className="catatan">
                Volume penuh sudah ketemu. Sekarang ambil {pec.pembilang}/{pec.penyebut} bagiannya
                {pec.pembilang !== 1 ? `: kali ${pec.pembilang}, lalu bagi ${pec.penyebut}.` : `: bagi ${pec.penyebut}.`}
              </p>
            )}
            <div className="baris-isian rumus-besar">
              {formatAngka(l.a)} {l.op} {formatAngka(l.b)} =
              <InputAngka
                key={subHitung}
                label={`Hasil ${l.a} ${l.op} ${l.b}`}
                lebar="sedang"
                nilai={isiHitung}
                status={statusInput}
                onUbah={setIsiHitung}
                onEnter={cekLangkah}
                autoFocus
              />
            </div>
          </div>
        );
      }
      case 5:
        return (
          <div>
            <div className="baris-isian">
              Jadi, volume {soal.benda} adalah
              <InputAngka
                label="Jawaban akhir"
                lebar="sedang"
                nilai={isiAkhir}
                status={statusInput}
                onUbah={setIsiAkhir}
                onEnter={cekLangkah}
                autoFocus
              />
            </div>
            <div className="pilih-satuan" role="radiogroup" aria-label="Satuan">
              {(['panjang', 'luas', 'volume'] as JenisSatuan[]).map((j) => (
                <button
                  key={j}
                  type="button"
                  role="radio"
                  aria-checked={satuanAkhir === j}
                  className={`pilihan-item kecil ${satuanAkhir === j ? 'dipilih' : ''}`}
                  onClick={() => setSatuanAkhir(j)}
                >
                  {u}{j === 'luas' ? '²' : j === 'volume' ? '³' : ''}
                </button>
              ))}
            </div>
          </div>
        );
    }
  }

  /* ---------- langkah 7: cek ulang ---------- */
  if (aktif >= 6) {
    const liter = keLiter(jawaban, u);
    return (
      <div className="solver">
        <ol className="langkah-ringkas">
          {JUDUL.map((j, i) => (
            <li key={i}><span className="langkah-judul">{j}</span> {ringkasan(i)}</li>
          ))}
        </ol>
        <span className="xp-pop" aria-label={`Dapat ${xpUntukSoal({ benar: kesalahan === 0, petunjukDipakai })} XP`}>
          +{xpUntukSoal({ benar: kesalahan === 0, petunjukDipakai })} XP
        </span>
        <Umpan jenis="benar">
          Benar! {formatAngka(jawaban)} {u}³
          {liter >= 1 && Number.isInteger(liter * 100) && <> = {formatAngka(liter)} liter</>}.
        </Umpan>
        <h3 className="sub-judul">Cek ulang</h3>
        <table className="tabel-cek">
          <thead>
            <tr><th>Ukuran</th><th>Di soal</th><th>Kamu pakai</th><th></th></tr>
          </thead>
          <tbody>
            {kunci.map((k) => (
              <tr key={k}>
                <td><Ukur k={k}>{k}</Ukur> {NAMA[k]}</td>
                <td>{formatAngka(soal.ukuran[k] ?? 0)} {u}</td>
                <td>{formatAngka(soal.ukuran[k] ?? 0)} {u}</td>
                <td aria-label="sesuai">✓</td>
              </tr>
            ))}
            <tr>
              <td>Satuan</td><td colSpan={2}>kubik ({u}³)</td><td aria-label="sesuai">✓</td>
            </tr>
          </tbody>
        </table>
        <div className="aksi">
          <button type="button" className="tombol tombol-utama" onClick={selesai} autoFocus>
            Lanjut ▶
          </button>
        </div>
      </div>
    );
  }

  /* ---------- konteks untuk Kubi (AI): teks soal, langkah, isian siswa — tanpa data pribadi ---------- */
  function isianSekarang(): string {
    switch (aktif) {
      case 0:
        return kunci.map((k) => `${k} = ${isiDiketahui[k] || '(kosong)'}`).join(', ');
      case 1:
        return pilihDitanya === null ? '(belum memilih)' : opsiDitanya[pilihDitanya].teks;
      case 2:
        return pilihRumus === null ? '(belum memilih)' : opsiRumus[pilihRumus].teks;
      case 3:
        return `V = ${isiSub.map((x) => x || '?').join(' × ')}`;
      case 4: {
        const l = hitung[subHitung];
        return `${formatAngka(l.a)} ${l.op} ${formatAngka(l.b)} = ${isiHitung || '?'}`;
      }
      case 5:
        return `${isiAkhir || '?'} ${satuanAkhir === 'volume' ? `${u}³` : satuanAkhir === 'luas' ? `${u}²` : satuanAkhir ? u : ''}`.trim();
      default:
        return '';
    }
  }
  const namaLangkah =
    aktif === 4 && hitung[subHitung]
      ? `Hitung (${formatAngka(hitung[subHitung].a)} ${hitung[subHitung].op} ${formatAngka(hitung[subHitung].b)})`
      : JUDUL[Math.min(aktif, JUDUL.length - 1)];
  const konteksAI: KonteksSoal = {
    soal: teksSoalPolos(soal.teks),
    langkah: namaLangkah,
    isianSiswa: isianSekarang(),
    umpanAplikasi: umpan?.jenis === 'salah' ? umpan.teks : undefined,
  };

  return (
    <div className="solver">
      {aktif > 0 && (
        <ol className="langkah-ringkas">
          {JUDUL.slice(0, aktif).map((j, i) => (
            <li key={i} className={i < mulai ? 'diisi-aplikasi' : ''}>
              <span className="langkah-judul">{j}</span> {ringkasan(i)}
            </li>
          ))}
        </ol>
      )}

      <section className="langkah-aktif" aria-live="polite">
        <h3 className="sub-judul">
          Langkah {aktif + 1}: {JUDUL[aktif]}
        </h3>
        {langkahAktif()}
      </section>

      {umpan && <Umpan jenis={umpan.jenis}>{umpan.teks}</Umpan>}
      {salahDiLangkah >= 2 && <PenjelasanKubi key={`${aktif}-${subHitung}`} konteks={konteksAI} sensor={sensor} />}

      <div className="aksi">
        <Petunjuk
          key={soal.id}
          daftar={petunjukUntuk(soal)}
          onPakai={(n) => setPetunjukDipakai(n)}
        />
        <TanyaKubi key={`tanya-${soal.id}`} konteks={konteksAI} sensor={sensor} />
        <button type="button" className="tombol tombol-utama" onClick={cekLangkah}>
          Cek ▶
        </button>
      </div>
    </div>
  );
}
