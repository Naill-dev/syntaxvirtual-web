import { useEffect, useMemo, useRef, useState } from 'react';
import { useLabStore } from '../../stores/labStore';
import { runCode, stop } from '../../lib/labRunner';

export function OutputPanel() {
  const { code, htmlCode, cssCode, jsCode, language, runTimestamp } = useLabStore();
  const [lines, setLines] = useState<string[]>([]);
  const [stdin, setStdin] = useState('');
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const add = (s: string) => setLines((l) => [...l.slice(-499), s]);
  const web = language === 'html';

  useEffect(() => { setLines([]); setBusy(false); return stop; }, [language]);
  useEffect(() => {
    if (!runTimestamp || web) return;
    setLines([]); setBusy(true);
    runCode(code, language, add, () => setBusy(false), stdin);
  }, [runTimestamp]);
  useEffect(() => {
    const hear = (e: MessageEvent) => e.source === frame.current?.contentWindow && add(String(e.data));
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, []);

  const doc = useMemo(() => `<style>${cssCode}</style>${htmlCode}<script>console.log=(...a)=>parent.postMessage(a.join(' '),'*');onerror=m=>console.log('Error: '+m)<\/script><script>${jsCode}<\/script>`, [htmlCode, cssCode, jsCode]);
  useEffect(() => { if (web) setLines([]); }, [doc]);

  return (
    <div className="flex h-full w-full flex-col bg-[#0F172A]">
      {web && <iframe ref={frame} title="Live preview" sandbox="allow-scripts allow-modals" srcDoc={doc} className="min-h-0 flex-[2] bg-white" />}
      {language === 'cpp' && <textarea aria-label="Program input" placeholder="Input for cin (optional)" rows={2} value={stdin} onChange={(e) => setStdin(e.target.value)} className="border-b border-slate-800 bg-[#0A0F2C] p-3 font-mono text-sm" />}
      <div className="border-y border-slate-800 px-4 py-2 text-xs text-[#A78BFA]">Console{busy && ' — running…'}</div>
      <pre role="log" aria-live="polite" className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-sm text-[#F8FAFC]">{lines.join('\n') || (busy ? '' : web ? 'No console output yet.' : 'Press Run or Ctrl+Enter.')}</pre>
    </div>
  );
}
