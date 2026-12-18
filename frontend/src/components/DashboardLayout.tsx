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
    label: 'Modules',
    items: [
      { to: '/dashboard/resume', label: 'Resume Builder', icon: FileText },
      { to: '/dashboard/jobs', label: 'Job & Internship Finder', icon: Briefcase },
      { to: '/dashboard/freelance', label: 'Freelancer Marketplace', icon: Layers },
      { to: '/dashboard/talent-finder', label: 'Talent Finder', icon: Users },
      { to: '/dashboard/skill-gap', label: 'Skill Gap Analyzer', icon: Target },
    ],
  },
  {
    label: 'Tracking & Memory',
    items: [
      { to: '/dashboard/saved', label: 'Saved Opportunities', icon: Bookmark },
      { to: '/dashboard/applications', label: 'Application Tracker', icon: ClipboardList },
      { to: '/dashboard/memory', label: 'Geniffy Memory', icon: BrainCircuit },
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

  const roleLabel = (user?.role || 'student').replace('_', ' ');

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-obsidian-950 text-linen-50 border-r border-obsidian-700">
      <div className="flex items-center justify-between px-5 py-4 border-b border-obsidian-700">
        <Link to="/" className="font-display text-lg font-bold tracking-tight text-linen-50">
          TalentOrbit
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1.5 text-linen-300 hover:bg-obsidian-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-xs font-medium text-linen-300/60">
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
                      `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-pine-700 text-linen-50 border-l-2 border-brass-500'
                          : 'text-linen-200 hover:bg-obsidian-800 hover:text-linen-50'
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

      <div className="border-t border-obsidian-700 p-4">
        <div className="mb-3">
          <div className="text-sm font-medium text-linen-50 truncate">{user?.full_name}</div>
          <div className="text-xs text-linen-300/75 truncate">{user?.email}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-obsidian-700 py-2 text-xs font-medium text-linen-200 hover:bg-obsidian-800 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-linen-100 text-obsidian-950">
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-linen-300 bg-linen-50 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-linen-300 p-2 text-obsidian-800 hover:bg-linen-100 lg:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm">
              <span className="font-semibold text-obsidian-950">{user?.full_name}</span>
              <span className="mx-2 text-linen-300">/</span>
              <span className="capitalize text-pine-700 font-medium">{roleLabel}</span>
            </div>
          </div>

          <Link
            to="/dashboard/memory"
            className="rounded-md border border-linen-300 bg-linen-100 px-3 py-1.5 text-xs font-medium text-obsidian-900 hover:border-brass-600 transition-colors"
          >
            Geniffy Memory
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
