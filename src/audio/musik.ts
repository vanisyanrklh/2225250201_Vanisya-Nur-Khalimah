// Musik latar Geokubal — lagu "sihir" ceria karya asli, disintesis dengan Web Audio
// (tanpa file, jalan luring, ±0 KB). Hanya diputar di zona main; diam di layar belajar
// agar tidak menambah beban kognitif (lihat engine/zona.ts dan docs/05-UI-UX.md).
import { konteks } from './suara';

const TEMPO = 128; // ketukan per menit
const KETUKAN = 60 / TEMPO;
const BIRAMA = KETUKAN * 4;
const VOLUME = 0.55;

type Akord = { akar: number; minor: boolean };
const Dm: Akord = { akar: 62, minor: true };
const Bb: Akord = { akar: 58, minor: false };
const Gm: Akord = { akar: 55, minor: true };
const A: Akord = { akar: 57, minor: false };
const F: Akord = { akar: 65, minor: false };

/** Dua akord per birama (setengah birama masing-masing), 8 birama berulang. */
const AKORD: [Akord, Akord][] = [[Dm, Dm], [Bb, Bb], [Gm, Gm], [A, A], [Dm, Dm], [F, F], [Gm, Gm], [Dm, A]];

/** Melodi: [ketukan mulai, nada MIDI, lama dalam ketukan] per birama. */
const MELODI: [number, number, number][][] = [
  [[0, 69, 0.5], [0.5, 74, 0.5], [1, 77, 1], [2, 76, 0.5], [2.5, 74, 0.5], [3, 81, 1]],
  [[0, 77, 0.5], [0.5, 76, 0.5], [1, 74, 1], [2, 77, 0.5], [2.5, 74, 0.5], [3, 70, 1]],
  [[0, 67, 0.5], [0.5, 70, 0.5], [1, 74, 1], [2, 72, 0.5], [2.5, 70, 0.5], [3, 74, 0.5], [3.5, 76, 0.5]],
  [[0, 73, 1.5], [1.5, 76, 0.5], [2, 81, 1], [3, 79, 0.5], [3.5, 76, 0.5]],
  [[0, 77, 0.5], [0.5, 81, 0.5], [1, 86, 1], [2, 81, 0.5], [2.5, 77, 0.5], [3, 74, 1]],
  [[0, 72, 0.5], [0.5, 77, 0.5], [1, 81, 1], [2, 79, 0.5], [2.5, 77, 0.5], [3, 72, 1]],
  [[0, 70, 0.5], [0.5, 74, 0.5], [1, 79, 0.5], [1.5, 77, 0.5], [2, 76, 0.5], [2.5, 74, 0.5], [3, 73, 0.5], [3.5, 76, 0.5]],
  [[0, 74, 2], [2, 69, 0.5], [2.5, 73, 0.5], [3, 76, 0.5], [3.5, 69, 0.5]],
];

const frek = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const nadaAkord = (a: Akord) => [a.akar, a.akar + (a.minor ? 3 : 4), a.akar + 7];

let ctxMusik: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let pewaktu: ReturnType<typeof setInterval> | null = null;
let birama = 0;
let putaran = 0;
let waktuBerikut = 0;
let diinginkan = false;

function nadaLonceng(c: AudioContext, tujuan: AudioNode, f: number, t: number, lama: number, vol: number) {
  // suara mirip celesta: nada dasar + harmonik ke-2 yang cepat meredup
  ([[1, vol, lama + 0.35], [2, vol * 0.35, lama * 0.6], [3, vol * 0.12, lama * 0.4]] as const).forEach(([kali, v, d]) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * kali, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(tujuan);
    o.start(t);
    o.stop(t + d + 0.05);
  });
}

function nadaPetik(c: AudioContext, tujuan: AudioNode, f: number, t: number, vol: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + KETUKAN * 0.8);
  o.connect(g).connect(tujuan);
  o.start(t);
  o.stop(t + KETUKAN);
}

