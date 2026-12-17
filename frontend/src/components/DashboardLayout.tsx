import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  BrainCircuit,
  Briefcase,
  ClipboardList,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Target,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  end?: boolean;
  highlight?: boolean;
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/dashboard/profile', label: 'My Profile', icon: UserIcon },
    ],
  },
  {
    label: 'AI Modules',
    items: [
      { to: '/dashboard/resume', label: 'AI Resume Builder', icon: FileText },
      { to: '/dashboard/jobs', label: 'Job & Internship Finder', icon: Briefcase },
      { to: '/dashboard/freelance', label: 'Freelancer Marketplace', icon: Layers },
      { to: '/dashboard/talent-finder', label: 'AI Talent Finder', icon: Users },
      { to: '/dashboard/skill-gap', label: 'Skill Gap Analyzer', icon: Target },
    ],
  },
  {
    label: 'Tracking & Memory',
    items: [
      { to: '/dashboard/saved', label: 'Saved Opportunities', icon: Bookmark },
      { to: '/dashboard/applications', label: 'Application Tracker', icon: ClipboardList },
      { to: '/dashboard/memory', label: 'Geniffy Memory', icon: BrainCircuit, highlight: true },
      { to: '/dashboard/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleBadge = (user?.role || 'student').replace('_', ' ').toUpperCase();
  const initials = (user?.full_name || 'TO')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-navy-950 text-white border-r border-white/[0.08]">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.08]">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 shadow-lg shadow-violet-600/30">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold tracking-tight text-white">TalentOrbit AI</div>
            <div className="font-mono text-[10px] font-semibold text-cyan-300">{roleBadge}</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-lg shadow-violet-600/20'
                          : item.highlight
                          ? 'text-cyan-300 hover:bg-cyan-500/10'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.08] p-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 border border-white/[0.08]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.full_name}</div>
            <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="font-display text-sm font-bold text-navy-900">
                {user?.full_name}
              </h2>
              <p className="text-[11px] text-slate-500">
                TalentOrbit Workspace · <span className="font-semibold text-violet-700">{roleBadge}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard/memory"
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50/90 px-3.5 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-100 transition-colors shadow-sm"
            >
              <BrainCircuit className="h-3.5 w-3.5 text-cyan-600" />
              Geniffy Memory
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
