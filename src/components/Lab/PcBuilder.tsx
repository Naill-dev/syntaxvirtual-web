import { useState } from 'react';
import { Board3D } from './Board3D';

type Part = { id: string; name: string; slot: string; needs: string[]; why: string; info: string };
const P = (id: string, name: string, slot: string, needs: string[], why: string, info: string): Part => ({ id, name, slot, needs, why, info });

const parts = [
  P('cooler', 'CPU cooler', 'top', ['paste'], 'Apply thermal paste on the CPU first, or heat cannot pass to the cooler.', 'The cooler carries heat away from the CPU.'),
  P('ram', 'DDR5 RAM', 'ram', ['board'], 'RAM goes into the motherboard, so place the motherboard first.', 'RAM holds what the computer is working on right now. Push until both clips click.'),
  P('board', 'Motherboard', 'board', [], '', 'The motherboard connects every other part.'),
  P('psu', 'Power supply', 'psu', [], '', 'The power supply turns wall power into the voltages the parts need.'),
  P('cpu', 'CPU', 'cpu', ['board'], 'The CPU socket is on the motherboard, so place the motherboard first.', 'The CPU runs instructions. Match the triangle mark; never force it.'),
  P('gpu', 'Graphics card', 'gpu', ['board'], 'The card plugs into the motherboard, so place the motherboard first.', 'The graphics card draws the picture.'),
  P('ddr4', 'DDR4 RAM', 'ram', ['never'], 'DDR4 does not fit a DDR5 slot: the notch is in a different place. Always check the motherboard manual.', ''),
  P('paste', 'Thermal paste', 'top', ['cpu'], 'Thermal paste goes on top of the CPU, so install the CPU first.', 'A small dot, about the size of a grain of rice, is enough.'),
  P('ssd', 'M.2 SSD', 'ssd', ['board'], 'The M.2 slot is on the motherboard, so place the motherboard first.', 'The SSD stores the operating system and files.'),
  P('cables', 'Power cables', 'cables', ['board', 'psu'], 'Cables run from the power supply to the motherboard. Install both first.', 'Connect the 24-pin, the CPU 8-pin and the graphics card power.'),
];
const slots = [['board', 'Motherboard tray'], ['cpu', 'CPU socket'], ['top', 'On top of the CPU'], ['ram', 'DDR5 slots'], ['ssd', 'M.2 slot'], ['gpu', 'PCIe x16 slot'], ['psu', 'Power supply bay'], ['cables', 'Power connectors']];
const symptoms: [string, string][] = [
  ['psu', 'Nothing happens: there is no power supply.'], ['board', 'Nothing happens: there is no motherboard.'], ['cables', 'Nothing happens: power is not connected to the motherboard.'],
  ['cpu', 'Fans spin, but there is no picture: the CPU is missing.'], ['cooler', 'It starts, overheats and shuts down: the CPU has no cooler.'],
  ['ram', 'The board beeps or lights its DRAM LED: no memory.'], ['gpu', 'No signal on the monitor: this CPU has no built-in graphics.'], ['ssd', 'The screen says “No boot device found”: there is no drive.'],
];
const faults = [
  { slot: 'ram', symptom: 'The PC turns on, beeps repeatedly and shows no picture.', fix: 'A RAM stick was loose. Reseat it until both clips click.' },
  { slot: 'gpu', symptom: 'Fans spin, but the monitor says “No signal”.', fix: 'The graphics card was not fully seated.' },
  { slot: 'cables', symptom: 'You press Power and nothing happens at all.', fix: 'The 24-pin cable was unplugged.' },
  { slot: 'top', symptom: 'It starts, then shuts down after about a minute.', fix: 'The cooler was loose, so the CPU overheated.' },
  { slot: 'ssd', symptom: 'The screen says “No boot device found”.', fix: 'The SSD had slipped out of its slot.' },
];
const btn = 'rounded-lg border px-4 py-3 text-sm';

export function PcBuilder() {
  const [list, setList] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [held, setHeld] = useState('');
  const [fault, setFault] = useState(-1);
  const [booted, setBooted] = useState(false);
  const [msg, setMsg] = useState('Unplug the power and touch bare metal to release static. Then pick a part.');

  const use = (slot: string) => {
    if (fault >= 0) {
      if (faults[fault].slot !== slot) return setMsg(`That part is fine. Think again: ${faults[fault].symptom}`);
      setFault(-1);
      return setMsg(`Fixed. ${faults[fault].fix}`);
    }
    const p = parts.find((x) => x.id === held);
    if (!p) return setMsg('Pick a part first, then choose where it goes.');
    if (p.slot !== slot) return setMsg(`The ${p.name} does not go there.`);
    if (!p.needs.every((n) => done.includes(n))) return setMsg(p.why);
    setDone([...done, p.id]); setHeld(''); setBooted(false); setMsg(p.info);
  };
  const power = () => {
    if (fault >= 0) return setMsg(faults[fault].symptom);
    const missing = symptoms.find(([id]) => !done.includes(id));
    setBooted(!missing);
    setMsg(missing ? missing[1] : 'It works. The PC passes its start-up test and boots.');
  };
  const reset = () => { setDone([]); setHeld(''); setFault(-1); setBooted(false); setMsg('Pick a part, then choose where it goes.'); };
  const breakIt = () => { const n = Math.floor(Math.random() * faults.length); setFault(n); setBooted(false); setMsg(`${faults[n].symptom} Select the place you would check.`); };

  return (
    <div className="space-y-5">
      <p role="status" className="sticky top-2 z-10 rounded-lg border border-[#A78BFA] bg-[#0F172A] p-4">{msg}</p>
      <div className="flex flex-wrap gap-2" aria-label="Parts" role="group">
        {parts.filter((p) => !done.includes(p.id)).map((p) => (
          <button key={p.id} aria-pressed={held === p.id} onClick={() => { setHeld(p.id); setMsg(`${p.name} selected. Where does it go?`); }}
            className={`${btn} ${held === p.id ? 'border-[#A78BFA] bg-[#7C3AED] text-white' : 'border-slate-700 bg-[#0F172A]'}`}>{p.name}</button>
        ))}
      </div>
      <button onClick={() => setList(!list)} className={`${btn} border-slate-700`}>{list ? 'Show 3D view' : 'Show simple view'}</button>
      {!list ? <Board3D done={done} held={held} on={booted} use={use} /> : (
      <div role="group" aria-label="Computer case" className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-700 bg-[#0F172A] p-3 sm:p-5">
        {slots.map(([id, label]) => {
          const inside = parts.filter((p) => p.slot === id && done.includes(p.id));
          return (
            <button key={id} onClick={() => use(id)} className={`${btn} min-h-[5rem] text-left ${inside.length ? 'border-[#60A5FA] bg-[#60A5FA]/10' : 'border-dashed border-slate-600'}`}>
              <span className="block text-xs text-slate-400">{label}</span>
              <span className="font-semibold">{inside.map((p) => p.name).join(' + ') || 'Empty'}</span>
            </button>
          );
        })}
      </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={power} className={`${btn} border-transparent bg-[#7C3AED] font-semibold text-white`}>Power on</button>
        {booted && <button onClick={breakIt} className={`${btn} border-[#A78BFA]`}>Practise a fault</button>}
        <button onClick={reset} className={`${btn} border-slate-700`}>Start again</button>
        <span className="text-sm text-slate-400">{done.length} / {parts.length - 1} installed</span>
      </div>
    </div>
  );
}
