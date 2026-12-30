import { useRef, useState } from 'react';

type Props = { done: string[]; held: string; on: boolean; use: (slot: string) => void };
const flat: React.CSSProperties = { position: 'absolute', transformStyle: 'preserve-3d', pointerEvents: 'none' };

/** A solid block built from five CSS faces; z is the height it stands on. */
function Box({ x, y, w, d, h, z = 0, color, top, front, children }: { x: number; y: number; w: number; d: number; h: number; z?: number; color: string; top?: string; front?: React.ReactNode; children?: React.ReactNode }) {
  const face = (s: React.CSSProperties, shade: number, inner?: React.ReactNode) => <div style={{ position: 'absolute', background: color, filter: `brightness(${shade})`, border: '1px solid rgba(248,250,252,.18)', ...s }}>{inner}</div>;
  return (
    <div className="pc-drop" style={{ ...flat, left: x, top: y, width: w, height: d, transform: `translateZ(${z}px)` }}>
      {face({ inset: 0, transform: `translateZ(${h}px)`, background: top ?? color }, 1.15, children)}
      {face({ left: 0, bottom: 0, width: w, height: h, transformOrigin: 'bottom', transform: 'rotateX(-90deg)' }, 0.85, front)}
      {face({ left: 0, top: 0, width: w, height: h, transformOrigin: 'top', transform: 'rotateX(90deg)' }, 0.6)}
      {face({ left: 0, top: 0, width: h, height: d, transformOrigin: 'left', transform: 'rotateY(-90deg)' }, 0.7)}
      {face({ right: 0, top: 0, width: h, height: d, transformOrigin: 'right', transform: 'rotateY(90deg)' }, 0.7)}
    </div>
  );
}
const Fan = ({ size, on }: { size: number; on: boolean }) => (
  <span className={on ? 'pc-spin' : ''} style={{ display: 'block', width: size, height: size, margin: 4, borderRadius: '50%', border: '2px solid #A78BFA', background: 'repeating-conic-gradient(#0F172A 0 30deg, #7C3AED 30deg 50deg)' }} />
);

