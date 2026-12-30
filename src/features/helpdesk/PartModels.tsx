import { useMemo } from 'react';
import * as THREE from 'three';
import { spots, type V3 } from './hardware';

type BProps = { p?: V3; s: V3; c: string; o?: number; m?: number };
const B = ({ p = [0, 0, 0], s, c, o = 1, m = 0.2 }: BProps) => (
  <mesh position={p} castShadow={o === 1}><boxGeometry args={s} /><meshStandardMaterial color={c} metalness={m} roughness={0.45} transparent={o < 1} opacity={o} /></mesh>
);
const Fan = ({ r, p, rot = [0, 0, 0] }: { r: number; p: V3; rot?: V3 }) => (
  <group position={p} rotation={rot}>
    <mesh rotation-x={Math.PI / 2}><torusGeometry args={[r, r * 0.08, 8, 32]} /><meshStandardMaterial color="#A78BFA" /></mesh>
    {Array.from({ length: 9 }, (_, i) => <group key={i} rotation-y={(i / 9) * Math.PI * 2}><mesh position={[r * 0.55, 0, 0]} rotation-x={0.5}><boxGeometry args={[r * 0.75, 0.08, r * 0.38]} /><meshStandardMaterial color="#334155" /></mesh></group>)}
    <mesh><cylinderGeometry args={[r * 0.25, r * 0.25, 0.4, 20]} /><meshStandardMaterial color="#7C3AED" /></mesh>
  </group>
);
/** A cable from the power supply (or board) to a connector, drawn as real tubes. */
function Cable({ from, to, c, wires, sata }: { from: V3; to: V3; c: string; wires: number; sata: boolean }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(...from), new THREE.Vector3((from[0] + to[0]) / 2 + (sata ? 0 : 2), Math.max(from[1], to[1]) + (sata ? 1.6 : 3), (from[2] + to[2]) / 2), new THREE.Vector3(to[0], to[1] + (sata ? 0.6 : 1.2), to[2]), new THREE.Vector3(...to)]), [from, to, sata]);
  return (
    <group>
      {Array.from({ length: wires }, (_, i) => <mesh key={i} position={[(i - (wires - 1) / 2) * 0.32, 0, 0]}><tubeGeometry args={[curve, 40, 0.13, 6]} /><meshStandardMaterial color={c} /></mesh>)}
      <B p={to} s={sata ? [1, 0.45, wires > 1 ? 1.9 : 1.2] : [wires * 0.32 + 0.4, 0.9, 1]} c={sata && wires === 1 ? c : '#030712'} />
      {sata && wires === 1 && <B p={from} s={[1, 0.45, 1.2]} c={c} />}
    </group>
  );
}
const PSU: V3 = [-2, 2, 17];

