import { byId } from './hardware';
import { info } from './info';
import type { Lang } from './zones';

const labels = { en: ['Function', 'How it works', 'Where', 'Compatibility', 'Common mistake', 'Helpdesk tip'], az: ['Funksiyası', 'Necə işləyir', 'Harada', 'Uyğunluq', 'Tipik səhv', 'Helpdesk məsləhəti'] };
const title = (k: string, lang: Lang) => byId({ ram: 'ram1', satadata: 'satadata_ssd', satapwr: 'satapwr_ssd' }[k] ?? k).name[lang].replace(/ (1 \(DDR5\)|→ SSD)/, '');

export function InfoPanel({ id, lang, onChange }: { id: string; lang: Lang; onChange: (id: string) => void }) {
  return (
    <section aria-label="Component information" className="mt-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
      <label className="flex flex-wrap items-center gap-3 font-bold">{lang === 'az' ? 'Hissə haqqında' : 'Learn about'}
        <select value={id} onChange={(e) => onChange(e.target.value)} className="rounded-lg border border-slate-700 bg-[#0A0F2C] px-3 py-2 text-sm font-normal">
          {Object.keys(info).map((k) => <option key={k} value={k}>{title(k, lang)}</option>)}
        </select>
      </label>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {info[id][lang === 'az' ? 1 : 0].split('|').map((text, i) => <div key={i}><dt className="text-xs text-[#A78BFA]">{labels[lang][i]}</dt><dd className="text-sm text-slate-300">{text}</dd></div>)}
      </dl>
    </section>
  );
}
