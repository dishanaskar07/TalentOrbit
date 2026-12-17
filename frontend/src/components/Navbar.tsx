import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-navy-950/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-500 shadow-lg shadow-violet-600/30 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              TalentOrbit
            </span>
            <span className="rounded-md border border-violet-400/30 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-violet-300">
              AI
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 text-[13px] font-medium text-slate-300 md:flex">
          <a href="#features" className="hover:text-white transition-colors">Modules</a>
          <a href="#roles" className="hover:text-white transition-colors">Ecosystem</a>
          <a href="#geniffy" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <BrainCircuit className="h-3.5 w-3.5 text-cyan-400" />
            Geniffy Memory
          </a>
          <a href="#analytics" className="hover:text-white transition-colors">Analytics</a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link
              to="/dashboard"
              className="gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Open Workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.07] hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="gradient-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900/95 px-4 py-4 space-y-3 md:hidden backdrop-blur-xl">
          <a href="#features" onClick={() => setMobileOpen(false)} className="block text-sm text-slate-300 hover:text-white">Modules</a>
          <a href="#roles" onClick={() => setMobileOpen(false)} className="block text-sm text-slate-300 hover:text-white">Ecosystem</a>
          <a href="#geniffy" onClick={() => setMobileOpen(false)} className="block text-sm text-slate-300 hover:text-white">Geniffy Memory</a>
          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <Link to="/dashboard" className="gradient-btn rounded-xl px-4 py-2.5 text-center text-sm font-semibold">
                Open Workspace
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=login" className="rounded-xl border border-white/15 px-4 py-2.5 text-center text-sm font-medium text-white">
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="gradient-btn rounded-xl px-4 py-2.5 text-center text-sm font-semibold">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
