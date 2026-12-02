import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { mainkan } from '../../audio/suara';
import type { KunciUkuran } from '../../engine/tipe';

/* ---------- Input angka ---------- */
interface InputAngkaProps {
  nilai: string;
  onUbah: (v: string) => void;
  status?: 'benar' | 'salah' | null;
  kunci?: KunciUkuran;
  label: string;
  lebar?: 'kecil' | 'sedang';
  onEnter?: () => void;
  autoFocus?: boolean;
}

export function InputAngka({ nilai, onUbah, status, kunci, label, lebar = 'kecil', onEnter, autoFocus }: InputAngkaProps) {
  return (
    <input
      className={`input-angka ${lebar} ${kunci ? `uk-border-${kunci}` : ''} ${status ?? ''}`}
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={nilai}
      autoFocus={autoFocus}
      onChange={(e) => onUbah(e.target.value.replace(/[^\d.,]/g, ''))}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onEnter?.();
      }}
    />
  );
}

/* ---------- Umpan balik ---------- */
export function Umpan({ jenis, children }: { jenis: 'benar' | 'salah' | 'info'; children: ReactNode }) {
  const ikon = jenis === 'benar' ? '✓' : jenis === 'salah' ? '✕' : 'ℹ';
  return (
    <div className={`umpan umpan-${jenis}`} role={jenis === 'salah' ? 'alert' : 'status'}>
      <span className="umpan-ikon" aria-hidden>{ikon}</span>
      <span>{children}</span>
    </div>
  );
}

/* ---------- Petunjuk bertingkat ---------- */
export function Petunjuk({ daftar, onPakai }: { daftar: string[]; onPakai?: (n: number) => void }) {
  const [terbuka, setTerbuka] = useState(0);
  return (
    <div className="petunjuk">
      {daftar.slice(0, terbuka).map((p, i) => (
        <div key={i} className="petunjuk-isi">
          <strong>Petunjuk {i + 1}:</strong> {p}
        </div>
      ))}
      {terbuka < daftar.length && (
        <button
          type="button"
          className="tombol tombol-sekunder"
          onClick={() => {
            mainkan('buka');
            setTerbuka(terbuka + 1);
            onPakai?.(terbuka + 1);
          }}
        >
          💡 Petunjuk ({terbuka + 1}/{daftar.length})
        </button>
      )}
    </div>
  );
}

/* ---------- Pilihan ganda ---------- */
export function Pilihan({
  opsi, dipilih, onPilih, salah,
}: { opsi: ReactNode[]; dipilih: number | null; onPilih: (i: number) => void; salah?: number | null }) {
  return (
    <div className="pilihan" role="radiogroup">
      {opsi.map((o, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={dipilih === i}
          className={`pilihan-item ${dipilih === i ? 'dipilih' : ''} ${salah === i ? 'salah' : ''}`}
          onClick={() => onPilih(i)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------- Kerangka halaman ---------- */
export function Halaman({
  judul, kembali = '/', kembaliLabel = 'Kembali', kanan, children, lebar,
}: { judul: string; kembali?: string; kembaliLabel?: string; kanan?: ReactNode; children: ReactNode; lebar?: boolean }) {
  return (
    <div className={`halaman ${lebar ? 'halaman-lebar' : ''}`}>
      <header className="kepala">
        <Link to={kembali} className="tombol-kembali" aria-label={kembaliLabel}>
          ←
        </Link>
        <h1>{judul}</h1>
        <div className="kepala-kanan">{kanan}</div>
      </header>
      <main>{children}</main>
    </div>
  );
}

/* ---------- Titik progres ---------- */
export function TitikProgres({ total, posisi }: { total: number; posisi: number }) {
  return (
    <span className="titik-progres" aria-label={`Soal ${posisi + 1} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < posisi ? 'selesai' : i === posisi ? 'aktif' : ''} />
      ))}
      <span className="titik-teks">{Math.min(posisi + 1, total)}/{total}</span>
    </span>
  );
}

/* ---------- Slider ukuran ---------- */
export function SliderUkur({
  kunci, label, nilai, onUbah, min = 1, max = 12, satuan = 'cm',
}: { kunci: KunciUkuran; label: string; nilai: number; onUbah: (n: number) => void; min?: number; max?: number; satuan?: string }) {
  return (
    <label className="slider-ukur">
      <span className="slider-label">
        <span className={`uk uk-${kunci}`}>{kunci}</span> {label}: <strong>{nilai} {satuan}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={nilai}
        onChange={(e) => {
          mainkan('geser');
          onUbah(Number(e.target.value));
        }}
        className={`slider uk-accent-${kunci}`}
      />
    </label>
  );
}
