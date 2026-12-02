// Efek suara disintesis dengan Web Audio — tanpa file audio (ringan & jalan luring).
// Suara salah dibuat lembut (bukan bunyi "buzzer") agar tidak terasa menyalahkan.
import { useProgres } from '../store/progres';

export type NamaSuara = 'ketuk' | 'benar' | 'salah' | 'langkah' | 'bintang' | 'selesai' | 'lencana' | 'geser' | 'buka';

type Gelombang = OscillatorType;

let ctx: AudioContext | null = null;
let terakhirGeser = 0;

function aktif(): boolean {
  try {
    return useProgres.getState().pengaturan.suara !== false;
  } catch {
    return true;
  }
}

/** AudioContext bersama untuk efek suara & musik latar. */
export function konteks(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** iOS/Android hanya mengizinkan suara setelah sentuhan pertama: panggil saat pointerdown pertama. */
export function bukaKunciAudio() {
  const c = konteks();
  if (!c) return;
  const buf = c.createBuffer(1, 1, 22050);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.connect(c.destination);
  src.start(0);
}

function nada(c: AudioContext, frek: number, mulai: number, durasi: number, vol = 0.12, tipe: Gelombang = 'triangle', frekAkhir?: number) {
  const t0 = c.currentTime + mulai;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = tipe;
  osc.frequency.setValueAtTime(frek, t0);
  if (frekAkhir) osc.frequency.exponentialRampToValueAtTime(frekAkhir, t0 + durasi);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durasi);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + durasi + 0.02);
}

function getar(pola: number | number[]) {
  try {
    navigator.vibrate?.(pola);
  } catch {
    /* tidak didukung (mis. iPhone) */
  }
}

const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568;

export function mainkan(nama: NamaSuara, opsi: { ke?: number } = {}) {
  if (!aktif()) return;
  const c = konteks();
  if (!c) return;
  switch (nama) {
    case 'ketuk':
      nada(c, 660, 0, 0.05, 0.05, 'sine');
      break;
    case 'geser': {
      const now = performance.now();
      if (now - terakhirGeser < 45) return;
      terakhirGeser = now;
      nada(c, 1200, 0, 0.025, 0.035, 'square');
      break;
    }
    case 'langkah':
      nada(c, G5, 0, 0.09, 0.09);
      nada(c, C6, 0.07, 0.12, 0.09);
      break;
    case 'benar':
      nada(c, C6, 0, 0.1, 0.12);
      nada(c, E6, 0.09, 0.1, 0.12);
      nada(c, G6, 0.18, 0.22, 0.12);
      getar(15);
      break;
    case 'salah':
      nada(c, 392, 0, 0.14, 0.09, 'sine');
      nada(c, 311, 0.12, 0.22, 0.09, 'sine');
      getar([25, 40, 25]);
      break;
    case 'bintang': {
      const f = [E6, G6, 2093][Math.min(opsi.ke ?? 0, 2)];
      nada(c, f, 0, 0.18, 0.1, 'sine');
      nada(c, f * 1.5, 0.04, 0.16, 0.05, 'sine');
      break;
    }
    case 'selesai':
      [C5, E5, G5, C6].forEach((f, i) => nada(c, f, i * 0.11, 0.18, 0.12));
      nada(c, E6, 0.46, 0.45, 0.1);
      nada(c, C6, 0.46, 0.45, 0.08);
      getar([20, 60, 20]);
      break;
    case 'lencana':
      [G5, C6, E6, G6].forEach((f, i) => nada(c, f, i * 0.07, 0.14, 0.08, 'sine'));
      nada(c, 2093, 0.3, 0.5, 0.06, 'sine');
      break;
    case 'buka':
      nada(c, 330, 0, 0.35, 0.06, 'sine', 660);
      break;
  }
}