export function Board3D({ done, held, on, use }: Props) {
  const [turn, setTurn] = useState(-20);
  const drag = useRef({ x: 0, from: 0, down: false, moved: false });
  const has = (id: string) => done.includes(id);
  const cpuSlot = ['cpu', 'paste', 'cooler'].includes(held) ? (held === 'cpu' ? 'cpu' : 'top') : has('cpu') ? 'top' : 'cpu';
  // slot, label, x, y, width, depth, height of the clickable surface, filled
  const spots: [string, string, number, number, number, number, number, boolean][] = [
    ['board', 'Motherboard tray', 30, 200, 90, 40, 10, has('board')],
    [cpuSlot, cpuSlot === 'cpu' ? 'CPU socket' : 'On top of the CPU', 145, 45, 90, 90, has('cooler') ? 80 : 18, has(cpuSlot === 'cpu' ? 'cpu' : 'cooler')],
    ['ram', 'DDR5 slots', 262, 35, 36, 135, has('ram') ? 50 : 11, has('ram')],
    ['ssd', 'M.2 slot', 140, 150, 105, 26, 16, has('ssd')],
    ['gpu', 'PCIe x16 slot', 55, 188, 250, 28, has('gpu') ? 82 : 11, has('gpu')],
    ['cables', 'Power connectors', 340, 80, 48, 90, 24, has('cables')],
    ['psu', 'Power supply bay', 20, 265, 140, 68, has('psu') ? 58 : 2, has('psu')],
  ];

  return (
    <div>
      <div
        className="relative h-[300px] touch-pan-y select-none overflow-hidden rounded-2xl border border-slate-700 bg-[#060919] [--s:.62] sm:h-[460px] sm:[--s:1.05]"
        style={{ perspective: 1200 }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, from: turn, down: true, moved: false }; }}
        onPointerMove={(e) => { const g = drag.current; const dx = e.clientX - g.x; if (g.down && Math.abs(dx) > 6) { g.moved = true; setTurn(Math.max(-70, Math.min(70, g.from + dx / 3))); } }}
        onPointerUp={() => { drag.current.down = false; }}
        onPointerLeave={() => { drag.current.down = false; }}
        onClickCapture={(e) => { if (drag.current.moved) { e.stopPropagation(); drag.current.moved = false; } }}
      >
        <div role="group" aria-label="Computer case" style={{ position: 'absolute', left: '50%', top: '50%', width: 420, height: 340, margin: '-170px 0 0 -210px', transformStyle: 'preserve-3d', transform: `scale3d(var(--s),var(--s),var(--s)) rotateX(52deg) rotateZ(${turn}deg)` }}>
          <div style={{ ...flat, inset: -8, background: '#0F172A', border: '2px solid #334155', borderRadius: 12 }} />
          {has('board') && (
            <Box x={20} y={10} w={385} d={235} h={8} color="#1E1B4B" top="repeating-linear-gradient(90deg, transparent 0 22px, rgba(167,139,250,.28) 22px 23px), repeating-linear-gradient(0deg, #1E1B4B 0 30px, #312E81 30px 31px)">
              <span style={{ position: 'absolute', left: 8, top: 6, color: '#A78BFA', font: '700 11px monospace' }}>SV-B650 DDR5</span>
            </Box>
          )}
          {has('board') && <><Box x={150} y={50} w={80} d={80} h={5} z={8} color="#64748B" /><Box x={270} y={40} w={8} d={130} h={6} z={8} color="#0F172A" /><Box x={60} y={198} w={245} d={9} h={5} z={8} color="#0F172A" /><Box x={24} y={55} w={30} d={90} h={22} z={8} color="#475569" /></>}
          {has('cpu') && <Box x={162} y={62} w={56} d={56} h={5} z={13} color="#CBD5E1"><span style={{ font: '700 11px monospace', color: '#0F172A', padding: 6, display: 'block' }}>CPU</span></Box>}
          {has('paste') && !has('cooler') && <div style={{ ...flat, left: 182, top: 82, width: 16, height: 16, borderRadius: '50%', background: '#E2E8F0', transform: 'translateZ(20px)' }} />}
          {has('cooler') && <Box x={147} y={47} w={86} d={86} h={60} z={18} color="#94A3B8" top="#1E293B" front={<div style={{ height: '100%', background: 'repeating-linear-gradient(0deg,#CBD5E1 0 3px,#475569 3px 7px)' }} />}><Fan size={74} on={on} /></Box>}
          {has('ram') && <Box x={270} y={40} w={9} d={130} h={40} z={10} color="#7C3AED" top="#A78BFA" />}
          {has('ssd') && <Box x={145} y={155} w={95} d={16} h={5} z={8} color="#0E7490"><span style={{ display: 'block', margin: '2px 18px', height: 10, background: '#0F172A' }} /></Box>}
          {has('gpu') && <Box x={60} y={192} w={245} d={22} h={70} z={10} color="#334155" front={<div style={{ display: 'flex', justifyContent: 'space-around' }}><Fan size={56} on={on} /><Fan size={56} on={on} /></div>} />}
          {has('psu') && <Box x={20} y={265} w={135} d={65} h={55} color="#1E293B" top="#334155"><span style={{ display: 'block', padding: 10, font: '700 13px monospace', color: '#F8FAFC' }}>PSU 650W</span></Box>}
          {has('cables') && <><Box x={358} y={95} w={16} d={65} h={14} z={8} color="#F59E0B" /><Box x={155} y={290} w={215} d={9} h={6} color="#F59E0B" /><Box x={362} y={160} w={9} d={139} h={6} color="#F59E0B" /></>}
          {spots.map(([slot, label, x, y, w, h, z, filled]) => (
            <button key={label} aria-label={`${label}${filled ? ' (filled)' : ''}`} title={label} onClick={() => use(slot)}
              style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateZ(${z}px)` }}
              className={`rounded border-2 text-sm font-semibold leading-tight ${filled ? 'border-transparent hover:border-[#60A5FA]' : 'border-dashed border-[#A78BFA] bg-[#7C3AED]/25 text-white'}`}>
              {filled ? '' : label}
            </button>
          ))}
        </div>
      </div>
      <label className="mt-2 flex items-center gap-3 text-sm text-slate-400">Rotate
        <input type="range" min={-70} max={70} value={turn} onChange={(e) => setTurn(Number(e.target.value))} className="flex-1 accent-violet-600" />
      </label>
    </div>
  );
}
