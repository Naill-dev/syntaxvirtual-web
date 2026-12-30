import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesData } from '../../data/servicesData';
import { supabase } from '../../lib/supabaseClient';

type Line = { text: string; cmd?: boolean; href?: string };

const prices: Record<string, [string, number, string]> = {
  webapp: ['Custom web application', 4500, '3–5 weeks'],
  store: ['Headless e-commerce', 5500, '4–6 weeks'],
  website: ['Brand website', 3200, '2–3 weeks'],
  design: ['UI/UX design system', 2800, '2–4 weeks'],
  saas: ['SaaS MVP', 6800, '6–8 weeks'],
};
const commands = ['help', 'services', 'work', 'estimate', 'about', 'contact', 'book', 'lab', 'clear'];
const greeting = 'Welcome to SyntaxVirtual. Type "help" or tap a command.';

export const CodeTerminal: React.FC<{ onOpenBooking: () => void }> = ({ onOpenBooking }) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [boot, setBoot] = useState(0);
  const past = useRef<string[]>([]);
  const at = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (boot >= greeting.length) return;
    const t = setTimeout(() => setBoot(boot + 1), 25);
    return () => clearTimeout(t);
  }, [boot]);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines]);

  const print = (...out: (string | Line)[]) =>
    setLines((l) => [...l, ...out.map((o) => (typeof o === 'string' ? { text: o } : o))]);

  const run = async (raw: string) => {
    const input = raw.trim().toLowerCase();
    if (!input) return;
    past.current.push(input);
    at.current = past.current.length;
    setValue('');
    const [cmd, arg] = input.split(/\s+/);
    if (cmd === 'clear') return setLines([]);
    print({ text: input, cmd: true });
    switch (cmd) {
      case 'help':
        return print('services – what we build', 'work – latest projects', 'estimate <type> – price and timeline', 'about – who we are', 'contact – go to the inquiry form', 'book – request a call', 'lab – open Syntax Lab', 'clear – empty the screen');
      case 'services':
        return print(...servicesData.map((s) => `• ${s.title}`));
      case 'work': {
        print('Loading projects…');
        const { data, error } = await supabase.from('portfolio').select('title, live_demo_url').order('created_at', { ascending: false }).limit(5);
        if (error) return print('Could not load projects. Please try again.');
        if (!data?.length) return print('No published projects yet.');
        return print(...data.map((p) => ({ text: `• ${p.title}`, href: p.live_demo_url || undefined })));
      }
      case 'estimate': {
        const p = Object.prototype.hasOwnProperty.call(prices, arg) ? prices[arg] : null;
        return print(p ? `${p[0]}: from $${p[1].toLocaleString('en-US')}, ${p[2]}` : `Usage: estimate ${Object.keys(prices).join(' | ')}`);
      }
      case 'about':
        return print('SyntaxVirtual is a web engineering studio founded by Nail Mammadov.');
      case 'contact':
        print('Opening the inquiry form…');
        return document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      case 'book':
        print('Opening the call request…');
        return onOpenBooking();
      case 'lab':
        return navigate('/lab');
      default:
        return print(`Unknown command: ${cmd}. Type "help".`);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at.current = Math.max(0, Math.min(past.current.length, at.current + (e.key === 'ArrowUp' ? -1 : 1)));
      setValue(past.current[at.current] ?? '');
    }
    const match = value && commands.find((c) => c.startsWith(value) && c !== value);
    if (e.key === 'Tab' && !e.shiftKey && match) { e.preventDefault(); setValue(match); }
  };

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700/60 bg-[#060919] font-mono text-sm shadow-glow-md">
      <div className="flex items-center gap-2 border-b border-slate-800 bg-surface-200 px-4 py-3" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-red-500" /><span className="h-3 w-3 rounded-full bg-amber-500" /><span className="h-3 w-3 rounded-full bg-emerald-500" />
        <span className="ml-2 text-xs text-slate-400">syntaxvirtual — terminal</span>
      </div>
      <div ref={box} role="log" aria-live="polite" className="h-64 space-y-1 overflow-y-auto p-4 text-slate-300">
        <p className="text-accent-lavender">{greeting.slice(0, boot)}</p>
        {lines.map((l, i) => (
          <p key={i} className={`break-words ${l.cmd ? 'pt-2 text-white' : ''}`}>
            {l.cmd && <span className="text-emerald-400">$ </span>}
            {l.href && /^https?:\/\//.test(l.href) ? <a href={l.href} target="_blank" rel="noreferrer" className="text-electric-light underline">{l.text}</a> : l.text}
          </p>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(value); }} className="flex items-center gap-2 border-t border-slate-800 px-4 py-3">
        <span className="text-emerald-400" aria-hidden="true">$</span>
        <input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey} aria-label="Terminal command" placeholder="help" autoComplete="off" autoCapitalize="off" spellCheck={false} className="w-full bg-transparent text-base text-white placeholder-slate-600 sm:text-sm" />
      </form>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {['help', 'services', 'work', 'estimate webapp', 'book'].map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-accent-lavender hover:text-white">{c}</button>
        ))}
      </div>
    </div>
  );
};
