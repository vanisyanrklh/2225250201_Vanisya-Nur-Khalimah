// Mengunggah hasil build (dist/) ke branch gh-pages → https://geokubal.github.io/
// Pakai: npm run deploy   (otomatis menjalankan test + build lebih dulu)
import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const REPO = 'https://github.com/geokubal/geokubal.github.io.git';
export const LINK = 'https://geokubal.github.io/';
const BRANCH = 'gh-pages';
const jalankan = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

const tmp = mkdtempSync(join(tmpdir(), 'geokubal-deploy-'));
try {
  try {
    // ambil isi gh-pages yang sekarang (agar riwayat tetap)
    execSync(`git clone -q --depth 1 --branch ${BRANCH} ${REPO} .`, { cwd: tmp, stdio: 'pipe' });
    jalankan('git rm -rq --ignore-unmatch .', tmp);
  } catch {
    // deploy pertama: branch gh-pages belum ada
    jalankan(`git init -q -b ${BRANCH}`, tmp);
    jalankan(`git remote add origin ${REPO}`, tmp);
  }
  cpSync('dist', tmp, { recursive: true });
  writeFileSync(join(tmp, '.nojekyll'), '');
  jalankan('git add -A', tmp);
  const ada = execSync('git status --porcelain', { cwd: tmp }).toString().trim();
  if (!ada) {
    console.log('\nTidak ada perubahan — link sudah versi terbaru.');
  } else {
    jalankan(`git commit -q -m "Deploy Geokubal ${new Date().toISOString().slice(0, 16).replace('T', ' ')}"`, tmp);
    jalankan(`git push -q origin ${BRANCH}`, tmp);
    console.log(`\nTerkirim! Dalam ±1 menit link ini akan diperbarui:\n${LINK}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
