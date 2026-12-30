import { useLabStore } from '../../stores/labStore';
import toast from 'react-hot-toast';

const ext = { javascript: 'js', cpp: 'cpp', python: 'py', sql: 'sql', html: 'html' };
const btn = 'rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-[#F8FAFC] hover:border-[#A78BFA]';

export function Toolbar() {
  const { code, htmlCode, cssCode, jsCode, language, setLanguage, layout, setLayout, run } = useLabStore();
  const save = () => {
    const text = language === 'html' ? `<style>\n${cssCode}\n</style>\n${htmlCode}\n<script>\n${jsCode}\n</script>` : code;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text]));
    a.download = `syntax-lab.${ext[language]}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const share = async () => {
    const data = encodeURIComponent(JSON.stringify({ language, code, htmlCode, cssCode, jsCode }));
    try { await navigator.clipboard.writeText(`${location.origin}/lab/playground#${data}`); toast.success('Link copied'); }
    catch { toast.error('Could not copy the link'); }
  };
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#0F172A] px-4 py-2">
      <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as typeof language)} className="rounded-lg border border-slate-700 bg-[#0A0F2C] px-3 py-1.5 text-sm">
        <option value="javascript">JavaScript</option><option value="cpp">C++</option><option value="python">Python</option><option value="sql">SQL</option><option value="html">Web (HTML/CSS/JS)</option>
      </select>
      {language !== 'html' && <button onClick={run} className="rounded-lg bg-[#7C3AED] px-5 py-1.5 text-sm font-semibold text-white">Run</button>}
      {language === 'cpp' && <span className="text-xs text-slate-400">Your code is sent to wandbox.org to compile.</span>}
      <span className="flex-1" />
      <button onClick={() => setLayout(layout === 'horizontal' ? 'vertical' : 'horizontal')} className={`${btn} hidden md:block`}>Layout</button>
      <button onClick={save} className={btn}>Save</button>
      <button onClick={share} className={btn}>Share</button>
    </div>
  );
}
