import { Html, Line } from '@react-three/drei';
import type { Bangun } from '../../engine/tipe';
import { WARNA } from './warna';

export type Sorot = 'sisi' | 'rusuk' | 'titik' | null;
export type ModeLabel = 'nilai' | 'nama' | false;

interface Props {
  bangun: Bangun;
  p: number;
  l: number;
  t: number;
  label: ModeLabel;
  satuan: string;
  sorot: Sorot;
  /** buat sisi lebih transparan agar isi (kubus satuan/air) terlihat */
  tembus: boolean;
}

type V3 = [number, number, number];

const RUSUK: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export default function KotakBangun({ bangun, p, l, t, label, satuan, sorot, tembus }: Props) {
  const x = p / 2, y = t / 2, z = l / 2;
  const titik: V3[] = [
    [-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z],
    [-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z],
  ];
  const off = Math.max(p, l, t) * 0.1;
  const kubus = bangun === 'kubus';

  // rusuk ukuran: p = depan-bawah (3→2), l = kanan-bawah (1→2), t = depan-kanan tegak (2→6)
  const warnaUkur = (i: number): string | null => {
    if (!label) return null;
    const [a, b] = RUSUK[i];
    const kunci = a === 2 && b === 3 ? 'p' : a === 1 && b === 2 ? 'l' : a === 2 && b === 6 ? 't' : null;
    if (!kunci) return null;
    return kubus ? WARNA.s : WARNA[kunci];
  };

  const teksLabel = (k: 'p' | 'l' | 't', nilai: number) => {
    if (kubus) return label === 'nama' ? 's (sisi)' : `s = ${nilai} ${satuan}`;
    const nama = { p: 'p (panjang)', l: 'l (lebar)', t: 't (tinggi)' }[k];
    return label === 'nama' ? nama : `${k} = ${nilai} ${satuan}`;
  };

  return (
    <group>
      <mesh>
        <boxGeometry args={[p, t, l]} />
        {sorot === 'sisi' ? (
          [WARNA.sisiX, WARNA.sisiX, WARNA.sisiY, WARNA.sisiY, WARNA.sisiZ, WARNA.sisiZ].map((w, i) => (
            <meshStandardMaterial key={i} attach={`material-${i}`} color={w} transparent opacity={0.9} />
          ))
        ) : (
          <meshStandardMaterial color="#dee2e6" transparent opacity={tembus ? 0.08 : 0.35} depthWrite={false} />
        )}
      </mesh>

      {RUSUK.map(([a, b], i) => {
        const w = warnaUkur(i);
        const disorot = sorot === 'rusuk';
        return (
          <Line
            key={i}
            points={[titik[a], titik[b]]}
            color={disorot ? WARNA.sorot : (w ?? WARNA.rusuk)}
            lineWidth={disorot ? 5 : w ? 5 : 2}
          />
        );
      })}

      {sorot === 'titik' &&
        titik.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[Math.max(p, l, t) * 0.05, 16, 16]} />
            <meshStandardMaterial color={WARNA.sorot} />
          </mesh>
        ))}

      {label && (
        <>
          <Html position={[0, -y - off, z + off]} center zIndexRange={[20, 0]}>
            <span className="label3d" style={{ color: kubus ? WARNA.s : WARNA.p }}>{teksLabel('p', p)}</span>
          </Html>
          {!kubus && (
            <>
              <Html position={[x + off, -y - off, 0]} center zIndexRange={[20, 0]}>
                <span className="label3d" style={{ color: WARNA.l }}>{teksLabel('l', l)}</span>
              </Html>
              <Html position={[x + off, 0, z + off]} center zIndexRange={[20, 0]}>
                <span className="label3d" style={{ color: WARNA.t }}>{teksLabel('t', t)}</span>
              </Html>
            </>
          )}
        </>
      )}
    </group>
  );
}
