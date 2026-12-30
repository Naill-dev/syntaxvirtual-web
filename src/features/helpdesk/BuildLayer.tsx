import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { byId, spots, type Installed, type V3 } from './hardware';
import { PartModel } from './PartModels';

export interface Build { have: Installed; held: string; dragging: boolean; turn: number; open: boolean; loose: string[]; marks: boolean; place: (spot: string) => void; drop: (spot: string | null) => void; }

export function BuildLayer({ have, held, dragging, turn, loose, marks, place, drop }: Build) {
  const { camera, gl, invalidate } = useThree();
  const [ghost, setGhost] = useState<V3 | null>(null);
  const part = held && !(held in have) ? byId(held) : null;

  useEffect(() => { invalidate(); });
  useEffect(() => { document.body.style.cursor = ''; }, []);
  useEffect(() => {
    if (!dragging || !part) return;
    const rect = () => gl.domElement.getBoundingClientRect();
    const pick = (e: PointerEvent) => {
      const r = rect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return null;
      const dist = (id: string) => { const v = new THREE.Vector3(...spots[id]).project(camera); return Math.hypot(r.left + ((v.x + 1) / 2) * r.width - e.clientX, r.top + ((1 - v.y) / 2) * r.height - e.clientY); };
      const nearest = (ids: string[]) => ids.map((id) => [dist(id), id] as const).sort((a, b) => a[0] - b[0])[0];
      const own = nearest(part.spots);
      if (own[0] < 70) return own[1];
      return nearest(Object.keys(spots))[1];
    };
    const move = (e: PointerEvent) => {
      if (e.buttons === 0) { setGhost(null); return drop(null); }
      const spot = pick(e), r = rect();
      if (!spot) return setGhost(null);
      if (part.spots.includes(spot)) return setGhost(spots[spot]);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
      const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1), new THREE.Vector3());
      if (hit) setGhost(hit.toArray());
    };
    const up = (e: PointerEvent) => { setGhost(null); drop(pick(e)); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [dragging, held, have, camera, gl]);

  return (
    <>
      {Object.entries(have).filter(([id]) => id !== 'board').map(([id, spot]) => <group key={id} position-y={loose.includes(id) ? 0.9 : 0}><PartModel id={id} spot={spot} /></group>)}
      {part?.spots.filter((s) => !Object.values(have).includes(s) || !part.id.startsWith('ram')).map((s) => (
        <mesh key={s} position={[spots[s][0], spots[s][1] + 0.3, spots[s][2]]} onClick={(e) => { e.stopPropagation(); place(s); }}>
          <boxGeometry args={[part.size[0], 0.4, part.size[1]]} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={marks ? 0.4 : 0} depthWrite={false} />
        </mesh>
      ))}
      {part && (ghost || part.id === 'cpu') && <PartModel id={part.id} spot={part.spots[0]} preview={ghost ?? [spots.socket[0], 3.5, spots.socket[2]]} turn={part.id === 'cpu' ? turn : 0} />}
    </>
  );
}
