// Menyimpan satu bingkai (PNG) dari pertengahan tiap adegan, untuk memeriksa tampilan video.
// Pakai: node pratinjau.mjs <folder-keluaran> [url-dev-server]
import { chromium } from 'playwright-core';
const OUT = process.argv[2];
const URL_DEV = process.argv[3] ?? 'http://localhost:5199/video.html';
const b = await chromium.connectOverCDP('http://127.0.0.1:9333');
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const p = await ctx.newPage();
const err = [];
p.on('pageerror', (e) => err.push(e.message));
await p.goto(URL_DEV);
await p.waitForFunction(() => window.__video);
const daftar = await p.evaluate(() => window.__video.daftar);
for (const v of daftar) {
  await p.evaluate((id) => window.__video.siapkan(id), v.id);
  const mulai = await p.evaluate(() => {
    const d = window.__video.daftar; return d;
  });
  // ambil waktu pertengahan tiap adegan berdasarkan perkiraan durasi
  const titik = await p.evaluate((id) => {
    const kata = (s) => Math.max(2.5, s.trim().split(/\s+/).length / 2.4);
    const v = window.__video.daftar.find((x) => x.id === id);
    let m = 0; const hasil = [];
    for (const a of v.adegan) { const d = kata(a.narasi); hasil.push([a.id, m + d * 0.75]); m += d + 0.8; }
    return hasil;
  }, v.id);
  for (const [id, t] of titik) {
    await p.evaluate((t) => window.__video.atur(t), t);
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${v.berkas}-${id}.png` });
  }
}
await b.close();
console.log('ERRORS:', err.length ? err.join(' | ') : 'none');
