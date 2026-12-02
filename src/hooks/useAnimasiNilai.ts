import { useEffect, useRef, useState } from 'react';
import { useProgres } from '../store/progres';

/** Menggerakkan angka menuju target dengan halus. Langsung lompat bila "kurangi gerak" aktif. */
export function useAnimasiNilai(target: number, durasiMs = 900): [number, (v: number) => void] {
  const kurangiGerakSetel = useProgres((s) => s.pengaturan.kurangiGerak);
  const [nilai, setNilai] = useState(target);
  const nilaiRef = useRef(target);
  nilaiRef.current = nilai;

  useEffect(() => {
    const kurangiGerak =
      kurangiGerakSetel ||
      (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (kurangiGerak) {
      setNilai(target);
      return;
    }
    const awal = nilaiRef.current;
    if (awal === target) return;
    const mulai = performance.now();
    let id = 0;
    const langkah = (now: number) => {
      const k = Math.min(1, (now - mulai) / durasiMs);
      const halus = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setNilai(awal + (target - awal) * halus);
      if (k < 1) id = requestAnimationFrame(langkah);
    };
    id = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(id);
  }, [target, durasiMs, kurangiGerakSetel]);

  return [nilai, setNilai];
}
