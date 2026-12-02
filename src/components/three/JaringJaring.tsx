import { Edges } from '@react-three/drei';
import { DoubleSide } from 'three';
import { WARNA } from './warna';

interface Props {
  p: number;
  l: number;
  t: number;
  /** 0 = tertutup (bangun utuh), 1 = terbuka penuh (jaring-jaring) */
  buka: number;
}

/** Satu sisi datar di bidang XZ, lebar w (sumbu x), dalam h (sumbu z). */
function Sisi({ w, h, cx = 0, cz = 0, warna }: { w: number; h: number; cx?: number; cz?: number; warna: string }) {
  return (
    <mesh position={[cx, 0, cz]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={warna} side={DoubleSide} transparent opacity={0.92} />
      <Edges color="#343a40" />
    </mesh>
  );
}

/**
 * Jaring-jaring balok/kubus (F-04). Alas tetap; sisi depan, belakang, kiri, kanan berengsel
 * pada rusuk alas; sisi atas berengsel pada sisi belakang.
 */
export default function JaringJaring({ p, l, t, buka }: Props) {
  const th = (1 - buka) * (Math.PI / 2);
  const skalaKotak = 4 / Math.max(p, l, t);
  const skalaJaring = 6 / Math.max(2 * l + 2 * t, p + 2 * t);
  const skala = skalaKotak + (skalaJaring - skalaKotak) * buka;

  return (
    <group scale={skala}>
      <group position={[0, (-t / 2) * (1 - buka), (l / 2) * buka]}>
        {/* alas */}
        <Sisi w={p} h={l} warna={WARNA.sisiY} />
        {/* depan */}
        <group position={[0, 0, l / 2]} rotation={[-th, 0, 0]}>
          <Sisi w={p} h={t} cz={t / 2} warna={WARNA.sisiZ} />
        </group>
        {/* belakang + atas */}
        <group position={[0, 0, -l / 2]} rotation={[th, 0, 0]}>
          <Sisi w={p} h={t} cz={-t / 2} warna={WARNA.sisiZ} />
          <group position={[0, 0, -t]} rotation={[th, 0, 0]}>
            <Sisi w={p} h={l} cz={-l / 2} warna={WARNA.sisiY} />
          </group>
        </group>
        {/* kanan */}
        <group position={[p / 2, 0, 0]} rotation={[0, 0, th]}>
          <Sisi w={t} h={l} cx={t / 2} warna={WARNA.sisiX} />
        </group>
        {/* kiri */}
        <group position={[-p / 2, 0, 0]} rotation={[0, 0, -th]}>
          <Sisi w={t} h={l} cx={-t / 2} warna={WARNA.sisiX} />
        </group>
      </group>
    </group>
  );
}
