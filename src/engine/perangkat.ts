// Menentukan cara memasang Geokubal sebagai aplikasi (PWA) di perangkat siswa. Fungsi murni.

export type Perangkat = 'ios' | 'android' | 'lainnya';

/** iPadOS 13+ mengaku "Macintosh", jadi dicek juga jumlah titik sentuh. */
export function jenisPerangkat(ua: string, maxTouchPoints = 0): Perangkat {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Macintosh/i.test(ua) && maxTouchPoints > 1) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'lainnya';
}

/**
 * Browser bawaan aplikasi lain (link dibuka dari WhatsApp/Instagram/dll.) tidak bisa memasang
 * aplikasi web — siswa perlu membukanya di Safari/Chrome. Mengembalikan nama aplikasinya, atau null.
 */
export function browserDalamAplikasi(ua: string): string | null {
  if (/WhatsApp/i.test(ua)) return 'WhatsApp';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'Facebook';
  if (/\bLine\//i.test(ua)) return 'LINE';
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
  if (/Android/i.test(ua) && /; wv\)/i.test(ua)) return 'aplikasi lain';
  return null;
}

export type CaraPasang =
  | 'sudah-terpasang' // sedang dibuka dari ikon layar utama
  | 'tombol' // browser mendukung dialog instal langsung (Chrome/Edge/Samsung Internet di Android & laptop)
  | 'ios-bagikan' // iPhone/iPad: Bagikan → Tambah ke Layar Utama
  | 'buka-di-browser' // dibuka di dalam WhatsApp/Instagram/dll.
  | 'android-menu' // Android tanpa dialog langsung: menu ⋮ → Tambahkan ke layar utama
  | 'desktop-menu'; // laptop: ikon instal di bilah alamat

export interface InfoBrowser {
  ua: string;
  maxTouchPoints?: number;
  /** display-mode standalone / navigator.standalone */
  standalone: boolean;
  /** event beforeinstallprompt sudah tertangkap */
  adaPrompt: boolean;
}

export function caraPasang(b: InfoBrowser): CaraPasang {
  if (b.standalone) return 'sudah-terpasang';
  if (browserDalamAplikasi(b.ua)) return 'buka-di-browser';
  if (b.adaPrompt) return 'tombol';
  const p = jenisPerangkat(b.ua, b.maxTouchPoints);
  if (p === 'ios') return 'ios-bagikan';
  if (p === 'android') return 'android-menu';
  return 'desktop-menu';
}

/** Di iPhone, tombol Bagikan ada di bawah (Safari) atau di bilah alamat atas (Chrome/Edge/Firefox iOS). */
export function letakTombolBagikanIos(ua: string): 'bawah' | 'atas' {
  return /CriOS|EdgiOS|FxiOS/i.test(ua) ? 'atas' : 'bawah';
}
