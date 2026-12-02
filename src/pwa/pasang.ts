// Menangkap event "beforeinstallprompt" (Chrome/Edge/Samsung Internet) secepat mungkin —
// event ini bisa muncul sebelum komponen React dipasang. Diimpor di main.tsx.
import { useSyncExternalStore } from 'react';
import { caraPasang, type CaraPasang } from '../engine/perangkat';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let promptTertunda: BeforeInstallPromptEvent | null = null;
let baruTerpasang = false;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // tampilkan lewat tombol kita sendiri, bukan banner otomatis
    promptTertunda = e as BeforeInstallPromptEvent;
    kabari();
  });
  window.addEventListener('appinstalled', () => {
    promptTertunda = null;
    baruTerpasang = true;
    kabari();
  });
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', kabari);
}

function standalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    !!window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export interface StatusPasang {
  cara: CaraPasang;
  /** baru saja dipasang dari tab ini (minta siswa membuka dari ikon) */
  baruTerpasang: boolean;
  ua: string;
}

let cache: StatusPasang | null = null;
function ambil(): StatusPasang {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const cara = caraPasang({
    ua,
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0,
    standalone: standalone(),
    adaPrompt: !!promptTertunda,
  });
  if (!cache || cache.cara !== cara || cache.baruTerpasang !== baruTerpasang) cache = { cara, baruTerpasang, ua };
  return cache;
}

export function useStatusPasang(): StatusPasang {
  return useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    ambil,
    ambil,
  );
}

/** Menampilkan dialog instal bawaan browser. true bila siswa menekan "Instal". */
export async function tampilkanDialogPasang(): Promise<boolean> {
  const e = promptTertunda;
  if (!e) return false;
  promptTertunda = null; // event hanya bisa dipakai sekali
  await e.prompt();
  const { outcome } = await e.userChoice;
  kabari();
  return outcome === 'accepted';
}
