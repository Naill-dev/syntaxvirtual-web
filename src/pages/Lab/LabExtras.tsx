import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PcBuilder } from '../../components/Lab/PcBuilder';
import toast from 'react-hot-toast';
import { useLabStore } from '../../stores/labStore';

const box = 'w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 font-mono text-sm';
const btn = 'rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-[#A78BFA] disabled:opacity-40';
const on = 'rounded-lg bg-[#7C3AED] px-4 py-2 text-sm text-white';
const copy = (t: string) => navigator.clipboard.writeText(t).then(() => toast.success('Copied'), () => toast.error('Could not copy'));

function Page({ title, tabs, tab, setTab, children }: { title: string; tabs: string[]; tab: string; setTab: (t: string) => void; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      <div className="flex flex-wrap gap-2">{tabs.map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className={t === tab ? on : btn}>{t}</button>)}</div>
      {children}
    </div>
  );
}

const starts: Record<string, string> = { Regex: '\\b\\w+@\\w+\\.\\w+\\b', 'SQL builder': 'users: id integer, name text, email text', 'Mock API': 'id:number, name:string, active:boolean', Boilerplate: 'UserCard' };

function make(tool: string, a: string, text: string): string {
  if (tool === 'Regex') { const m = [...text.matchAll(new RegExp(a, 'g'))].map((x) => x[0]); return `${m.length} match(es)\n${m.join('\n')}`; }
  if (tool === 'SQL builder') {
    const [table, cols = ''] = a.split(':');
    const c = cols.split(',').map((x) => x.trim().split(/\s+/)).filter((x) => x[0]);
    if (!c.length) return 'Format: table: column type, column type';
    return `CREATE TABLE ${table.trim()} (\n${c.map(([n, t = 'text']) => `  ${n} ${t}`).join(',\n')}\n);\n\nINSERT INTO ${table.trim()} (${c.map((x) => x[0]).join(', ')})\nVALUES (${c.map(([, t]) => (/int|num|real/i.test(t || '') ? '1' : "'sample'")).join(', ')});`;
  }
  if (tool === 'Mock API') {
    const f = a.split(',').map((x) => x.split(':').map((s) => s.trim())).filter((x) => x[0]);
    return JSON.stringify([1, 2, 3].map((i) => Object.fromEntries(f.map(([n, t]) => [n, t === 'number' ? i : t === 'boolean' ? i % 2 === 1 : `${n} ${i}`]))), null, 2);
  }
  const n = a.replace(/\W/g, '') || 'Example';
  return `// React\nexport function ${n}() {\n  return <div>${n}</div>;\n}\n\n// Express\napp.get('/${n.toLowerCase()}', (req, res) => res.json({ ok: true }));\n\n# FastAPI\n@app.get("/${n.toLowerCase()}")\ndef read_${n.toLowerCase()}():\n    return {"ok": True}`;
}

export function ToolsPage() {
  const [tool, setTool] = useState('Regex');
  const [a, setA] = useState(starts.Regex);
  const [text, setText] = useState('Write to hello@example.com or team@syntax.dev');
  let result: string;
  try { result = make(tool, a, text); } catch (e) { result = (e as Error).message; }
  return (
    <Page title="Tools" tabs={Object.keys(starts)} tab={tool} setTab={(t) => { setTool(t); setA(starts[t]); }}>
      <input aria-label={`${tool} input`} value={a} onChange={(e) => setA(e.target.value)} className={box} />
      {tool === 'Regex' && <textarea aria-label="Test text" rows={4} value={text} onChange={(e) => setText(e.target.value.slice(0, 5000))} className={box} />}
      <pre data-testid="result" className={`${box} overflow-auto`}>{result}</pre>
      <button onClick={() => copy(result)} className={on}>Copy result</button>
    </Page>
  );
}

type Frame = { bars: number[]; hot: number[] };
function sortFrames(kind: string, input: number[]) {
  const a = [...input], f: Frame[] = [{ bars: input, hot: [] }];
  const swap = (i: number, j: number) => { [a[i], a[j]] = [a[j], a[i]]; f.push({ bars: [...a], hot: [i, j] }); };
  if (kind === 'Bubble sort') for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - i - 1; j++) { if (a[j] > a[j + 1]) swap(j, j + 1); }
  if (kind === 'Insertion sort') for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && a[j - 1] > a[j]; j--) swap(j - 1, j);
  if (kind === 'Quick sort') (function q(l: number, h: number) { if (l >= h) return; let p = l; for (let i = l; i < h; i++) if (a[i] < a[h]) swap(i, p++); swap(p, h); q(l, p - 1); q(p + 1, h); })(0, a.length - 1);
  return f;
}
const random = () => Array.from({ length: 18 }, () => 8 + Math.floor(Math.random() * 92));
const about: Record<string, string> = {
  'PC building': 'Helpdesk practice: assemble a computer, power it on, then find the fault. Tap a part, then tap its place.',
  'Bubble sort': 'Sorting puts numbers in order. Bubble sort compares neighbours and swaps them until the largest reach the end. Press Play and watch the blue bars.',
  'Insertion sort': 'Takes one number at a time and moves it left into its correct place, like sorting playing cards.',
  'Quick sort': 'Picks one number, puts smaller ones before it and larger ones after it, then repeats on each side. Usually much faster.',
  'Stack and queue': 'Two ways to hold a list. A stack removes the newest item first (like Undo); a queue removes the oldest first (like a line in a shop).',
  'Network request': 'What happens between typing a website address and seeing the page. Press Step to follow each message.',
};
const steps = ['DNS: browser asks for the server address', 'TCP: client sends SYN', 'TCP: server replies SYN-ACK', 'TCP: client sends ACK', 'TLS: keys are agreed', 'HTTP: GET /', 'HTTP: 200 OK with the page'];

