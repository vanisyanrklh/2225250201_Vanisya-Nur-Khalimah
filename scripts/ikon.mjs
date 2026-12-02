// Membuat semua ikon & layar pembuka Geokubal dari satu gambar SVG (Kubi penyihir di langit malam).
// Pakai: node scripts/ikon.mjs   (butuh Microsoft Edge atau Google Chrome terpasang)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MALAM = '#1b1838';
const MALAM2 = '#2d2560';

/** Kubi penyihir dalam kotak 200×200 (sama dengan src/components/ui/Maskot.tsx). */
const KUBI = `
  <g transform="translate(20 38) scale(0.8)">
    <polygon points="100,22 172,58 100,94 28,58" fill="#9b86f0"/>
    <polygon points="28,58 100,94 100,180 28,144" fill="#6a4fd0"/>
    <polygon points="172,58 100,94 100,180 172,144" fill="#5039a8"/>
    <g fill="none" stroke="#0d0b1c" stroke-width="6" stroke-linejoin="round">
      <polygon points="100,22 172,58 172,144 100,180 28,144 28,58"/>
      <polyline points="28,58 100,94 172,58"/>
      <line x1="100" y1="94" x2="100" y2="180"/>
    </g>
    <g stroke="#0d0b1c" stroke-width="4"><circle cx="52" cy="112" r="13" fill="#fff"/><circle cx="80" cy="124" r="13" fill="#fff"/></g>
    <circle cx="54" cy="113" r="7" fill="#1f1a17"/><circle cx="82" cy="125" r="7" fill="#1f1a17"/>
    <circle cx="56" cy="110" r="2.2" fill="#fff"/><circle cx="84" cy="122" r="2.2" fill="#fff"/>
    <path d="M55 143 q12 2 24 6 q-4 14 -14 11 q-9 -3 -10 -17z" fill="#7a1f12" stroke="#0d0b1c" stroke-width="4" stroke-linejoin="round"/>
  </g>
  <g stroke="#0d0b1c" stroke-width="5" stroke-linejoin="round">
    <path d="M58 64 C70 50 80 26 96 8 C104 0 118 2 126 10 C114 12 108 22 112 36 C116 48 130 58 142 64 Z" fill="#3b3180"/>
    <path d="M66 58 C88 50 116 50 136 58 L140 66 C116 58 88 58 62 66 Z" fill="#e0b84a" stroke-width="3.5"/>
    <ellipse cx="100" cy="67" rx="58" ry="13" fill="#3b3180"/>
    <path d="M104 30 l3 6 7 1 -5 4 1 7 -6 -3 -6 3 1 -7 -5 -4 7 -1z" fill="#f2c75c" stroke-width="2"/>
    <circle cx="88" cy="44" r="3" fill="#f2c75c" stroke-width="1.5"/>
  </g>`;

const BINTANG = [[60, 80, 5], [430, 60, 4], [455, 400, 5], [70, 430, 3], [400, 150, 2.5], [120, 220, 2.5], [250, 40, 3]]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6e3a1"/>`).join('');

const latar = (w, h, rx = 0) => `
  <defs><radialGradient id="l" cx="50%" cy="0%" r="110%"><stop offset="0" stop-color="${MALAM2}"/><stop offset=".7" stop-color="${MALAM}"/></radialGradient></defs>
  <rect width="${w}" height="${h}" rx="${rx}" fill="url(#l)"/>`;

/** Ikon persegi 512: Kubi menempati ±70% (aman untuk potongan bulat/maskable). */
const ikon = (rx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${latar(512, 512, rx)}${BINTANG}
  <g transform="translate(76 66) scale(1.8)">${KUBI}</g></svg>`;

/** Lapisan depan ikon adaptif Android (108dp, isi di 66dp tengah), latar transparan. */
const depan = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 432"><g transform="translate(126 120) scale(0.9)">${KUBI}</g></svg>`;

const splash = (w, h) => {
  const s = Math.min(w, h) * 0.0022;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${latar(w, h)}
  <g transform="translate(${w / 2 - 100 * s} ${h / 2 - 120 * s}) scale(${s})">${KUBI}</g>
  <text x="${w / 2}" y="${h / 2 + 115 * s}" text-anchor="middle" font-family="Georgia, serif" font-weight="700"
    font-size="${34 * s}" fill="#e0b84a" letter-spacing="${2 * s}">GEOKUBAL</text></svg>`;
};

const akar = resolve(import.meta.dirname, '..');
const res = join(akar, 'android/app/src/main/res');
const peramban = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);
if (!peramban) throw new Error('Butuh Edge/Chrome untuk mengubah SVG ke PNG.');

const tmp = mkdtempSync(join(tmpdir(), 'geokubal-ikon-'));
function png(svg, w, h, keluar, transparan = false) {
  const html = join(tmp, 'g.html');
  writeFileSync(html, `<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${w}" height="${h}" style="display:block" `)}</body></html>`);
  execFileSync(peramban, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${w},${h}`, `--screenshot=${keluar}`,
    ...(transparan ? ['--default-background-color=00000000'] : []), pathToFileURL(html).href,
  ], { stdio: 'pipe' });
  console.log('✓', keluar.replace(akar, '.'), `${w}×${h}`);
}

try {
  writeFileSync(join(akar, 'public/icon.svg'), ikon(112));
  writeFileSync(join(akar, 'public/icon-penuh.svg'), ikon(0));
  png(ikon(0), 512, 512, join(akar, 'public/icon-512.png'));
  png(ikon(0), 192, 192, join(akar, 'public/icon-192.png'));
  png(ikon(0), 180, 180, join(akar, 'public/apple-touch-icon.png'));

  if (existsSync(res)) {
    const dpi = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
    for (const [nama, k] of Object.entries(dpi)) {
      const dir = join(res, `mipmap-${nama}`);
      png(ikon(96), 48 * k, 48 * k, join(dir, 'ic_launcher.png'), true);
      png(ikon(256), 48 * k, 48 * k, join(dir, 'ic_launcher_round.png'), true);
      png(depan, 108 * k, 108 * k, join(dir, 'ic_launcher_foreground.png'), true);
    }
    writeFileSync(join(res, 'values/ic_launcher_background.xml'),
      `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B1838</color>\n</resources>\n`);
    const layar = {
      drawable: [480, 320], 'drawable-land-mdpi': [480, 320], 'drawable-land-hdpi': [800, 480],
      'drawable-land-xhdpi': [1280, 720], 'drawable-land-xxhdpi': [1600, 960], 'drawable-land-xxxhdpi': [1920, 1280],
      'drawable-port-mdpi': [320, 480], 'drawable-port-hdpi': [480, 800], 'drawable-port-xhdpi': [720, 1280],
      'drawable-port-xxhdpi': [960, 1600], 'drawable-port-xxxhdpi': [1280, 1920],
    };
    for (const [dir, [w, h]] of Object.entries(layar)) png(splash(w, h), w, h, join(res, dir, 'splash.png'));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
