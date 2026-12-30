import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Edges, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { zones, type Zone } from './zones';
import { BuildLayer, type Build } from './BuildLayer';

export type View = { name: 'angle' | 'top' | 'io' | 'focus'; n: number };
type V3 = [number, number, number];

function Block({ p, s, c, metal = 0.2, rough = 0.6 }: { p: V3; s: V3; c: string; metal?: number; rough?: number }) {
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} metalness={metal * 0.35} roughness={rough} /></mesh>;
}
/** Many identical small parts in one draw call. */
function Many({ at, s, c }: { at: V3[]; s: V3; c: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    at.forEach((p, i) => ref.current!.setMatrixAt(i, m.makeTranslation(...p)));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [at]);
  return <instancedMesh ref={ref} args={[undefined, undefined, at.length]}><boxGeometry args={s} /><meshStandardMaterial color={c} metalness={0.35} roughness={0.35} /></instancedMesh>;
}
const grid = (nx: number, nz: number, x: number, z: number, step: number, y: number): V3[] =>
  Array.from({ length: nx * nz }, (_, i) => [x + (i % nx) * step, y, z + Math.floor(i / nx) * step]);

/** The PCB surface (traces and silkscreen) is drawn locally on a canvas: no downloads. */
function usePcbTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 976; c.height = 1220;
    const g = c.getContext('2d')!;
    g.fillStyle = '#111033'; g.fillRect(0, 0, 976, 1220);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = 'rgba(124,58,237,.38)'; g.lineWidth = 2;
    for (let i = 0; i < 260; i++) {
      let x = rnd() * 976, y = rnd() * 1220; g.beginPath(); g.moveTo(x, y);
      x += (rnd() - 0.5) * 260; g.lineTo(x, y); g.lineTo(x + 40, y + 40); g.lineTo(x + 40, y + 40 + rnd() * 120); g.stroke();
    }
    g.fillStyle = '#A78BFA'; g.font = 'bold 22px monospace';
    const label = (t: string, x: number, z: number) => g.fillText(t, (x + 12.2) * 40, (z + 15.25) * 40);
    label('CPU_SOCKET AM5', -4, -3.9); label('A1 A2 B1 B2', 5.2, 0.4); label('PCIEX16', -8, 3.4); label('M2_1', -7, 0.2);
    label('SV-B650  ATX', -10, 14.2); label('SATA', 8.6, 5); label('F_PANEL', 6.4, 13); label('BAT', 1.6, 5.6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }, []);
}

