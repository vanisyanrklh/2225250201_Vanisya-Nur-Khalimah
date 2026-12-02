// Titik masuk halaman perekam video (video.html). Tidak termasuk aplikasi siswa.
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/cinzel-decorative/latin-700.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import '../styles/tokens.css';
import '../styles/global.css';
import './video.css';
import daftarVideo from '../content/video.json';
import RenderVideo, { type Video } from './RenderVideo';
import { perkiraanDurasi, posisiPada } from './linimasa';

const VIDEO = daftarVideo as unknown as Video[];

interface Keadaan {
  video: Video;
  durasi: number[];
  waktu: number;
}

let atur: (k: Keadaan) => void = () => {};

function Aplikasi() {
  const awal = new URLSearchParams(location.search);
  const v = VIDEO.find((x) => x.id === awal.get('v')) ?? VIDEO[0];
  const [k, setK] = useState<Keadaan>({ video: v, durasi: v.adegan.map((a) => perkiraanDurasi(a.narasi)), waktu: Number(awal.get('t') ?? 1) });
  atur = setK;
  return <RenderVideo video={k.video} durasi={k.durasi} waktu={k.waktu} />;
}

const duaBingkai = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
let sekarang: Keadaan | null = null;

declare global {
  interface Window {
    __video: {
      daftar: { id: string; berkas: string; adegan: { id: string; narasi: string }[] }[];
      siapkan: (id: string, durasi?: number[]) => Promise<{ total: number }>;
      atur: (t: number) => Promise<void>;
    };
  }
}

window.__video = {
  daftar: VIDEO.map((v) => ({ id: v.id, berkas: v.berkas, adegan: v.adegan.map((a) => ({ id: a.id, narasi: a.narasi })) })),
  async siapkan(id, durasi) {
    const video = VIDEO.find((x) => x.id === id);
    if (!video) throw new Error(`video ${id} tidak ada`);
    const d = durasi ?? video.adegan.map((a) => perkiraanDurasi(a.narasi));
    sekarang = { video, durasi: d, waktu: 0 };
    flushSync(() => atur(sekarang!));
    await document.fonts.ready;
    await duaBingkai();
    return { total: posisiPada(0, d).total };
  },
  async atur(t) {
    if (!sekarang) throw new Error('panggil siapkan() dulu');
    sekarang = { ...sekarang, waktu: t };
    flushSync(() => atur(sekarang!));
    await duaBingkai();
  },
};

document.documentElement.dataset.gerak = 'kurang'; // matikan animasi CSS; gerakan dikendalikan waktu
createRoot(document.getElementById('root')!).render(<Aplikasi />);