export function SimulatorsPage() {
  const [tab, setTab] = useState('PC building');
  const [data, setData] = useState(random);
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [items, setItems] = useState<number[]>([1, 2, 3]);
  const sorting = tab.endsWith('sort');
  const frames = sorting ? sortFrames(tab, data) : [];
  const last = sorting ? frames.length - 1 : steps.length - 1;
  const frame = frames[Math.min(i, frames.length - 1)];
  useEffect(() => {
    if (!play) return;
    if (i >= last) return setPlay(false);
    const t = setTimeout(() => setI(i + 1), sorting ? 90 : 900);
    return () => clearTimeout(t);
  }, [play, i, last, sorting]);
  const reset = () => { setI(0); setPlay(false); };
  const next = Math.max(0, ...items) + 1;
  return (
    <Page title="Simulators" tabs={['PC building', 'Bubble sort', 'Insertion sort', 'Quick sort', 'Stack and queue', 'Network request']} tab={tab} setTab={(t) => { setTab(t); reset(); }}>
      <p className="max-w-2xl text-slate-300">{about[tab]}</p>
      {tab === 'PC building' ? <PcBuilder /> : tab === 'Stack and queue' ? (
        <>
          <div className="flex min-h-[4rem] flex-wrap gap-2" data-testid="items">{items.map((n) => <span key={n} className="rounded-lg bg-[#7C3AED] px-5 py-4">{n}</span>)}</div>
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={items.length > 11} onClick={() => setItems([...items, next])}>Add to end</button>
            <button className={btn} disabled={!items.length} onClick={() => setItems(items.slice(0, -1))}>Stack: pop last</button>
            <button className={btn} disabled={!items.length} onClick={() => setItems(items.slice(1))}>Queue: remove first</button>
          </div>
        </>
      ) : (
        <>
          {sorting ? (
            <div className="flex h-64 items-end gap-1" role="img" aria-label={`Step ${i} of ${last}`}>
              {frame.bars.map((h, n) => <div key={n} style={{ height: `${h}%` }} className={`flex-1 rounded-t ${frame.hot.includes(n) ? 'bg-[#60A5FA]' : 'bg-[#7C3AED]'}`} />)}
            </div>
          ) : (
            <ol className="space-y-2">{steps.map((s, n) => <li key={s} className={`rounded-lg border px-4 py-3 text-sm ${n <= i ? 'border-[#A78BFA]' : 'border-slate-800 text-slate-500'}`}>{s}</li>)}</ol>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button className={on} onClick={() => { if (i >= last) setI(0); setPlay(!play); }}>{play ? 'Pause' : 'Play'}</button>
            <button className={btn} disabled={i >= last} onClick={() => setI(i + 1)}>Step</button>
            <button className={btn} onClick={() => { reset(); if (sorting) setData(random()); }}>Reset</button>
            <span className="text-sm text-slate-400">Step {i} / {last}</span>
          </div>
        </>
      )}
    </Page>
  );
}

type Snippet = { title: string; code: string };
const builtIn: Snippet[] = [
  { title: 'Debounce', code: 'const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };' },
  { title: 'Group by key', code: 'const groupBy = (list, key) => list.reduce((o, x) => ((o[x[key]] ||= []).push(x), o), {});' },
  { title: 'Fetch with timeout', code: 'const get = (url) => fetch(url, { signal: AbortSignal.timeout(5000) }).then((r) => r.json());' },
];

export function SnippetsPage() {
  const navigate = useNavigate();
  const [own, setOwn] = useState<Snippet[]>(() => { try { return JSON.parse(localStorage.getItem('lab-snippets') || '[]'); } catch { return []; } });
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [tab, setTab] = useState('Built in');
  useEffect(() => { try { localStorage.setItem('lab-snippets', JSON.stringify(own)); } catch { /* storage unavailable */ } }, [own]);
  return (
    <Page title="Snippets" tabs={['Built in', 'My snippets']} tab={tab} setTab={setTab}>
      {tab === 'My snippets' && (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); setOwn([{ title, code }, ...own]); setTitle(''); setCode(''); }}>
          <input required aria-label="Title" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className={box} />
          <textarea required aria-label="Code" placeholder="Code" rows={3} value={code} onChange={(e) => setCode(e.target.value)} className={box} />
          <button className={on}>Save snippet</button>
          <p className="text-xs text-slate-400">Saved only in this browser.</p>
        </form>
      )}
      {(tab === 'Built in' ? builtIn : own).map((s, n) => (
        <article key={`${s.title}-${n}`} className="space-y-3 rounded-2xl border border-slate-800 p-4">
          <h2 className="font-bold">{s.title}</h2>
          <pre className={`${box} overflow-auto`}>{s.code}</pre>
          <div className="flex gap-2">
            <button className={btn} onClick={() => copy(s.code)}>Copy</button>
            <button className={btn} onClick={() => { useLabStore.getState().setLanguage('javascript'); useLabStore.getState().setCode(s.code); navigate('/lab/playground'); }}>Open in Playground</button>
            {tab === 'My snippets' && <button className={btn} onClick={() => setOwn(own.filter((_, k) => k !== n))}>Delete</button>}
          </div>
        </article>
      ))}
    </Page>
  );
}
