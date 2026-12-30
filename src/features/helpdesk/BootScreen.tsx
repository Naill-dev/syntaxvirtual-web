import { useEffect, useRef, useState } from 'react';
import type { Post } from './diag';
import type { Lang } from './zones';

export function BootScreen({ result, lang, close, terse }: { terse: boolean; result: Post; lang: Lang; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(0);
  const [device, setDevice] = useState(result.drives[0] ?? '');
  const [booted, setBooted] = useState('');
  const lines = ['SyntaxVirtual UEFI  SV-B650', 'CPU .......... 8-core AM5 processor', `Memory ....... ${result.ramGb} GB DDR5 (${result.ramGb === 32 ? 'dual' : 'single'} channel)`, 'Graphics ..... PCIe x16 card', `Storage ...... ${result.drives.length} drive(s)`, result.reason.en];
  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => {
    if (shown >= lines.length) return;
    const t = setTimeout(() => setShown(shown + 1), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250);
    return () => clearTimeout(t);
  }, [shown]);
  const ok = result.state === 'ok';
  return (
    <dialog ref={ref} onClose={close} aria-label="Virtual boot" className="w-[calc(100%-2rem)] max-w-xl rounded-xl border border-[#60A5FA] bg-[#030712] p-5 font-mono text-sm text-[#F8FAFC] backdrop:bg-black/80">
      {!ok ? (
        <div role="alert" className="py-8 text-center"><p className="text-lg text-red-400">{result.state === 'nopower' ? 'NO POWER' : result.state === 'nodisplay' ? 'NO SIGNAL' : result.state === 'restart' ? 'RESTARTING…' : 'THERMAL SHUTDOWN'}</p>{!terse && <p className="mt-3">{result.reason[lang]}</p>}</div>
      ) : booted ? (
        <p role="status" className="py-10 text-center">{booted}</p>
      ) : (
        <>
          {lines.slice(0, shown).map((l) => <p key={l}>{l}</p>)}
          {shown >= lines.length && (
            <fieldset className="mt-4 border-t border-slate-700 pt-3">
              <legend className="text-[#A78BFA]">Hardware monitor: CPU {result.temp} °C. Boot device:</legend>
              {result.drives.map((d) => <label key={d} className="block py-1"><input type="radio" name="boot" checked={device === d} onChange={() => setDevice(d)} /> {d}</label>)}
              {!result.drives.length && <p className="text-red-400">No boot device found</p>}
              <button disabled={!device} onClick={() => setBooted(device.startsWith('NVMe') ? 'Operating system loaded. Welcome.' : `No operating system on ${device}. Restart and choose the NVMe SSD.`)} className="mt-3 rounded bg-[#7C3AED] px-4 py-2 disabled:opacity-40">Save & boot</button>
            </fieldset>
          )}
        </>
      )}
      <button onClick={() => ref.current?.close()} className="mt-4 rounded border border-slate-600 px-4 py-2">{lang === 'az' ? 'Bağla' : 'Close'}</button>
    </dialog>
  );
}
