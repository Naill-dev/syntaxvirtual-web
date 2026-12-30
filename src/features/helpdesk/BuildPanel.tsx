import { byId, parts, required, type Installed, type Socket } from './hardware';
import type { Lang, Text } from './zones';

interface Props { lang: Lang; have: Installed; held: string; message: Text | null; pick: (id: string, drag: boolean) => void; place: (spot: string) => void; take: (id: string) => void; reset: () => void; socket: Socket; toggle: () => void; rotate: () => void; }
const btn = 'rounded-lg border border-slate-700 px-3 py-2 text-sm hover:border-[#A78BFA]';

export function BuildPanel({ lang, have, held, message, pick, place, take, reset, socket, toggle, rotate }: Props) {
  const az = lang === 'az';
  return (
    <div className="space-y-3">
      <p role="status" className="min-h-[4rem] rounded-2xl border border-[#A78BFA] bg-[#0F172A] p-4 text-sm">{message?.[lang] ?? (az ? 'Hissəni 3D səhnəyə sürüşdürün və ya seçib bənövşəyi yerə toxunun. Ana platadan başlayın.' : 'Drag a part into the 3D scene, or select it and tap the violet position. Start with the motherboard.')}</p>
      {'board' in have && (
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={toggle}>{socket.open ? (az ? 'Soket qolunu bağla' : 'Close socket lever') : (az ? 'Soket qolunu aç' : 'Open socket lever')}</button>
          {held === 'cpu' && !('cpu' in have) && <button className={btn} onClick={rotate}>{az ? 'CPU-nu döndər' : 'Rotate CPU'} ({socket.turn * 90}°)</button>}
        </div>
      )}
      {held && !(held in have) && (
        <div role="group" aria-label="Positions" className="flex flex-wrap gap-2">
          {byId(held).spots.map((s) => <button key={s} className={`${btn} bg-[#7C3AED] text-white`} onClick={() => place(s)}>{az ? 'Quraşdır' : 'Install'}{byId(held).spots.length > 1 ? ` ${s}` : ''}</button>)}
        </div>
      )}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>{Object.keys(have).length} / {required().length} {az ? 'quraşdırılıb' : 'installed'}</span>
        <button className={btn} onClick={reset}>{az ? 'Yenidən' : 'Start again'}</button>
      </div>
      <ul aria-label="Inventory" className="grid max-h-[55vh] grid-cols-2 gap-2 overflow-y-auto lg:grid-cols-1">
        {parts.map((p) => (
          <li key={p.id}>
            {p.id in have ? (
              <button className={`${btn} w-full border-[#60A5FA] text-left`} onClick={() => take(p.id)}>✓ {p.name[lang]} <span className="text-slate-400">· {az ? 'çıxar' : 'remove'}</span></button>
            ) : (
              <button aria-pressed={held === p.id} className={`${btn} w-full cursor-grab text-left ${held === p.id ? 'bg-[#7C3AED] text-white' : ''}`}
                onPointerDown={(e) => { if (e.pointerType !== 'touch') { e.preventDefault(); pick(p.id, true); } }} onClick={() => pick(p.id, false)}>{p.name[lang]}</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
