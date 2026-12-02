// Dua zona tampilan (docs/05-UI-UX.md bagian 3). Zona main boleh memakai maskot, ubin warna,
// dan musik latar; zona belajar (modul 0–7, Lab, Tantangan) harus polos & sunyi.
const RUTE_ZONA_MAIN = ['/', '/kenalan', '/belajar', '/progres', '/profil', '/pengaturan'];

/** true bila rute termasuk zona main (musik latar boleh diputar). */
export function zonaMain(rute: string): boolean {
  const bersih = rute.length > 1 ? rute.replace(/\/+$/, '') : rute;
  return RUTE_ZONA_MAIN.includes(bersih || '/');
}
