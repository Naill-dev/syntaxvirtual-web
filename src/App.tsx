import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { supabase } from './lib/supabaseClient';
import { Home } from './pages/Home';
import { Toaster } from 'react-hot-toast';

import { ArticlePage } from './pages/ArticlePage';

const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const LabLayout = lazy(() => import('./pages/Lab/LabLayout').then(m => ({ default: m.LabLayout })));
const LabLanding = lazy(() => import('./pages/Lab/LabLanding').then(m => ({ default: m.LabLanding })));
const PlaygroundPage = lazy(() => import('./pages/Lab/Playground/PlaygroundPage').then(m => ({ default: m.PlaygroundPage })));
const ToolsPage = lazy(() => import('./pages/Lab/LabExtras').then(m => ({ default: m.ToolsPage })));
const SimulatorsPage = lazy(() => import('./pages/Lab/LabExtras').then(m => ({ default: m.SimulatorsPage })));
const SnippetsPage = lazy(() => import('./pages/Lab/LabExtras').then(m => ({ default: m.SnippetsPage })));
const HelpdeskPage = lazy(() => import('./features/helpdesk/HelpdeskPage').then(m => ({ default: m.HelpdeskPage })));
function App() {
  const location = useLocation();

  useEffect(() => {
    // Log page view on route change
    const logPageView = async () => {
      await supabase.from('page_views').insert([{
        page_path: location.pathname,
        user_agent: navigator.userAgent
      }]);
    };
    logPageView();
  }, [location.pathname]);

  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#0f172a',
          color: '#fff',
          border: '1px solid #1e293b',
        },
      }} />
      <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog/:slug" element={<ArticlePage />} />
        <Route path="/dashboard/*" element={<Dashboard />} />
        
        {/* Lab Routes */}
        <Route path="/lab" element={<LabLayout />}>
          <Route index element={<LabLanding />} />
          <Route path="playground" element={<PlaygroundPage />} />
          <Route path="tools/*" element={<ToolsPage />} />
          <Route path="simulators/*" element={<SimulatorsPage />} />
          <Route path="helpdesk" element={<HelpdeskPage />} />
          <Route path="snippets" element={<SnippetsPage />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
