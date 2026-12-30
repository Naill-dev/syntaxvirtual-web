import { Link, NavLink, Outlet } from 'react-router-dom';
import logo from '../../assets/logo.png';

export function LabLayout() {
  return (
    <div className="min-h-screen bg-[#0A0F2C] text-[#F8FAFC]">
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4">
        <Link to="/" aria-label="SyntaxVirtual home" className="flex h-14 items-center overflow-hidden"><img src={logo} alt="" className="h-20 w-auto max-w-none" /></Link>
        <Link to="/lab" className="font-semibold text-[#A78BFA]">Syntax Lab</Link>
      </header>
      <nav aria-label="Lab" className="flex h-14 items-center gap-1 overflow-x-auto border-b border-slate-800 px-2 sm:px-4">
        {['playground', 'tools', 'simulators', 'helpdesk', 'snippets'].map((p) => (
          <NavLink key={p} to={`/lab/${p}`} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm capitalize ${isActive ? 'bg-[#7C3AED] text-white' : 'text-slate-300 hover:text-white'}`}>{p}</NavLink>
        ))}
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
