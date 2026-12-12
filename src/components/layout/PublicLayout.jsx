import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  Globe,
  Lock,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Menu,
  X,
  Compass,
  Users,
  Info,
  Mail,
  LogIn,
  UserPlus,
  LayoutDashboard,
} from 'lucide-react';
import { Avatar, Badge, Sticker } from '../retro';
import Button from '../common/Button';

/**
 * PublicLayout Component
 * Retro browser-style top navbar wrapping all public facing pages.
 */
export default function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isGuest } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Tabs across the top
  const navTabs = [
    { path: '/home', label: 'The Room', icon: <Home className="w-3.5 h-3.5" /> },
    { path: '/competitions', label: 'Competitions', icon: <Compass className="w-3.5 h-3.5" /> },
    { path: '/teammates', label: 'Teammates', icon: <Users className="w-3.5 h-3.5" /> },
    { path: '/about', label: 'About', icon: <Info className="w-3.5 h-3.5" /> },
    { path: '/contact', label: 'Contact', icon: <Mail className="w-3.5 h-3.5" /> },
  ];

  const currentAddress = `crewx.app${location.pathname === '/' ? '/home' : location.pathname}`;

  return (
    <div className="min-h-screen bg-surface-dark text-neutral-100 flex flex-col font-sans">
      {/* 1. Retro Browser Top Frame */}
      <header className="sticky top-0 z-40 w-full max-w-full bg-surface-card border-b-3 border-black shadow-retro select-none overflow-x-hidden">
        {/* Row A: Window Bar & Browser Tabs */}
        <div className="flex items-center justify-between px-3 pt-2 bg-retro-charcoal border-b-2 border-black overflow-x-auto scrollbar-none max-w-full">
          {/* Left: 3 Colored Window Dots */}
          <div className="flex items-center gap-2 mr-3 flex-shrink-0">
            <span className="w-3 h-3 rounded-full bg-[#ef4444] border-2 border-black inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#f59e0b] border-2 border-black inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#10b981] border-2 border-black inline-block" />
            <span className="font-pixel text-xs text-slate-300 uppercase ml-1 hidden lg:inline">
              CrewX Navigator v1.0
            </span>
          </div>

          {/* Center: Browser Tabs */}
          <nav className="flex items-end gap-1 flex-1 overflow-x-auto min-w-0" aria-label="Browser Tabs">
            {navTabs.map((tab) => {
              const isActive =
                location.pathname === tab.path ||
                (tab.path === '/home' && location.pathname === '/');

              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-sans font-semibold border-t-2 border-x-2 border-black transition-all flex-shrink-0 ${
                    isActive
                      ? 'bg-surface-card text-accent -mb-[2px] pb-2 font-bold shadow-[inset_0_2px_0_var(--page-accent)]'
                      : 'bg-surface-sunken text-slate-300 hover:text-white hover:bg-surface-elevated'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: User / Auth Indicator */}
          <div className="hidden md:flex items-center gap-2 pl-3 flex-shrink-0">
            {isAuthenticated && !isGuest ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 bg-surface-sunken border border-neutral-700 px-2.5 py-1 hover:border-accent"
              >
                <Avatar name={user?.name || 'Tejal'} size={24} showFrame={false} />
                <span className="font-sans font-semibold text-sm text-white truncate max-w-[120px]">
                  {user?.name}
                </span>
                <Badge variant="accent" size="sm">
                  APP
                </Badge>
              </Link>
            ) : isGuest ? (
              <div className="flex items-center gap-2">
                <Badge variant="warning" size="sm">
                  GUEST OBSERVER
                </Badge>
                <Link to="/login" className="btn-retro text-xs py-1 px-2.5">
                  Sign In
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-retro text-xs py-1 px-2.5">
                  Login
                </Link>
                <Link to="/register" className="btn-retro btn-retro-accent text-xs py-1 px-2.5">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Row B: Browser Address Bar & Navigation Buttons */}
        <div className="flex items-center gap-2 px-3 py-2 bg-surface-sunken text-xs font-mono min-w-0 max-w-full">
          {/* Back & Forward & Refresh */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              title="Back"
              aria-label="Back"
              className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-transparent hover:border-black"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              title="Forward"
              aria-label="Forward"
              className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-transparent hover:border-black"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              title="Refresh"
              aria-label="Refresh"
              className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-transparent hover:border-black"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* URL Input Box */}
          <div className="flex-1 min-w-0 flex items-center bg-surface-dark border-2 border-black px-2.5 py-1 text-xs text-slate-200 select-text font-mono shadow-inner overflow-hidden">
            <Lock className="w-3.5 h-3.5 text-emerald-400 mr-1.5 flex-shrink-0" />
            <span className="text-accent font-semibold mr-1 flex-shrink-0">https://</span>
            <span className="truncate text-white min-w-0 flex-1">{currentAddress}</span>
            <span className="ml-auto text-xs text-slate-300 font-sans font-semibold uppercase hidden sm:inline flex-shrink-0">
              TLS 1.3
            </span>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            id="btn-mobile-menu"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 bg-surface-card border-2 border-black text-neutral-300 hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Row C: Mobile Dropdown Menu (on mobile viewports) */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface-card border-t-2 border-black p-3 space-y-2 animate-fade-in select-none">
            <div className="grid grid-cols-2 gap-2">
              {navTabs.map((tab) => (
                <Link
                  key={tab.path}
                  to={tab.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 bg-surface-sunken border border-black text-sm font-sans font-semibold text-slate-200 hover:text-accent hover:border-accent"
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
              {isAuthenticated && !isGuest ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-retro btn-retro-accent text-xs w-full flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Launch Workspace App</span>
                </Link>
              ) : (
                <div className="flex gap-2 w-full">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-retro text-xs flex-1 text-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-retro btn-retro-accent text-xs flex-1 text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. Main Page Content (routed via React Router Outlet) */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 3. Retro Browser Bottom Status Strip */}
      <footer className="bg-retro-charcoal border-t-3 border-black px-4 py-2.5 text-xs font-sans text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
          <span className="font-sans text-xs font-semibold text-slate-200 uppercase">
            CrewX Gateway: Ready • Zone IN-BLR
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-sans text-slate-200 font-semibold">
          <span>SIH 2026 EDITION</span>
          <span>•</span>
          <Link to="/about" className="text-slate-100 hover:text-accent underline">
            PROTOCOL SPEC
          </Link>
        </div>
      </footer>
    </div>
  );
}
