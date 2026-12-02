// Klien fitur AI: memanggil server perantara (bukan Groq langsung). Tidak ada API key di sini.
import { useEffect, useState } from 'react';
import { bolehCobaUlang, galatDariStatus, pesanGalat, potongRiwayat, rapikanBalasan, sensorJawaban, type GalatAI, type KonteksSoal, type ModeAI, type PesanChat } from '../engine/ai';
import { useProgres } from '../store/progres';

/** URL server perantara, diisi lewat VITE_AI_URL (.env.production). Kosong = fitur AI tidak tersedia. */
export const AI_URL = (import.meta.env.VITE_AI_URL ?? '').trim().replace(/\/+$/, '');

export function aiTersedia(): boolean {
  return AI_URL.length > 0;
}

export class GalatKubi extends Error {
  constructor(public jenis: GalatAI) {
    super(pesanGalat(jenis));
  }
}

export interface MintaAI {
  mode: ModeAI;
  konteks: KonteksSoal;
  riwayat?: PesanChat[];
  /** angka yang disensor dari balasan (jawaban akhir & hasil hitung) */
  sensor: number[];
}

async function kirimSekali({ mode, konteks, riwayat = [], sensor }: MintaAI): Promise<string> {
  if (!aiTersedia()) throw new GalatKubi('belum-siap');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new GalatKubi('offline');
  let res: Response;
  try {
    res = await fetch(`${AI_URL}/tanya`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, konteks, riwayat: potongRiwayat(riwayat) }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (e) {
    throw new GalatKubi((e as Error)?.name === 'TimeoutError' ? 'waktu' : navigator.onLine === false ? 'offline' : 'server');
  }
  if (!res.ok) {
    const isi = (await res.json().catch(() => null)) as { galat?: string } | null;
    throw new GalatKubi(galatDariStatus(res.status, isi?.galat));
  }
  const data = (await res.json().catch(() => null)) as { jawab?: string } | null;
  if (!data?.jawab) throw new GalatKubi('server');
  return sensorJawaban(rapikanBalasan(data.jawab), sensor);
}

/** Bertanya ke Kubi; gangguan sesaat (server/waktu) dicoba ulang sekali setelah 1 detik. */
export async function tanyaKubi(minta: MintaAI): Promise<string> {
  try {
    return await kirimSekali(minta);
  } catch (e) {
    if (!(e instanceof GalatKubi) || !bolehCobaUlang(e.jenis)) throw e;
    await new Promise((r) => setTimeout(r, 1000));
    return kirimSekali(minta);
  }
}

/** true bila AI disediakan pengelola, disetujui & diaktifkan siswa, dan HP sedang online. */
export function useAIAktif(): boolean {
  const aktif = useProgres((s) => s.pengaturan.ai === true);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const naik = () => setOnline(true);
    const turun = () => setOnline(false);
    window.addEventListener('online', naik);
    window.addEventListener('offline', turun);
    return () => {
      window.removeEventListener('online', naik);
      window.removeEventListener('offline', turun);
    };
  }, []);
  return aiTersedia() && aktif && online;
}
