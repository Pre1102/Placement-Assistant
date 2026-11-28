import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, BotMessageSquare, CheckCircle2, Building2, Users,
  Compass, HelpCircle, FileText, User, BarChart3, Files, Database, SearchCode,
  PanelLeftClose, PanelLeftOpen, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = user?.role === 'admin';

  const studentNav = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Career Assistant', path: '/ai-assistant', icon: BotMessageSquare },
    { name: 'Placement Eligibility', path: '/placement', icon: CheckCircle2 },
    { name: 'Company Drives', path: '/companies', icon: Building2 },
    { name: 'Career Roadmaps', path: '/career', icon: Compass },
    { name: 'Interview Preparation', path: '/interview-prep', icon: HelpCircle },
    { name: 'Resume Analyzer', path: '/resume-guidance', icon: FileText },
    { name: 'My Profile', path: '/profile', icon: User },
  ];

  const adminNav = [
    { name: 'Admin Dashboard', path: '/admin', icon: BarChart3 },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Company Drives', path: '/admin/companies', icon: Building2 },
    { name: 'Documents', path: '/admin/documents', icon: Files },
    { name: 'Knowledge Base', path: '/admin/knowledge-base', icon: Database },
    { name: 'Retrieval Testing', path: '/admin/retrieval-test', icon: SearchCode },
  ];

  const currentNav = isAdmin ? adminNav : studentNav;

  const navigation = (
    <nav className="space-y-1">
      {currentNav.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard' || item.path === '/admin'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `group flex items-center ${collapsed ? 'justify-center px-2' : 'px-3'} gap-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 shadow-sm ring-1 ring-inset ring-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`
            }
            title={collapsed ? item.name : undefined}
          >
            <Icon className="w-[18px] h-[18px] shrink-0 text-emerald-600" />
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  const asideContent = (
    <>
      <div>
        {!collapsed && (
          <p className="px-3 mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {isAdmin ? 'Placement cell' : 'Student workspace'}
          </p>
        )}
        {navigation}
      </div>
      <div>
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-bold text-slate-700">{isAdmin ? 'Knowledge operations' : 'Placement readiness'}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {isAdmin ? 'Manage source documents and retrieval.' : 'Keep your profile and skills up to date.'}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/auth');
          }}
          className={`flex w-full items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors`}
          title={collapsed ? 'Sign out' : undefined}
        >
          <LogOut className="w-[18px] h-[18px]" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className={`${collapsed ? 'w-[72px]' : 'w-[248px]'} relative hidden lg:flex shrink-0 sticky top-16 h-[calc(100vh-4rem)] flex-col justify-between border-r border-slate-200/80 bg-white px-3 py-5 transition-[width] duration-200`}>
        {asideContent}
        <button
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed((value) => !value)}
          className="absolute -right-3 top-7 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-emerald-700"
        >
          {collapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
        </button>
      </aside>

      <button
        type="button"
        aria-label="Open navigation"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-5 left-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg"
      >
        <PanelLeftOpen className="w-5 h-5" />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button aria-label="Close navigation" className="absolute inset-0 bg-slate-950/30" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[280px] bg-white px-3 py-5 flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between px-3 mb-4">
              <span className="font-bold text-slate-900">Navigation</span>
              <button onClick={() => setMobileOpen(false)} className="text-slate-500"><PanelLeftClose className="w-5 h-5" /></button>
            </div>
            <div className="flex-1">{navigation}</div>
            <button
              type="button"
              onClick={() => { logout(); navigate('/auth'); }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="w-[18px] h-[18px]" /> Sign out
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
