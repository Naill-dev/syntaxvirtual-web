import type { Language } from '../stores/labStore';

// Code runs in a Web Worker: it cannot touch the page or the login session, and can be stopped.
const source = `
const CDN='https://cdn.jsdelivr.net/npm/'; let py, SQL;
const show=v=>typeof v==='string'?v:JSON.stringify(v)??String(v);
const out=(...a)=>postMessage({line:a.map(show).join(' ')});
console.log=console.info=console.warn=console.error=out;
onmessage=async({data:{code,language}})=>{
  try{
    if(language==='python'&&!py){importScripts(CDN+'pyodide@0.26.4/pyodide.js');py=await loadPyodide({indexURL:CDN+'pyodide@0.26.4/'});py.setStdout({batched:out});py.setStderr({batched:out});}
    if(language==='sql'&&!SQL){importScripts(CDN+'sql.js@1.10.3/dist/sql-wasm.js');SQL=await initSqlJs({locateFile:f=>CDN+'sql.js@1.10.3/dist/'+f});}
    postMessage({start:true});
    if(language==='python') await py.runPythonAsync(code);
    else if(language==='sql'){const db=new SQL.Database();for(const r of db.exec(code))out([r.columns,...r.values].map(x=>x.join(' | ')).join('\\n'));db.close();}
    else await new (Object.getPrototypeOf(async()=>{}).constructor)(code)();
  }catch(e){out('Error: '+e.message)}
  postMessage({done:true});
};`;

let worker: Worker | null = null;
let timer = 0;
let remote: AbortController | null = null;

// C++ cannot run in the browser, so real GCC on wandbox.org compiles and runs it.
async function runCpp(code: string, stdin: string, onLine: (s: string) => void, onDone: () => void) {
  const c = (remote = new AbortController());
  const t = window.setTimeout(() => c.abort('timeout'), 30000);
  try {
    const res = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: c.signal,
      body: JSON.stringify({ compiler: 'gcc-head', code, stdin, options: 'warning' }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const r = await res.json();
    onLine([r.compiler_error, r.program_output, r.program_error, r.signal].filter(Boolean).join('\n') || `No output (exit code ${r.status}).`);
  } catch {
    if (c.signal.aborted && c.signal.reason !== 'timeout') return;
    onLine('The C++ compiler service did not respond. Try again in a moment.');
  } finally { clearTimeout(t); }
  onDone();
}

export function runCode(code: string, language: Language, onLine: (s: string) => void, onDone: () => void, stdin = '') {
  stop();
  if (language === 'cpp') { runCpp(code, stdin, onLine, onDone); return; }
  worker ??= new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
  const limit = (ms: number, why: string) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { worker?.terminate(); worker = null; onLine(why); onDone(); }, ms);
  };
  limit(60000, 'The runtime could not be loaded. Check your connection.');
  worker.onmessage = ({ data }) => {
    if (data.start) limit(8000, 'Stopped: the code ran longer than 8 seconds.');
    else if (data.done) { clearTimeout(timer); timer = 0; onDone(); }
    else onLine(data.line);
  };
  worker.postMessage({ code, language });
}
export function stop() { remote?.abort(); remote = null; if (timer) { clearTimeout(timer); timer = 0; worker?.terminate(); worker = null; } }
