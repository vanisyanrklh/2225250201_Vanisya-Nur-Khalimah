// Gambar 3D untuk video: memakai komponen 3D aplikasi, digerakkan oleh waktu (bukan interaksi),
// agar setiap bingkai bisa direkam persis.
import { Canvas } from '@react-three/fiber';
import JaringJaring from '../components/three/JaringJaring';
import KotakBangun, { type ModeLabel, type Sorot } from '../components/three/KotakBangun';
import KubusSatuan from '../components/three/KubusSatuan';
import { WARNA } from '../components/three/warna';
import type { Bangun } from '../engine/tipe';

export interface Adegan3DProps {
  bangun: Bangun;
  p: number;
  l: number;
  t: number;
  label?: ModeLabel;
  sorot?: Sorot;
  lapis?: number | null;
  air?: number | null;
  buka?: number;
  /** waktu (detik) untuk goyangan kamera */
  waktu: number;
  skala?: number;
}

export default function Adegan3D({ bangun, p, l, t, label = false, sorot = null, lapis = null, air = null, buka = 0, waktu, skala }: Adegan3DProps) {
  const s = skala ?? 4 / Math.max(p, l, t);
  // goyang pelan kiri-kanan agar bangun terlihat 3D tanpa membingungkan
  const putar = -0.35 + Math.sin(waktu * 0.45) * 0.35;
  return (
    <Canvas frameloop="demand" dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ position: [5.5, 4.5, 6.5], fov: 42 }}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.1} />
      <group rotation={[0, putar, 0]}>
        {buka > 0.001 ? (
          <JaringJaring p={p} l={l} t={t} buka={buka} />
        ) : (
          <group scale={s}>
            <KotakBangun bangun={bangun} p={p} l={l} t={t} label={label} satuan="cm" sorot={sorot} tembus={lapis !== null || air !== null} />
            {lapis !== null && <KubusSatuan p={p} l={l} t={t} lapis={lapis} />}
            {air !== null && air > 0.001 && (
              <mesh position={[0, -t / 2 + (t * air) / 2, 0]}>
                <boxGeometry args={[p * 0.98, t * air, l * 0.98]} />
                <meshStandardMaterial color={WARNA.air} transparent opacity={0.55} />
              </mesh>
            )}
          </group>
        )}
      </group>
    </Canvas>
  );
}
