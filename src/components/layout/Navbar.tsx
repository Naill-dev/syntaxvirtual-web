import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Sparkles, PhoneCall } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import logoImage from '../../assets/logo.png';
import { LabButton } from '../ui/LabButton';

interface NavbarProps {
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking }) => {
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const movePill = (e: React.SyntheticEvent<HTMLElement>) => setPill({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth });
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [siteSettings, setSiteSettings] = useState<{ logo_url?: string; site_name?: string } | null>(null);

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('logo_url, site_name')
      .eq('id', 'global')
      .single()
      .then(({ data }) => setSiteSettings(data || null));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      const sections = ['hero', 'services', 'portfolio', 'estimator', 'about', 'process', 'blog', 'testimonials', 'contact'];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Services', href: '/#services' },
    { label: 'Work', href: '/#portfolio' },
    { label: 'Estimator', href: '/#estimator' },
    { label: 'About', href: '/#about' },
    { label: 'Process', href: '/#process' },
    { label: 'Insights', href: '/#blog' },
    { label: 'Reviews', href: '/#testimonials' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-300/85 backdrop-blur-xl border-b border-slate-800/80 shadow-glass py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <a href="/" className="flex items-center group focus:outline-none">
          <img
            src={siteSettings?.logo_url || logoImage}
            alt={siteSettings?.site_name || "SyntaxVirtual Logo"}
            className="h-[85px] sm:h-[105px] md:h-[120px] w-auto object-contain flex-shrink-0 group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_0_8px_rgba(124,58,237,0.3)]"
          />
        </a>

        {/* Desktop Navigation Links */}
        <nav onMouseLeave={() => setPill((p) => ({ ...p, w: 0 }))} onBlur={() => setPill((p) => ({ ...p, w: 0 }))} className="relative hidden lg:flex items-center space-x-1 bg-surface-200/60 border border-slate-800/80 px-4 py-1.5 rounded-full backdrop-blur-md">
          {navLinks.map((link) => {
            const sectionId = link.href.replace('/#', '');
            const isActive = activeSection === sectionId;
            return (
              <a
                key={link.label}
                href={link.href}
                onMouseEnter={movePill}
                onFocus={movePill}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-accent-purple/20 border border-accent-purple/40 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <span aria-hidden="true" className="m-pill" style={{ transform: `translateX(${pill.x}px) scaleX(${pill.w})`, opacity: pill.w ? 1 : 0 }} />
        </nav>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">

          <button
            onClick={onOpenBooking}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-surface-100/60 hover:bg-surface-100 border border-slate-700/60 transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5 text-accent-lavender" />
            <span>Book Call</span>
          </button>

          <LabButton />

          <a
            href="/#contact"
            className="relative group overflow-hidden rounded-xl p-px font-medium text-xs focus:outline-none"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent-purple via-electric-DEFAULT to-accent-violet group-hover:opacity-100 transition-opacity" />
            <div className="relative px-4 py-2 rounded-[11px] bg-[#0B1120] group-hover:bg-opacity-80 transition-all flex items-center gap-1.5 text-white shadow-glow-sm">
              <Sparkles className="w-3.5 h-3.5 text-accent-light animate-pulse" />
              <span>Start Project</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-accent-lavender group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white bg-surface-100/60 border border-slate-800 focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-[#0B1120]/95 backdrop-blur-2xl px-6 py-6 m-drop">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-surface-100/60 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-slate-800/80 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full py-2.5 rounded-xl text-xs font-medium text-center text-slate-200 bg-surface-100 border border-slate-700/60 flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-4 h-4 text-accent-lavender" />
                Schedule Discovery Call
              </button>
              
              <LabButton isMobile className="justify-center" />

              <a
                href="/#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl text-xs font-medium text-center text-white bg-gradient-to-r from-accent-purple to-electric-DEFAULT shadow-glow-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Start a Project
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
