// Membuat narasi tiap adegan → video/suara/<berkas>/<nn>-<id>.wav, lalu mencatat durasinya di durasi.json.
//
// Dua cara:
//   1. Suara AI (Piper, offline):  npm run siapkan  lalu  npm run suara
//   2. Suaramu sendiri:            rekam tiap kalimat di video/NASKAH.md sebagai WAV (PCM 16-bit),
//                                  simpan dengan nama yang sama di video/suara/<berkas>/, lalu  npm run suara
//      Berkas yang sudah ada TIDAK ditimpa (kecuali  npm run suara -- --timpa).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bacaWav } from './wav.mjs';

const AKAR = import.meta.dirname;
const VIDEO = JSON.parse(readFileSync(join(AKAR, '..', 'src', 'content', 'video.json'), 'utf8'));
const PIPER = join(AKAR, '.alat', 'piper', 'piper.exe');
const MODEL = join(AKAR, '.alat', 'id_ID-news_tts-medium.onnx');
const timpa = process.argv.includes('--timpa');

const durasi = {};
for (const v of VIDEO) {
  const folder = join(AKAR, 'suara', v.berkas);
  mkdirSync(folder, { recursive: true });
  durasi[v.id] = [];
  for (const [i, a] of v.adegan.entries()) {
    const wav = join(folder, `${String(i + 1).padStart(2, '0')}-${a.id}.wav`);
    if (!existsSync(wav) || timpa) {
      if (!existsSync(PIPER)) {
        console.error(`\n✗ ${wav} belum ada dan Piper belum disiapkan.\n  Jalankan  npm run siapkan  atau rekam suaramu sendiri (lihat NASKAH.md).\n`);
        process.exit(1);
      }
      // --length_scale 1.1 = sedikit lebih lambat agar mudah diikuti siswa
      execFileSync(PIPER, ['--model', MODEL, '--length_scale', '1.1', '--sentence_silence', '0.25', '--output_file', wav], {
        input: a.narasi,
        stdio: ['pipe', 'ignore', 'inherit'],
      });
    }
    const d = bacaWav(wav).durasi;
    durasi[v.id].push(Number(d.toFixed(3)));
    console.log(`${v.berkas} #${i + 1} ${a.id}: ${d.toFixed(1)} dtk`);
  }
}
writeFileSync(join(AKAR, 'suara', 'durasi.json'), JSON.stringify(durasi, null, 2));
console.log('\n✓ Narasi siap. Lanjut:  npm run rekam');