function Shape({ id }: { id: string }) {
  switch (id) {
    case 'board': return <B s={[24.4, 0.4, 30.5]} c="#312E81" />;
    case 'cpu': return <><B p={[0, 0.15, 0]} s={[4.6, 0.25, 4.6]} c="#166534" /><B p={[0, 0.4, 0]} s={[3.8, 0.3, 3.8]} c="#CBD5E1" m={0.5} /><B p={[-2, 0.3, 2]} s={[0.4, 0.08, 0.4]} c="#FBBF24" /></>;
    case 'paste': return <mesh scale={[1, 0.3, 1]} position-y={0.1}><sphereGeometry args={[0.8, 20, 12]} /><meshStandardMaterial color="#D1D5DB" /></mesh>;
    case 'cooler': return <>{Array.from({ length: 12 }, (_, i) => <B key={i} p={[0, 0.8 + i * 0.45, 0]} s={[5.6, 0.16, 5.6]} c="#94A3B8" m={0.5} />)}<B p={[0, 3.2, 0]} s={[1.4, 5.4, 1.4]} c="#B45309" m={0.5} /><Fan r={2.6} p={[0, 6.5, 0]} /></>;
    case 'ram1': case 'ram2': return <><B p={[0, 1.6, 0]} s={[0.25, 3, 13.3]} c="#0F172A" /><B p={[0, 2.1, 0]} s={[0.55, 2.2, 13]} c="#7C3AED" m={0.4} /><B p={[0, 0.2, -0.6]} s={[0.3, 0.3, 11]} c="#FBBF24" /></>;
    case 'intel': return <><B p={[0, 0.15, 0]} s={[4.2, 0.25, 5]} c="#1D4ED8" /><B p={[0, 0.4, 0]} s={[3.2, 0.3, 4]} c="#CBD5E1" m={0.5} /></>;
    case 'ddr4': return <><B p={[0, 1.6, 0]} s={[0.4, 3, 13.3]} c="#166534" /><B p={[0, 0.2, 0.8]} s={[0.5, 0.3, 11]} c="#FBBF24" /></>;
    case 'm2': return <><B p={[0, 0.15, 0]} s={[8, 0.15, 2.2]} c="#14532D" />{[-2.4, 0.2, 2.6].map((x) => <B key={x} p={[x, 0.35, 0]} s={[1.9, 0.25, 1.6]} c="#030712" />)}</>;
    case 'gpu': return <><B p={[3, 5, -0.4]} s={[22, 8, 0.25]} c="#111827" /><B p={[3, 5, 0.6]} s={[22, 7.4, 1.6]} c="#1E293B" m={0.4} />{[-3.5, 3, 9.5].map((x) => <Fan key={x} r={2.8} p={[x, 5, 1.55]} rot={[Math.PI / 2, 0, 0]} />)}<B p={[-8.2, 4, 0]} s={[0.3, 11, 2.6]} c="#CBD5E1" m={0.5} /></>;
    case 'case': return <><B s={[36, 0.3, 45]} c="#111827" />{([[-18, 0, 0.4, 45], [18, 0, 0.4, 45], [0, -22.5, 36, 0.4], [0, 22.5, 36, 0.4]] as const).map(([x, z, w, d], i) => <B key={i} p={[x, 2.5, z]} s={[w, 5, d]} c="#475569" o={0.35} />)}</>;
    case 'psu': return <><B p={[0, 3, 0]} s={[14, 6, 6]} c="#1E293B" m={0.4} /><Fan r={2.4} p={[-2, 6.2, 0]} /></>;
    case 'ssd': return <><B p={[0, 0.5, 0]} s={[5, 0.7, 7]} c="#334155" m={0.5} /><B p={[0, 0.9, 0]} s={[3.6, 0.05, 4]} c="#60A5FA" /></>;
    case 'hdd': return <><B p={[0, 1.2, 0]} s={[6, 2.2, 9]} c="#64748B" m={0.5} /><mesh position={[0, 2.35, -0.8]}><cylinderGeometry args={[2.4, 2.4, 0.1, 32]} /><meshStandardMaterial color="#CBD5E1" metalness={0.5} /></mesh></>;
    case 'fans': return <>{[0, 9, 18].map((z) => <Fan key={z} r={3.6} p={[0, 4, z]} rot={[0, 0, Math.PI / 2]} />)}</>;
    default: return <B p={[0, 0.5, 0]} s={[2.2, 0.9, 1.4]} c="#F59E0B" />;
  }
}

const cables: Record<string, [V3, string, number]> = { atx24: [PSU, '#1F2937', 6], eps8: [PSU, '#F59E0B', 4], gpupwr: [PSU, '#374151', 4], satadata_ssd: [[15, 0.1, 1], '#DC2626', 1], satadata_hdd: [[14.5, 0.5, 9], '#DC2626', 1], satapwr_ssd: [PSU, '#FACC15', 3], satapwr_hdd: [PSU, '#FACC15', 3] };

export function PartModel({ id, spot, preview, turn = 0 }: { id: string; spot: string; preview?: V3; turn?: number }) {
  const cable = cables[id];
  if (cable && !preview) return <Cable from={cable[0]} to={spots[spot]} c={cable[1]} wires={cable[2]} sata={id.startsWith('sata')} />;
  return <group position={preview ?? spots[spot]} rotation-y={(-turn * Math.PI) / 2}><Shape id={id} /></group>;
}
