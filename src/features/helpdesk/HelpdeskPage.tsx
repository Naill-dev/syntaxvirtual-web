import { lazy, Suspense, useEffect, useState } from 'react';
import { zones, type Lang } from './zones';
import type { View } from './Scene';
import { install, lever, remove, type Installed, type Result } from './hardware';
import { BuildPanel } from './BuildPanel';
import { InfoPanel } from './InfoPanel';
import { infoKey } from './info';
import { nextStep } from './guide';
import { post, scenarios, solved, startCase, type Case, type Post } from './diag';
import { BootScreen } from './BootScreen';
import { required } from './hardware';
import { buildScore, caseScore, load, percent, save, type Level } from './progress';

const Scene = lazy(() => import('./Scene'));
const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
const btn = 'rounded-lg border border-slate-700 px-3 py-2 text-sm hover:border-[#A78BFA]';

export function HelpdeskPage() {
  const [init] = useState(load);
  const [level, setLevel] = useState<Level>(init.level);
  const [best, setBest] = useState(init.best);
  const [slips, setSlips] = useState(init.slips);
  const [helped, setHelped] = useState(init.helped);
  const [id, setId] = useState('');
  const [lang, setLang] = useState<Lang>('en');
  const [view, setView] = useState<View>({ name: 'angle', n: 0 });
  const [webgl] = useState(hasWebGL);
  const zone = zones.find((z) => z.id === id);
  const go = (name: View['name']) => setView((v) => ({ name, n: v.n + 1 }));
  const [learn, setLearn] = useState('board');
  const [guided, setGuided] = useState(false);
  const about = (next: string) => { if (infoKey(next)) setLearn(infoKey(next)); };
  const select = (next: string) => { setId(next); about(next); };
  const [mode, setMode] = useState<'explore' | 'build'>('explore');
  const [have, setHave] = useState<Installed>(init.have);
  const [held, setHeld] = useState('');
  const [dragging, setDragging] = useState(false);
  const [socket, setSocket] = useState(init.socket);
  const [message, setMessage] = useState<Result['message'] | null>(null);
  const [loose, setLoose] = useState<string[]>(init.loose);
  const [ticket, setTicket] = useState<Case | null>(init.ticket);
  const [boot, setBoot] = useState<Post | null>(null);
  const [report, setReport] = useState(init.report);
  useEffect(() => save({ have, loose, socket, ticket, report, level, slips, helped, best }), [have, loose, socket, ticket, report, level, slips, helped, best]);
  const apply = (r: Result) => {
    setHave(r.have); setMessage(r.message); if (r.ok) setHeld('');
    if (!r.ok) setSlips((n) => n + 1);
    const gone = Object.keys(have).filter((part) => !(part in r.have));
    if (gone.length) setLoose((l) => l.filter((part) => !gone.includes(part)));
    setTicket((t) => t && { ...t, reseats: t.reseats + gone.length, mistakes: t.mistakes + (r.ok ? 0 : 1) });
  };
  const clear = () => { setSlips(0); setHelped(false); setLoose([]); setTicket(null); setReport(false); setMessage(null); setHeld(''); };
  const open = (n: number) => {
    clear();
    if (n < 0) return setHave({});
    const c = startCase(n);
    setHave(c.have); setLoose(c.loose); setTicket(c.ticket); setSocket({ open: false, turn: 0 }); setGuided(false);
  };
  const powerOn = () => {
    setBoot(post(have, socket, loose));
    setTicket((t) => t && !report ? { ...t, tests: t.tests + 1 } : t);
    if (ticket && !report && solved(have, loose)) {
      setReport(true);
      const score = caseScore({ ...ticket, tests: ticket.tests + 1 });
      setBest((b) => ({ ...b, [ticket.id]: Math.max(score, b[ticket.id] ?? 0) }));
    }
    const result = post(have, socket, loose);
    if (!ticket && result.state === 'ok' && result.temp < 90 && required().every((p) => p.id in have)) setBest((b) => ({ ...b, build: Math.max(buildScore(slips, helped), b.build ?? 0) }));
  };
  const place = (spot: string) => held && apply(install(have, held, spot, socket));
  const drop = (spot: string | null) => { setDragging(false); if (spot) place(spot); };
  const toggle = () => { const r = lever(have, socket); setSocket(r.socket); setMessage(r.message); };
  const pick = (next: string, drag: boolean) => { setHeld(next); setDragging(drag); setMessage(null); about(next); };
  const step = nextStep(have, socket);
  const build = mode === 'build' ? { have, held, dragging, turn: socket.turn, open: socket.open, loose, marks: level !== 'advanced', place, drop } : undefined;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Helpdesk hardware lab</h1>
        <div className="flex gap-2">{(['explore', 'build'] as const).map((m) => <button key={m} aria-pressed={mode === m} onClick={() => { setMode(m); setId(''); go('angle'); }} className={`${btn} capitalize ${mode === m ? 'bg-[#7C3AED] text-white' : ''}`}>{m}</button>)}</div>
        <div className="flex gap-2">{(['en', 'az'] as const).map((l) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`${btn} ${lang === l ? 'bg-[#7C3AED] text-white' : ''}`}>{l.toUpperCase()}</button>)}</div>
      </div>
      {mode === 'build' && (
        <div className="sticky top-2 z-10 mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-3 text-sm">
          <select aria-label="Level" value={level} onChange={(e) => { setLevel(e.target.value as Level); setGuided(false); }} className="rounded-lg border border-slate-700 bg-[#0A0F2C] px-3 py-2">
            <option value="beginner">{lang === 'az' ? 'Başlanğıc' : 'Beginner'}</option><option value="intermediate">{lang === 'az' ? 'Orta' : 'Intermediate'}</option><option value="advanced">{lang === 'az' ? 'Qabaqcıl Helpdesk' : 'Advanced Helpdesk'}</option>
          </select>
          <button disabled={level !== 'beginner'} aria-pressed={guided} onClick={() => { setGuided(!guided); if (!guided && !ticket) setHelped(true); }} className={`${btn} ${guided ? 'bg-[#7C3AED] text-white' : ''}`}>{lang === 'az' ? 'Bələdçi' : 'Guided tutorial'}</button>
          {!guided ? <span className="text-slate-400">{lang === 'az' ? 'Sərbəst yığma' : 'Free assembly'}</span> : step ? (
            <>
              <span aria-live="polite" data-testid="step" data-spot={step.spot}>{step.n}/{step.total}. {step.text[lang]}</span>
              <button className={btn} onClick={() => (step.lever ? toggle() : pick(step.part!, false))}>{lang === 'az' ? 'Göstər' : 'Show me'}</button>
            </>
          ) : <span role="note">{lang === 'az' ? 'Yığma tamamlandı.' : 'Assembly complete.'}</span>}
        </div>
      )}
      {mode === 'build' && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <button onClick={powerOn} className={`${btn} border-transparent bg-[#7C3AED] font-semibold text-white`}>⏻ {lang === 'az' ? 'Kompüteri işə sal' : 'Power on'}</button>
          <select aria-label="Scenario" value={ticket?.id ?? -1} onChange={(e) => open(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2">
            <option value={-1}>{lang === 'az' ? 'Nasazlıq ssenarisi seçin' : 'Choose a fault scenario'}</option>
            {scenarios.map((s, i) => <option key={i} value={i}>{s.name[lang]}</option>)}
          </select>
          {ticket && !report && level !== 'advanced' && <button className={btn} onClick={() => { setTicket({ ...ticket, hints: 1 }); setMessage(scenarios[ticket.id].hint); }}>{lang === 'az' ? 'İpucu' : 'Hint'}</button>}
          {ticket && report && (
            <p role="note" aria-label="Report" className="w-full rounded-lg border border-[#60A5FA] p-3">{lang === 'az'
              ? `Həll edildi. Səbəb: ${scenarios[ticket.id].causes[ticket.cause].why.az} Yoxlama: ${ticket.tests}, çıxarılan hissə: ${ticket.reseats}, səhv: ${ticket.mistakes}, ipucu: ${ticket.hints}.`
              : `Solved. Cause: ${scenarios[ticket.id].causes[ticket.cause].why.en} Power tests: ${ticket.tests}, parts removed: ${ticket.reseats}, mistakes: ${ticket.mistakes}, hints: ${ticket.hints}.`}</p>
          )}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-300">
        <label className="flex items-center gap-2">{lang === 'az' ? 'İrəliləyiş' : 'Progress'} <progress aria-label="Completion" value={percent(best)} max={100} className="h-2 w-40 accent-violet-600" /> {percent(best)}%</label>
        <span data-testid="scores">{lang === 'az' ? 'Yığma' : 'Build'}: {best.build ?? '–'}. {lang === 'az' ? 'Ssenarilər' : 'Scenarios'}: {scenarios.map((s, i) => `${s.name.en[0]} ${best[i] ?? '–'}`).join(', ')}</span>
        <button className={btn} onClick={() => setBest({})}>{lang === 'az' ? 'Nəticələri sil' : 'Reset scores'}</button>
      </div>
      {boot && <BootScreen terse={level === 'advanced'} result={boot} lang={lang} close={() => setBoot(null)} />}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="3D motherboard" className="min-w-0">
          <div className="h-[55vh] min-h-[320px] overflow-hidden rounded-2xl border border-slate-800 bg-[#0A0F2C] lg:h-[68vh]">
            {webgl ? <Suspense fallback={<p role="status" className="p-6">Loading 3D lab…</p>}><Scene selected={zone} onSelect={select} view={view} build={build} /></Suspense>
              : <p role="alert" className="p-6">This device cannot show 3D graphics (WebGL). You can still explore every part from the list.</p>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btn} onClick={() => go('angle')}>Reset view</button>
            <button className={btn} onClick={() => go('top')}>Top</button>
            <button className={btn} onClick={() => go('io')}>I/O side</button>
            <button className={btn} disabled={!zone} onClick={() => go('focus')}>Zoom to selected</button>
          </div>
          <p className="mt-2 text-xs text-slate-400">Drag to rotate, scroll or pinch to zoom, right-drag or two fingers to pan.</p>
          <InfoPanel id={learn} lang={lang} onChange={setLearn} />
        </section>
        <aside className="min-w-0 space-y-4">
          {mode === 'build' ? <BuildPanel lang={lang} have={have} held={held} message={message} place={place}
            pick={pick} take={(p) => apply(remove(have, p, socket))}
            socket={socket} toggle={toggle} rotate={() => setSocket({ ...socket, turn: (socket.turn + 1) % 4 })}
            reset={() => { clear(); setSocket({ open: false, turn: 2 }); setHave({}); setHeld(''); setMessage(null); }} /> : <>
          <div aria-live="polite" className="min-h-[9rem] rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
            <h2 className="font-bold text-[#A78BFA]">{zone ? zone.name[lang] : lang === 'en' ? 'Select a part' : 'Hissə seçin'}</h2>
            <p className="mt-2 text-sm text-slate-300">{zone ? zone.info[lang] : lang === 'en' ? 'Click the board or use the list.' : 'Plataya klikləyin və ya siyahıdan seçin.'}</p>
          </div>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {zones.map((z) => <li key={z.id}><button aria-pressed={z.id === id} onClick={() => { select(z.id); go('focus'); }} className={`${btn} w-full text-left ${z.id === id ? 'bg-[#7C3AED] text-white' : ''}`}>{z.name[lang]}</button></li>)}
          </ul>
          </>}
        </aside>
      </div>
    </div>
  );
}
