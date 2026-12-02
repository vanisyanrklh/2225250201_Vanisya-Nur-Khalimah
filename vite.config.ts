/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // './' agar file bisa dibuka dari Capacitor (Android) dan hosting di sub-folder
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Geokubal — Akademi Sihir Volume Kubus & Balok',
        short_name: 'Geokubal',
        description: 'Belajar volume kubus dan balok untuk siswa SMP, bertema akademi sihir',
        lang: 'id',
        id: './',
        categories: ['education', 'kids'],
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#1b1838',
        theme_color: '#1b1838',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          // latar malam penuh + Kubi di tengah aman untuk dipotong bulat (maskable) oleh Android
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        // Ditampilkan Chrome Android di dialog instal ("richer install UI")
        screenshots: [
          { src: 'screenshots/beranda.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Beranda akademi Geokubal' },
          { src: 'screenshots/lab3d.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Lab 3D: atur panjang, lebar, tinggi' },
          { src: 'screenshots/latihan.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Latihan langkah demi langkah' },
          { src: 'screenshots/modul.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Daftar modul' },
          { src: 'screenshots/lab3d-lebar.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Lab 3D di laptop/tablet' },
        ],
        // Pintasan saat ikon aplikasi ditekan lama (Android)
        shortcuts: [
          { name: 'Lanjut belajar', short_name: 'Modul', url: './#/belajar', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Lab 3D', short_name: 'Lab 3D', url: './#/lab', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Tantangan', short_name: 'Tantangan', url: './#/tantangan', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // screenshot hanya untuk dialog instal, tidak perlu disimpan untuk mode luring
        globIgnores: ['screenshots/**', 'icon-penuh.svg'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  // Three.js membuat bundel ±1 MB (±300 KB gzip) — masih di bawah target NF-02 (< 2 MB).
  build: { chunkSizeWarningLimit: 1500 },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