function Motherboard({ open }: { open: boolean }) {
  const pcb = usePcbTexture();
  const pins = useMemo(() => grid(19, 19, -3.36, -9.66, 0.24, 0.62), []);
  const holes = useMemo<V3[]>(() => [[-11.3, .31, -14.3], [11.3, .31, -14.3], [-11.3, .31, 0], [11.3, .31, -1.6], [-11.3, .31, 14.3], [11.3, .31, 14.3]], []);
  const caps = useMemo(() => [...grid(1, 9, -5.2, -11.4, 0.85, .6), ...grid(7, 1, -3.8, -12.1, 0.8, .6)], []);
  return (
    <group>
      <mesh receiveShadow position={[0, 0, 0]}><boxGeometry args={[24.4, 0.4, 30.5]} />
        {[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={i === 2 ? pcb : null} color={i === 2 ? '#ffffff' : '#312E81'} roughness={0.55} metalness={0.15} />)}
      </mesh>
      <Many at={holes} s={[0.8, 0.24, 0.8]} c="#C7A75A" />
      {/* socket, contact pins, retention frame and lever */}
      <Block p={[-1.2, .38, -7.5]} s={[5.4, .36, 5.4]} c="#0F172A" />
      <Many at={pins} s={[.09, .08, .09]} c="#E3C26F" />
      {/* load plate and lever swing up when the socket is opened */}
      <group position={[-1.2, .62, -10.5]} rotation-x={open ? -1.7 : 0}>
        {([[0, 0, 6, .45], [0, 6, 6, .45], [-3, 3, .45, 6], [3, 3, .45, 6]] as const).map(([x, z, w, d], i) => <Block key={i} p={[x, 0, z]} s={[w, .34, d]} c="#94A3B8" metal={0.9} rough={0.3} />)}
      </group>
      <group position={[2.35, .75, -3.9]} rotation-x={open ? 1.2 : 0}><Block p={[0, 0, -3.3]} s={[.18, .18, 6.6]} c="#CBD5E1" metal={1} rough={0.2} /></group>
      <Block p={[-4.1, .44, -4.6]} s={[.5, .12, .5]} c="#FBBF24" />
      <Many at={[[-4.9, .45, -11.2], [2.6, .45, -11.2], [-4.9, .45, -3.8], [2.6, .45, -3.8]]} s={[.6, .5, .6]} c="#CBD5E1" />
      <Many at={caps} s={[.55, .65, .55]} c="#94A3B8" />
      {/* DIMM slots with end latches */}
      {[5.7, 6.8, 7.9, 9].map((x, i) => (
        <group key={x}>
          <Block p={[x, .65, -7.2]} s={[.55, .9, 13.3]} c={i % 2 ? '#7C3AED' : '#1E293B'} />
          <Block p={[x, 1.11, -7.2]} s={[.14, .05, 12.8]} c="#030712" />
          {[-14.1, -.3].map((z) => <Block key={z} p={[x, .95, z]} s={[.6, 1.4, .6]} c="#CBD5E1" />)}
        </group>
      ))}
      {([[-3.6, 2, 9], [-4.5, 7.8, 7.4], [-7, 10.6, 2.6]] as const).map(([x, z, w], i) => (
        <group key={z}>
          <Block p={[x, .75, z]} s={[w, 1.1, .8]} c={i ? '#1E293B' : '#94A3B8'} metal={i ? 0.2 : 0.85} rough={0.35} />
          <Block p={[x, 1.31, z]} s={[w - .5, .05, .2]} c="#030712" />
        </group>
      ))}
      {[-1.4, 12.4].map((z) => <group key={z}><Block p={[-2.5, .4, z]} s={[1, .4, 1.3]} c="#030712" /><Block p={[1.6, .4, z]} s={[.5, .4, .5]} c="#C7A75A" metal={1} /><Block p={[-.4, .24, z]} s={[8, .08, 1.9]} c="#1E293B" /></group>)}
      {[6, 7.2, 8.4, 9.6].map((z) => <group key={z}><Block p={[11.2, .65, z]} s={[1.6, .9, 1]} c="#1E293B" /><Block p={[12.02, .65, z]} s={[.06, .35, .7]} c="#030712" /></group>)}
      {([[11.2, -6, 1.2, 5.2, 2, 12], [-6.4, -14.2, 2.2, 1.1, 4, 2]] as const).map(([x, z, w, d, nx, nz]) => (
        <group key={z}>
          <Block p={[x, .85, z]} s={[w, 1.3, d]} c="#030712" />
          <Many at={grid(nx, nz, x - ((nx - 1) * .42) / 2, z - ((nz - 1) * .42) / 2, .42, 1.52)} s={[.18, .06, .18]} c="#E3C26F" />
        </group>
      ))}
      {/* rear I/O */}
      <Block p={[-11, 2.2, -9]} s={[2.4, 3.8, 8.8]} c="#1E293B" metal={0.7} rough={0.4} />
      {[-12, -10.4, -8.8, -7.2, -5.8].map((z, i) => <Block key={z} p={[-12.22, i % 2 ? 1.4 : 2.6, z]} s={[.08, .9, 1.1]} c={i === 4 ? '#7C3AED' : '#60A5FA'} />)}
      {/* heatsinks: VRM (fins) and chipset */}
      {Array.from({ length: 11 }, (_, i) => <Block key={i} p={[-6.8, 1.45, -11.8 + i * .76]} s={[2, 2.4, .45]} c="#475569" metal={0.85} rough={0.35} />)}
      {Array.from({ length: 8 }, (_, i) => <Block key={i} p={[-4 + i * .8, 1.15, -13.4]} s={[.45, 1.8, 1.5]} c="#475569" metal={0.85} rough={0.35} />)}
      <Block p={[5.2, .7, 7.4]} s={[4.8, 1, 4.8]} c="#334155" metal={0.8} rough={0.3} />
      <Block p={[5.2, 1.23, 7.4]} s={[3.6, .08, .35]} c="#A78BFA" />
      <mesh position={[2.4, .55, 3.6]} castShadow><cylinderGeometry args={[1, 1, .32, 40]} /><meshStandardMaterial color="#E2E8F0" metalness={0.4} roughness={0.3} /></mesh>
      {[0, 2.2].map((z) => <Block key={z} p={[11.2, .65, z]} s={[1, .9, 1.8]} c="#60A5FA" />)}
      <Many at={grid(5, 2, 6.8, 13.7, .6, .65)} s={[.16, .9, .16]} c="#E3C26F" />
    </group>
  );
}

