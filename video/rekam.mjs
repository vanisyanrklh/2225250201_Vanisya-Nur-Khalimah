// Merekam video pembelajaran: tiap bingkai digambar oleh halaman video.html (komponen 3D Geokubal),
// difoto oleh Microsoft Edge, lalu digabung dengan narasi menjadi MP4 (H.264 + AAC) oleh ffmpeg.
//
//   npm run rekam                 (semua video)
//   npm run rekam -- v2-volume    (satu video)
//
// Butuh: video/suara/durasi.json (dari  npm run suara).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import { chromium } from 'playwright-core';
import { bacaWav, gabungDenganJeda, tulisWav } from './wav.mjs';

const AKAR = import.meta.dirname;
const PROYEK = join(AKAR, '..');
const FPS = 24;
const JEDA_ADEGAN = 0.8; // harus sama dengan src/video/linimasa.ts
const PORT = 5199;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const VIDEO = JSON.parse(readFileSync(join(PROYEK, 'src', 'content', 'video.json'), 'utf8'));
const berkasDurasi = join(AKAR, 'suara', 'durasi.json');
if (!existsSync(berkasDurasi)) {
  console.error('✗ Narasi belum dibuat. Jalankan dulu:  npm run suara');
  process.exit(1);
}
const DURASI = JSON.parse(readFileSync(berkasDurasi, 'utf8'));
const pilih = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const daftar = VIDEO.filter((v) => !pilih.length || pilih.includes(v.id));
mkdirSync(join(AKAR, 'hasil'), { recursive: true });

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
async function tungguUrl(url, detik = 60) {
  for (let i = 0; i < detik; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* belum siap */
    }
    await tunggu(1000);
  }
  throw new Error(`${url} tidak merespons`);
}

// 1) server pengembangan Vite (menyajikan video.html)
const vite = spawn(process.execPath, [join(PROYEK, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(PORT), '--strictPort'], {
  cwd: PROYEK,
  stdio: 'ignore',
});
// 2) Microsoft Edge tanpa jendela, dengan profil sementara
const profil = join(tmpdir(), `geokubal-rekam-${Date.now()}`);
const edge = spawn(EDGE, ['--headless=new', '--no-first-run', '--remote-debugging-port=9339', `--user-data-dir=${profil}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });

try {
  await tungguUrl(`http://localhost:${PORT}/video.html`);
  await tungguUrl('http://127.0.0.1:9339/json/version');
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9339');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/video.html`);
  await page.waitForTimeout(4000); // Vite bisa memuat ulang sekali saat pertama kali
  await page.waitForFunction(() => window.__video);

  for (const v of daftar) {
    const durasi = DURASI[v.id];
    if (!durasi || durasi.length !== v.adegan.length) throw new Error(`durasi ${v.id} tidak cocok dengan naskah — jalankan ulang npm run suara`);

    // narasi gabungan (+ jeda antaradegan, sama dengan linimasa)
    const potongan = v.adegan.map((a, i) => bacaWav(join(AKAR, 'suara', v.berkas, `${String(i + 1).padStart(2, '0')}-${a.id}.wav`)));
    const g = gabungDenganJeda(potongan, JEDA_ADEGAN);
    const wavGabung = join(AKAR, 'suara', `${v.berkas}.wav`);
    tulisWav(wavGabung, g.rate, g.channels, g.data);

    const { total } = await page.evaluate(([id, d]) => window.__video.siapkan(id, d), [v.id, durasi]);
    const jumlahBingkai = Math.ceil(total * FPS);
    const keluar = join(AKAR, 'hasil', `${v.berkas}.mp4`);
    console.log(`\n▶ ${v.judul} — ${total.toFixed(1)} dtk, ${jumlahBingkai} bingkai`);

    const ff = spawn(ffmpegPath, [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-i', wavGabung,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart',
      keluar,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const selesai = new Promise((ok, gagal) => ff.on('close', (c) => (c === 0 ? ok() : gagal(new Error(`ffmpeg keluar dengan kode ${c}`)))));

    const mulai = Date.now();
    for (let f = 0; f < jumlahBingkai; f++) {
      await page.evaluate((t) => window.__video.atur(t), f / FPS);
      const jpg = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
      if (f % (FPS * 10) === 0) {
        const persen = ((f / jumlahBingkai) * 100).toFixed(0);
        process.stdout.write(`  ${persen}% (${((Date.now() - mulai) / 1000).toFixed(0)} dtk)\n`);
      }
    }
    ff.stdin.end();
    await selesai;
    console.log(`✓ ${keluar}`);
  }
  await browser.close();
} finally {
  edge.kill();
  vite.kill();
  await tunggu(500);
  rmSync(profil, { recursive: true, force: true });
}
console.log('\nSelesai. Video ada di folder video/hasil/');
