import { describe, expect, it } from 'vitest';
import { browserDalamAplikasi, caraPasang, jenisPerangkat, letakTombolBagikanIos } from '../src/engine/perangkat';

const UA = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iphoneChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.6723.90 Mobile/15E148 Safari/604.1',
  ipadOS: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
  androidFirefox: 'Mozilla/5.0 (Android 14; Mobile; rv:132.0) Gecko/132.0 Firefox/132.0',
  androidWebview: 'Mozilla/5.0 (Linux; Android 14; SM-A145F; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36',
  iphoneInstagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0',
  iphoneWhatsApp: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/24.20',
  windowsEdge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
};

describe('jenis perangkat', () => {
  it('mengenali iPhone, iPad (iPadOS), Android, dan laptop', () => {
    expect(jenisPerangkat(UA.iphoneSafari)).toBe('ios');
    expect(jenisPerangkat(UA.ipadOS, 5)).toBe('ios');
    expect(jenisPerangkat(UA.ipadOS, 0)).toBe('lainnya'); // Mac sungguhan
    expect(jenisPerangkat(UA.androidChrome)).toBe('android');
    expect(jenisPerangkat(UA.windowsEdge)).toBe('lainnya');
  });
});

describe('browser dalam aplikasi', () => {
  it('mengenali WhatsApp, Instagram, dan webview Android', () => {
    expect(browserDalamAplikasi(UA.iphoneWhatsApp)).toBe('WhatsApp');
    expect(browserDalamAplikasi(UA.iphoneInstagram)).toBe('Instagram');
    expect(browserDalamAplikasi(UA.androidWebview)).toBe('aplikasi lain');
    expect(browserDalamAplikasi(UA.androidChrome)).toBeNull();
    expect(browserDalamAplikasi(UA.iphoneSafari)).toBeNull();
  });
});

describe('cara pasang', () => {
  const dasar = { standalone: false, adaPrompt: false };

  it('sudah terpasang bila dibuka dari layar utama', () => {
    expect(caraPasang({ ...dasar, ua: UA.androidChrome, standalone: true, adaPrompt: true })).toBe('sudah-terpasang');
  });

  it('memakai dialog instal bila browser mendukung', () => {
    expect(caraPasang({ ...dasar, ua: UA.androidChrome, adaPrompt: true })).toBe('tombol');
    expect(caraPasang({ ...dasar, ua: UA.windowsEdge, adaPrompt: true })).toBe('tombol');
  });

  it('iPhone/iPad memakai Bagikan → Tambah ke Layar Utama', () => {
    expect(caraPasang({ ...dasar, ua: UA.iphoneSafari })).toBe('ios-bagikan');
    expect(caraPasang({ ...dasar, ua: UA.iphoneChrome })).toBe('ios-bagikan');
    expect(caraPasang({ ...dasar, ua: UA.ipadOS, maxTouchPoints: 5 })).toBe('ios-bagikan');
  });

  it('meminta buka di browser bila dari WhatsApp/Instagram', () => {
    expect(caraPasang({ ...dasar, ua: UA.iphoneWhatsApp })).toBe('buka-di-browser');
    expect(caraPasang({ ...dasar, ua: UA.androidWebview, adaPrompt: true })).toBe('buka-di-browser');
  });

  it('Android tanpa dialog → menu, laptop tanpa dialog → bilah alamat', () => {
    expect(caraPasang({ ...dasar, ua: UA.androidFirefox })).toBe('android-menu');
    expect(caraPasang({ ...dasar, ua: UA.windowsEdge })).toBe('desktop-menu');
  });

  it('letak tombol Bagikan di iPhone', () => {
    expect(letakTombolBagikanIos(UA.iphoneSafari)).toBe('bawah');
    expect(letakTombolBagikanIos(UA.iphoneChrome)).toBe('atas');
  });
});
