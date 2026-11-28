import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, LogOut, User, ChevronDown, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/90">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Brand Logo & Tagline */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-600/20">
            {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <GraduationCap className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg text-slate-900 tracking-tight">CareerCampus<span className="text-emerald-600">AI</span></span>
              <span className="hidden sm:inline px-2 py-0.5 text-[10px] font-bold rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200">
                {isAdmin ? 'Admin Portal' : 'Student Portal'}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              {isAdmin ? 'Placement Cell Administration & Knowledge Base' : 'Placement Intelligence & Career Guidance'}
            </p>
          </div>
        </div>

        {/* Right Side: Logged-in User Profile & Logout */}
        <div className="relative flex items-center gap-2">
          {!isAdmin && (
            <button aria-label="Notifications" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">
              <Bell className="w-4 h-4" />
            </button>
          )}
          {user && (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 hover:bg-slate-50"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="hidden md:block text-left">
                  <span className="font-bold text-slate-900 block text-xs leading-tight">{user.name}</span>
                  <span className="text-slate-500 text-[10px]">{isAdmin ? 'Placement Officer' : 'Student'}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-12 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {!isAdmin && (
                    <button onClick={() => { setMenuOpen(false); navigate('/profile'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      <User className="w-4 h-4" /> My profile
                    </button>
                  )}
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </header>
  );
}
