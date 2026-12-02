// Membaca & menggabung WAV PCM 16-bit (tanpa pustaka tambahan).
import { readFileSync, writeFileSync } from 'node:fs';

/** { rate, channels, data: Buffer (PCM 16-bit), durasi (detik) } */
export function bacaWav(path) {
  const b = readFileSync(path);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(`${path} bukan WAV`);
  let i = 12;
  let rate = 0, channels = 0, bits = 0, data = null;
  while (i + 8 <= b.length) {
    const id = b.toString('ascii', i, i + 4);
    const size = b.readUInt32LE(i + 4);
    if (id === 'fmt ') {
      channels = b.readUInt16LE(i + 10);
      rate = b.readUInt32LE(i + 12);
      bits = b.readUInt16LE(i + 22);
    } else if (id === 'data') {
      data = b.subarray(i + 8, i + 8 + size);
    }
    i += 8 + size + (size % 2);
  }
  if (!data || bits !== 16) throw new Error(`${path}: hanya WAV PCM 16-bit yang didukung`);
  return { rate, channels, data, durasi: data.length / (rate * channels * 2) };
}

/** Menulis WAV PCM 16-bit. */
export function tulisWav(path, rate, channels, data) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * channels * 2, 28); h.writeUInt16LE(channels * 2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}

/** Menggabung potongan suara; setelah tiap potongan diberi hening `jeda` detik. */
export function gabungDenganJeda(potongan, jeda) {
  const { rate, channels } = potongan[0];
  const bagian = [];
  for (const p of potongan) {
    if (p.rate !== rate || p.channels !== channels) throw new Error('semua suara harus sama sample rate & kanalnya');
    bagian.push(p.data, Buffer.alloc(Math.round(jeda * rate) * channels * 2));
  }
  return { rate, channels, data: Buffer.concat(bagian) };
}
