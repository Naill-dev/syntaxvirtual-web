import { useEffect } from 'react';
import { Toolbar } from '../../../components/Lab/Toolbar';
import { SplitPane } from '../../../components/Lab/SplitPane';
import { CodeEditor } from '../../../components/Lab/CodeEditor';
import { OutputPanel } from '../../../components/Lab/OutputPanel';
import { useLabStore } from '../../../stores/labStore';

export function PlaygroundPage() {
  const layout = useLabStore((s) => s.layout);
  useEffect(() => {
    // A shared link fills the editors; nothing runs until the visitor presses Run (web preview is sandboxed).
    try {
      const d = JSON.parse(decodeURIComponent(location.hash.slice(1)));
      if (['javascript', 'cpp', 'python', 'sql', 'html'].includes(d.language)) useLabStore.setState({ language: d.language, code: String(d.code), htmlCode: String(d.htmlCode), cssCode: String(d.cssCode), jsCode: String(d.jsCode), runTimestamp: 0 });
    } catch { /* no shared code */ }
  }, []);
  return (
    <div className="flex h-[calc(100dvh-7rem)] flex-col">
      <Toolbar />
      <div className="min-h-0 flex-1">
        <SplitPane direction={window.innerWidth < 768 ? 'vertical' : layout}><CodeEditor /><OutputPanel /></SplitPane>
      </div>
    </div>
  );
}
