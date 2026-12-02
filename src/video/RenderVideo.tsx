// Satu bingkai video pembelajaran (1280×720) pada waktu t. Dikendalikan oleh video/rekam.mjs lewat
// window.__video.siapkan(...) dan window.__video.atur(t).
import type { ReactNode } from 'react';
import TeksSoal from '../components/ui/TeksSoal';
import Maskot from '../components/ui/Maskot';
import { CONTOH, SEMUA_SOAL } from '../content';
import type { Bangun } from '../engine/tipe';
import type { ModeLabel, Sorot } from '../components/three/KotakBangun';
import Adegan3D from './Adegan3D';
import { lapisPada, posisiPada, tahap } from './linimasa';

export interface Visual {
  jenis: 'judul' | 'bangun' | 'jaring' | 'satuan' | 'lapis' | 'air' | 'langkah' | 'cerita' | 'penutup';
  bangun?: Bangun;
  p?: number;
  l?: number;
  t?: number;
  label?: ModeLabel;
  sorot?: Sorot;
  lapisDari?: number;
  lapisKe?: number;
  airDari?: number;
  airKe?: number;
  tampil?: number;
}

export interface Adegan {
  id: string;
  narasi: string;
  teks: string;
  visual: Visual;
  panel?: { judul?: string; baris?: string[]; rumus?: string[] };
}

export interface Video {
  id: string;
  berkas: string;
  judul: string;
  subjudul: string;
  adegan: Adegan[];
}

const CONTOH_BALOK = CONTOH[0];
const SOAL_CERITA = SEMUA_SOAL.find((s) => s.id === 'm5-03');

function Panel({ panel, muncul }: { panel?: Adegan['panel']; muncul: number }) {
  if (!panel) return null;
  return (
    <div className="v-panel" style={{ opacity: muncul, transform: `translateY(${(1 - muncul) * 16}px)` }}>
      {panel.judul && <h2 className="v-panel-judul">{panel.judul}</h2>}
      {panel.baris && <TeksSoal baris={panel.baris} className="v-panel-baris" />}
      {panel.rumus && <TeksSoal baris={panel.rumus} className="v-rumus" />}
    </div>
  );
}

function Langkah({ tampil }: { tampil: number }) {
  return (
    <div className="v-panel v-langkah">
      <TeksSoal baris={CONTOH_BALOK.soal} className="v-soal" />
      <ol className="v-daftar-langkah">
        {CONTOH_BALOK.langkah.slice(0, tampil).map((l, i) => (
          <li key={i} className={i === tampil - 1 ? 'baru' : ''}>
            <span className="v-langkah-judul">{l.judul}</span>
            <TeksSoal baris={l.isi} />
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function RenderVideo({ video, durasi, waktu }: { video: Video; durasi: number[]; waktu: number }) {
  const pos = posisiPada(waktu, durasi);
  const a = video.adegan[pos.indeks];
  const v = a.visual;
  const u = pos.kemajuan;
  const masuk = tahap(pos.lokal, 0, 0.5); // panel muncul halus di awal adegan

  let isi: ReactNode;
  if (v.jenis === 'judul') {
    isi = (
      <div className="v-judul-layar">
        <Maskot ukuran={190} ekspresi="senang" judul="" />
        <h1 className="v-judul-besar">{video.judul}</h1>
        <p className="v-subjudul">{video.subjudul}</p>
      </div>
    );
  } else if (v.jenis === 'penutup') {
    isi = (
      <div className="v-dua">
        <div className="v-penutup-kiri">
          <Maskot ukuran={210} ekspresi="bangga" judul="" />
          <p className="v-ajakan">Berlatih di <strong>geokubal.github.io</strong></p>
        </div>
        <Panel panel={a.panel} muncul={masuk} />
      </div>
    );
  } else {
    const bangun = v.bangun ?? 'balok';
    const p = v.p ?? 4, l = v.l ?? 3, t = v.t ?? 2;
    let tiga: ReactNode;
    if (v.jenis === 'satuan') {
      tiga = <Adegan3D bangun="kubus" p={1} l={1} t={1} label="nilai" lapis={1} waktu={waktu} skala={2.2} />;
    } else if (v.jenis === 'jaring') {
      tiga = <Adegan3D bangun={bangun} p={p} l={l} t={t} buka={tahap(u, 0.2, 0.7)} waktu={waktu} />;
    } else if (v.jenis === 'lapis') {
      tiga = <Adegan3D bangun={bangun} p={p} l={l} t={t} lapis={lapisPada(u, v.lapisDari ?? 0, v.lapisKe ?? t)} waktu={waktu} />;
    } else if (v.jenis === 'air') {
      const dari = v.airDari ?? 0, ke = v.airKe ?? 0;
      tiga = <Adegan3D bangun={bangun} p={p} l={l} t={t} label={v.label ?? false} air={dari + (ke - dari) * tahap(u, 0.1, 0.6)} waktu={waktu} />;
    } else {
      tiga = <Adegan3D bangun={bangun} p={p} l={l} t={t} label={v.jenis === 'langkah' || v.jenis === 'cerita' ? 'nilai' : (v.label ?? false)} sorot={v.sorot ?? null} waktu={waktu} />;
    }
    let kanan: ReactNode = <Panel panel={a.panel} muncul={masuk} />;
    if (v.jenis === 'langkah') kanan = <Langkah tampil={v.tampil ?? 0} />;
    if (v.jenis === 'cerita' && SOAL_CERITA) {
      kanan = (
        <div className="v-panel">
          <TeksSoal baris={SOAL_CERITA.teks} className="v-soal" />
          <Panel panel={a.panel} muncul={masuk} />
        </div>
      );
    }
    isi = (
      <div className={v.jenis === 'langkah' ? 'v-dua v-dua-lebar' : 'v-dua'}>
        <div className="v-kanvas">{tiga}</div>
        {kanan}
      </div>
    );
  }

  return (
    <div className="v-bingkai">
      <header className="v-kepala">
        <span className="v-logo">Geokubal</span>
        <span className="v-judul-kecil">{video.judul}</span>
      </header>
      <main className="v-isi">{isi}</main>
      <footer className="v-subtitle">{a.teks}</footer>
      <div className="v-progres"><span style={{ width: `${(waktu / pos.total) * 100}%` }} /></div>
    </div>
  );
}