function bunyiDesis(c: AudioContext, tujuan: AudioNode, t: number, lama: number, vol: number, frekFilter: number, jenis: BiquadFilterType) {
  if (!noise) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = noise;
  filter.type = jenis;
  filter.frequency.value = frekFilter;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  src.connect(filter).connect(g).connect(tujuan);
  src.start(t);
  src.stop(t + lama + 0.02);
}

function dentum(c: AudioContext, tujuan: AudioNode, t: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(48, t + 0.14);
  g.gain.setValueAtTime(0.28, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(tujuan);
  o.start(t);
  o.stop(t + 0.22);
}

function jadwalkanBirama(c: AudioContext, tujuan: AudioNode, ke: number, t0: number) {
  const [a1, a2] = AKORD[ke];
  // bas petik: akar – kuint – akar – oktaf
  [a1, a1, a2, a2].forEach((a, i) => {
    const akar = a.akar - 12; // oktaf 3: tetap terdengar di speaker HP
    nadaPetik(c, tujuan, frek([akar, akar + 7, akar, akar + 12][i]), t0 + i * KETUKAN, 0.16);
  });
  // arpeggio seperdelapan (lebih ramai di putaran genap)
  const pola = [0, 1, 2, 1, 3, 2, 1, 2];
  pola.forEach((idx, i) => {
    const a = i < 4 ? a1 : a2;
    const nada = [...nadaAkord(a), a.akar + 12][idx];
    nadaLonceng(c, tujuan, frek(nada), t0 + i * KETUKAN * 0.5, 0.18, putaran % 2 ? 0.035 : 0.022);
  });
  // melodi utama; putaran ganjil dimainkan satu oktaf lebih tinggi agar tidak membosankan
  const naik = putaran % 2 ? 12 : 0;
  MELODI[ke].forEach(([mulai, nada, lama]) => {
    nadaLonceng(c, tujuan, frek(nada + naik), t0 + mulai * KETUKAN, lama * KETUKAN, naik ? 0.07 : 0.1);
  });
  // perkusi: dentum di ketukan 1 & 3, tepuk di 2 & 4, desis tipis tiap seperdelapan
  for (let i = 0; i < 8; i++) {
    const t = t0 + i * KETUKAN * 0.5;
    if (i === 0 || i === 4) dentum(c, tujuan, t);
    if (i === 2 || i === 6) bunyiDesis(c, tujuan, t, 0.12, 0.09, 1800, 'bandpass');
    bunyiDesis(c, tujuan, t, 0.04, i % 2 ? 0.025 : 0.04, 7000, 'highpass');
  }
}

function detak() {
  const c = ctxMusik;
  if (!c || !master || c.state !== 'running') return;
  if (waktuBerikut < c.currentTime) waktuBerikut = c.currentTime + 0.05;
  while (waktuBerikut < c.currentTime + 0.25) {
    jadwalkanBirama(c, master, birama, waktuBerikut);
    waktuBerikut += BIRAMA;
    birama = (birama + 1) % AKORD.length;
    if (birama === 0) putaran++;
  }
}

function mulai() {
  const c = konteks();
  if (!c || pewaktu) return;
  ctxMusik = c;
  master = c.createGain();
  master.gain.setValueAtTime(0.0001, c.currentTime);
  master.gain.exponentialRampToValueAtTime(VOLUME, c.currentTime + 1.5);
  master.connect(c.destination);
  birama = 0;
  waktuBerikut = 0;
  pewaktu = setInterval(detak, 60);
  detak();
}

function berhenti() {
  if (pewaktu) clearInterval(pewaktu);
  pewaktu = null;
  const c = ctxMusik;
  const m = master;
  master = null;
  if (!c || !m) return;
  m.gain.cancelScheduledValues(c.currentTime);
  m.gain.setValueAtTime(Math.max(m.gain.value, 0.0001), c.currentTime);
  m.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6);
  setTimeout(() => m.disconnect(), 800);
}

/** Nyalakan/matikan musik. Aman dipanggil berulang. Otomatis diam saat aplikasi di latar belakang. */
export function aturMusik(nyala: boolean) {
  diinginkan = nyala;
  const terlihat = typeof document === 'undefined' || document.visibilityState === 'visible';
  if (nyala && terlihat) mulai();
  else berhenti();
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => aturMusik(diinginkan));
}
