// Mengunduh alat TTS Piper (Windows) + suara bahasa Indonesia ke video/.alat (sekali saja).
import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const ALAT = join(import.meta.dirname, '.alat');
const BERKAS = [
  ['piper_windows_amd64.zip', 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip'],
  ['id_ID-news_tts-medium.onnx', 'https://huggingface.co/rhasspy/piper-voices/resolve/main/id/id_ID/news_tts/medium/id_ID-news_tts-medium.onnx'],
  ['id_ID-news_tts-medium.onnx.json', 'https://huggingface.co/rhasspy/piper-voices/resolve/main/id/id_ID/news_tts/medium/id_ID-news_tts-medium.onnx.json'],
];

mkdirSync(ALAT, { recursive: true });
for (const [nama, url] of BERKAS) {
  const tujuan = join(ALAT, nama);
  if (existsSync(tujuan) && statSync(tujuan).size > 0) {
    console.log(`✓ ${nama} sudah ada`);
    continue;
  }
  process.stdout.write(`Mengunduh ${nama} … `);
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Gagal mengunduh ${url}: HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(tujuan));
  console.log(`${(statSync(tujuan).size / 1e6).toFixed(1)} MB`);
}

if (!existsSync(join(ALAT, 'piper', 'piper.exe'))) {
  console.log('Mengekstrak Piper …');
  execFileSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force -LiteralPath '${join(ALAT, 'piper_windows_amd64.zip')}' -DestinationPath '${ALAT}'`], { stdio: 'inherit' });
}
console.log('Alat siap:', join(ALAT, 'piper', 'piper.exe'));
