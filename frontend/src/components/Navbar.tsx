import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-obsidian-700 bg-obsidian-950 text-linen-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="font-display text-lg font-bold tracking-tight text-linen-50">
          TalentOrbit
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-linen-300 md:flex">
          <a href="#inspector" className="hover:text-linen-50 transition-colors">Match Inspector</a>
          <a href="#modules" className="hover:text-linen-50 transition-colors">Modules</a>
          <a href="#memory" className="hover:text-linen-50 transition-colors">Memory</a>
          <Link to="/auth?mode=login" className="hover:text-linen-50 transition-colors">Sign In</Link>
        </nav>

        <div className="hidden items-center md:flex">
          <Link
            to={user ? '/dashboard' : '/auth?mode=register'}
            className="rounded-md bg-pine-700 px-4 py-2 text-sm font-medium text-linen-50 hover:bg-pine-600 transition-colors"
          >
            {user ? 'Open Workspace' : 'Get Started'}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-2 text-linen-200 hover:bg-obsidian-800 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-obsidian-700 bg-obsidian-900 px-4 py-4 space-y-3 md:hidden">
          <a href="#inspector" onClick={() => setMobileOpen(false)} className="block text-sm text-linen-200">Match Inspector</a>
          <a href="#modules" onClick={() => setMobileOpen(false)} className="block text-sm text-linen-200">Modules</a>
          <a href="#memory" onClick={() => setMobileOpen(false)} className="block text-sm text-linen-200">Memory</a>
          <Link
            to={user ? '/dashboard' : '/auth?mode=register'}
            className="block rounded-md bg-pine-700 px-4 py-2.5 text-center text-sm font-medium text-linen-50"
          >
            {user ? 'Open Workspace' : 'Get Started'}
          </Link>
        </div>
      )}
    </header>
  );
};
