import { Link } from 'react-router-dom';

const cards = [
  ['playground', 'Playground', 'Run JavaScript, C++, Python, SQL and HTML/CSS in your browser.'],
  ['tools', 'Tools', 'Regex tester, SQL builder, mock API data and starter code.'],
  ['simulators', 'Simulators', 'Build a PC, find faults, and watch how sorting and networks work.'],
  ['helpdesk', 'Helpdesk lab', 'Explore a 3D ATX motherboard and learn what every part does.'],
  ['snippets', 'Snippets', 'Copy useful code and keep your own.'],
];

export function LabLanding() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-4xl font-extrabold sm:text-6xl">SyntaxVirtual Lab</h1>
      <p className="mt-4 text-lg text-slate-300">Developer tools that run entirely in your browser.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {cards.map(([to, title, text]) => (
          <Link key={to} to={`/lab/${to}`} className="rounded-2xl border border-slate-800 bg-[#0F172A] p-7 transition hover:-translate-y-1 hover:border-[#A78BFA]">
            <h2 className="text-xl font-bold">{title}</h2><p className="mt-2 text-slate-300">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
