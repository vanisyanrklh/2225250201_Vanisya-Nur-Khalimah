import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { Bangun } from '../../engine/tipe';
import { useProgres } from '../../store/progres';
import JaringJaring from './JaringJaring';
import KotakBangun, { type ModeLabel, type Sorot } from './KotakBangun';
import KubusSatuan from './KubusSatuan';
import { WARNA } from './warna';

export interface Bangun3DProps {
  bangun: Bangun;
  p: number;
  l: number;
  t: number;
  label?: ModeLabel;
  satuan?: string;
  sorot?: Sorot;
  /** banyak lapis kubus satuan yang ditampilkan; null = tidak ada */
  lapis?: number | null;
  /** tinggi air sebagai pecahan 0..1; null = tidak ada */
  air?: number | null;
  /** 0..1, > 0 menampilkan jaring-jaring */
  jaring?: number;
  tinggi?: number;
  judulAria?: string;
}

export default function Bangun3D({
  bangun, p, l, t, label = 'nilai', satuan = 'cm', sorot = null,
  lapis = null, air = null, jaring = 0, tinggi = 300, judulAria,
}: Bangun3DProps) {
  const ringan = useProgres((s) => s.pengaturan.modeRingan);
  const skala = 4 / Math.max(p, l, t);
  const isi = lapis !== null || air !== null;

  return (
    <div
      className="kanvas"
      style={{ height: tinggi }}
      role="img"
      aria-label={judulAria ?? `Gambar 3D ${bangun} berukuran ${p} × ${l} × ${t} ${satuan}. Geser untuk memutar.`}
    >
      <Canvas
        frameloop="demand"
        dpr={ringan ? 1 : [1, 2]}
        gl={{ antialias: !ringan }}
        camera={{ position: [5.5, 4.5, 6.5], fov: 45 }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 6]} intensity={1.1} />
        {jaring > 0.001 ? (
          <JaringJaring p={p} l={l} t={t} buka={jaring} />
        ) : (
          <group scale={skala}>
            <KotakBangun bangun={bangun} p={p} l={l} t={t} label={label} satuan={satuan} sorot={sorot} tembus={isi} />
            {lapis !== null && <KubusSatuan p={p} l={l} t={t} lapis={lapis} />}
            {air !== null && air > 0 && (
              <mesh position={[0, -t / 2 + (t * air) / 2, 0]}>
                <boxGeometry args={[p * 0.98, t * air, l * 0.98]} />
                <meshStandardMaterial color={WARNA.air} transparent opacity={0.55} />
              </mesh>
            )}
          </group>
        )}
        <OrbitControls enablePan={false} minDistance={4} maxDistance={18} />
      </Canvas>
    </div>
  );
}