function CameraRig({ view, zone, build }: { view: View; zone?: Zone; build: boolean }) {
  const { camera, controls, invalidate, size } = useThree();
  useEffect(() => {
    const c = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    if (!c) return;
    const far = (size.width < 640 ? 1.6 : 1) * (build ? 1.35 : 1);
    const t: V3 = view.name === 'focus' && zone ? [zone.at[0], 0, zone.at[1]] : [0, 0, view.name === 'angle' ? 1.5 : 0];
    const off: V3 = view.name === 'top' ? [0, 46 * far, 0.1] : view.name === 'io' ? [-34 * far, 14, -12] : view.name === 'focus' ? [6, 13, 13] : [6 * far, 40 * far, 34 * far];
    if (build && view.name !== 'focus') { t[0] = 3; t[2] = 3; }
    c.target.set(...t);
    camera.position.set(t[0] + off[0], t[1] + off[1], t[2] + off[2]);
    c.update(); invalidate();
  }, [view, controls, build, size.width < 640]);
  return null;
}

export default function Scene({ selected, onSelect, view, build }: { selected?: Zone; onSelect: (id: string) => void; view: View; build?: Build }) {
  const small = window.innerWidth < 768;
  return (
    // frameloop="demand": the GPU only draws when something changes.
    <Canvas frameloop="demand" shadows={!small} dpr={[1, small ? 1.25 : 1.75]} camera={{ fov: 40, position: [6, 40, 34] }}>
      <color attach="background" args={['#0A0F2C']} />
      <hemisphereLight args={['#F8FAFC', '#475569', 2.6]} />
      <directionalLight position={[10, 28, 14]} intensity={2.8} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
      <pointLight position={[-18, 8, -10]} color="#7C3AED" intensity={400} />
      <pointLight position={[18, 8, 14]} color="#60A5FA" intensity={300} />
      {(!build || 'board' in build.have) && <Motherboard open={!!build?.open} />}
      {build && <BuildLayer {...build} />}
      <mesh position={[0, -1.2, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[90, 90]} /><meshStandardMaterial color="#0F172A" /></mesh>
      {!build && zones.map((z) => (
        <mesh key={z.id} position={[z.at[0], 0.2 + z.size[1] / 2, z.at[1]]}
          onClick={(e) => { if (e.delta < 6) { e.stopPropagation(); onSelect(z.id); } }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
          <boxGeometry args={z.size} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={selected?.id === z.id ? 0.18 : 0} depthWrite={false} />
          {selected?.id === z.id && <Edges color="#A78BFA" />}
        </mesh>
      ))}
      <OrbitControls makeDefault minDistance={9} maxDistance={90} maxPolarAngle={Math.PI / 2.1} />
      <CameraRig view={view} zone={selected} build={!!build} />
    </Canvas>
  );
}
