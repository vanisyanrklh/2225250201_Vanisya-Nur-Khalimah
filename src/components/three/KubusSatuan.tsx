import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Object3D } from 'three';
import { WARNA } from './warna';

interface Props {
  p: number;
  l: number;
  t: number;
  /** banyak lapis yang sudah terisi (0..t) */
  lapis: number;
}

/** Mengisi bangun dengan kubus 1 × 1 × 1 lapis demi lapis (F-05). */
export default function KubusSatuan({ p, l, t, lapis }: Props) {
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const jumlah = p * l * Math.min(lapis, t);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    const a = new Color(WARNA.lapisA);
    const b = new Color(WARNA.lapisB);
    let n = 0;
    for (let k = 0; k < Math.min(lapis, t); k++) {
      for (let i = 0; i < p; i++) {
        for (let j = 0; j < l; j++) {
          o.position.set(-p / 2 + i + 0.5, -t / 2 + k + 0.5, -l / 2 + j + 0.5);
          o.scale.setScalar(0.9);
          o.updateMatrix();
          mesh.setMatrixAt(n, o.matrix);
          mesh.setColorAt(n, k % 2 === 0 ? a : b);
          n++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    invalidate();
  }, [p, l, t, lapis, invalidate]);

  if (jumlah === 0) return null;
  return (
    <instancedMesh key={jumlah} ref={ref} args={[undefined, undefined, jumlah]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ffffff" />
    </instancedMesh>
  );
}
