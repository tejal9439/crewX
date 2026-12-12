import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  MessageSquare,
  Bell,
  User,
  Compass,
  Trophy,
  History,
  LogOut,
  Settings,
  Wifi,
  Volume2,
  HelpCircle,
  Folder,
} from 'lucide-react';
import { Avatar, Badge, Sticker } from '../retro';

/**
 * DesktopLayout Component
 * Logged-in OS interface with retro wallpaper, desktop folder icons,
 * Start Menu, taskbar with running tasks & clock, and mobile bottom tab bar.
 */
export default function DesktopLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isGuest } = useAuthStore();
  const { notifications } = useNotificationStore();

  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Unread notifications count
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Real-time clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Desktop Navigation Folders
  const desktopFolders = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-6 h-6 text-purple-400" />,
      color: '#7c3aed',
    },
    {
      path: '/teams',
      label: 'My Teams',
      icon: <Users className="w-6 h-6 text-blue-400" />,
      color: '#1d4ed8',
    },
    {
      path: '/teams/tasks',
      label: 'Tasks Kanban',
      icon: <CheckSquare className="w-6 h-6 text-emerald-400" />,
      color: '#10b981',
    },
    {
      path: '/teams/chat',
      label: 'Team Chat',
      icon: <MessageSquare className="w-6 h-6 text-violet-400" />,
      color: '#8b5cf6',
    },
    {
      path: '/notifications',
      label: 'Alerts',
      icon: <Bell className="w-6 h-6 text-orange-400" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
      color: '#ff4500',
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: <User className="w-6 h-6 text-rose-400" />,
      color: '#f43f5e',
    },
    {
      path: '/competitions',
      label: 'Events',
      icon: <Compass className="w-6 h-6 text-cyan-400" />,
      color: '#06b6d4',
    },
    {
      path: '/reputation',
      label: 'Score',
      icon: <Trophy className="w-6 h-6 text-amber-400" />,
      color: '#eab308',
    },
    {
      path: '/history',
      label: 'History',
      icon: <History className="w-6 h-6 text-teal-400" />,
      color: '#0d9488',
    },
  ];

  // Mobile Bottom Tab Items (first 6 primary tools)
  const mobileTabs = desktopFolders.slice(0, 6);

  // Active current route folder
  const activeFolder = desktopFolders.find((f) => f.path === location.pathname);

  return (
    <div className="min-h-screen bg-[#141b2d] flex flex-col font-sans select-none overflow-x-hidden relative">
      {/* 1. Retro OS Wallpaper (Soft blue / pink / green with retro dither pattern) */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background:
            'radial-gradient(circle at 15% 20%, rgba(59, 130, 246, 0.22) 0%, transparent 40%), radial-gradient(circle at 85% 80%, rgba(236, 72, 153, 0.22) 0%, transparent 45%), radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.15) 0%, transparent 60%), #0c0f17',
          backgroundImage:
            'radial-gradient(#252a3e 1px, transparent 1px), radial-gradient(circle at 15% 20%, rgba(59, 130, 246, 0.22) 0%, transparent 40%), radial-gradient(circle at 85% 80%, rgba(236, 72, 153, 0.22) 0%, transparent 45%), #0c0f17',
          backgroundSize: '24px 24px, 100% 100%, 100% 100%, 100% 100%',
        }}
      />

      {/* 2. Desktop Workspace (Desktop icons on left + active page window) */}
      <div className="flex-1 flex flex-col md:flex-row pb-24 md:pb-14">
        {/* Left Column: Desktop Folder Icons (Hidden on mobile, converted to bottom tab bar) */}
        <aside
          aria-label="Desktop Folders"
          className="hidden md:flex flex-col gap-2 p-4 w-32 flex-shrink-0 z-10"
        >
          {desktopFolders.map((folder) => {
            const isActive = location.pathname === folder.path;
            return (
              <Link
                key={folder.path}
                to={folder.path}
                className={`flex flex-col items-center justify-center p-2 rounded-none border border-transparent transition-all group ${
                  isActive
                    ? 'bg-blue-600/30 border-dashed border-cyan-400 shadow-sm'
                    : 'hover:bg-white/10 hover:border-neutral-500'
                }`}
              >
                {/* Pixel Folder Box */}
                <div className="relative w-11 h-11 bg-surface-sunken border-2 border-black flex items-center justify-center shadow-retro-sm group-hover:scale-105 transition-transform">
                  {folder.icon}
                  {folder.badge && (
                    <span className="absolute -top-1.5 -right-1.5 bg-[#ef4444] text-white text-xs font-sans font-bold px-1.5 border border-black animate-pulse">
                      {folder.badge}
                    </span>
                  )}
                </div>

                {/* Folder Label */}
                <span className="mt-1.5 text-xs font-sans font-semibold text-slate-100 text-center tracking-tight truncate max-w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  {folder.label}
                </span>
              </Link>
            );
          })}
        </aside>

        {/* Center / Main Area: Active Window Content */}
        <div className="flex-1 p-2 md:p-6 overflow-y-auto">
          <Outlet />
        </div>
      </div>

      {/* 3. Start Menu (Popup above Start button) */}
      {startMenuOpen && (
        <div
          role="menu"
          aria-label="Start Menu"
          className="fixed bottom-12 left-2 z-50 w-72 bg-surface-card border-3 border-black shadow-retro-xl animate-scale-up"
        >
          <div className="flex">
            {/* Left Vertical Banner Strip */}
            <div className="w-8 bg-gradient-to-t from-blue-700 via-indigo-700 to-purple-800 flex items-end justify-center pb-4 border-r-2 border-black">
              <span className="font-pixel text-[11px] text-white -rotate-90 whitespace-nowrap tracking-widest font-bold">
                CREWX 98
              </span>
            </div>

            {/* Right Start Menu Items */}
            <div className="flex-1 p-3.5 space-y-3 font-sans text-sm">
              {/* User Identity Header */}
              <div className="flex items-center gap-2.5 pb-2.5 border-b-2 border-black">
                <Avatar name={user?.name || 'Tejal Sharma'} size={36} sparkles />
                <div className="truncate">
                  <div className="font-pixel text-sm text-white truncate">
                    {user?.name || 'Tejal Sharma'}
                  </div>
                  <span className="text-xs text-accent font-medium truncate block">
                    {user?.role || 'Full Stack Engineer'}
                  </span>
                </div>
              </div>

              {/* Quick Links */}
              <div className="space-y-1">
                <Link
                  to="/dashboard"
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 p-2 hover:bg-accent hover:text-black font-sans font-semibold text-sm transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/teams/create"
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 p-2 hover:bg-accent hover:text-black font-sans font-semibold text-sm transition-colors"
                >
                  <Users className="w-4 h-4" />
                  <span>Create Squad</span>
                </Link>

                <Link
                  to="/about"
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 p-2 hover:bg-accent hover:text-black font-sans font-semibold text-sm transition-colors"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>About & Help</span>
                </Link>
              </div>

              {/* Bottom Actions */}
              <div className="pt-2 border-t-2 border-black flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setStartMenuOpen(false);
                    navigate('/login');
                  }}
                  className="flex items-center gap-1.5 text-red-400 hover:text-red-300 font-sans font-semibold text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Off...</span>
                </button>

                <Badge variant="outline" size="sm">
                  v1.0.0
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Desktop Bottom Taskbar (Fixed at bottom on desktop) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 h-11 bg-surface-card border-t-3 border-black flex items-center justify-between px-2 select-none shadow-retro">
        {/* Left: Start Button */}
        <div className="flex items-center gap-2">
          <button
            id="btn-start-menu"
            type="button"
            onClick={() => setStartMenuOpen(!startMenuOpen)}
            className={`btn-retro text-xs py-1 px-3 flex items-center gap-2 font-bold ${
              startMenuOpen
                ? 'bg-neutral-800 shadow-[inset_2px_2px_0px_#000000] border-black text-accent'
                : 'bg-accent text-black shadow-retro-sm'
            }`}
          >
            <span className="w-3.5 h-3.5 bg-black text-accent flex items-center justify-center font-pixel text-[9px]">
              田
            </span>
            <span>Start</span>
          </button>

          {/* Quick Launch Icons */}
          <div className="hidden sm:flex items-center gap-1 px-2 border-x-2 border-neutral-800">
            <Link
              to="/home"
              title="The Room"
              className="p-1 hover:bg-surface-elevated text-neutral-400 hover:text-white"
            >
              <Compass className="w-4 h-4" />
            </Link>
            <Link
              to="/teams/chat"
              title="Messenger"
              className="p-1 hover:bg-surface-elevated text-neutral-400 hover:text-white"
            >
              <MessageSquare className="w-4 h-4" />
            </Link>
          </div>

          {/* Active Window Button on Taskbar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-surface-sunken border-2 border-black text-sm font-sans font-semibold text-accent shadow-[inset_2px_2px_0px_rgba(0,0,0,0.8)] truncate max-w-[220px]">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse inline-block" />
              <span className="truncate">
                {activeFolder?.label || 'CrewX Workspace'}
              </span>
            </div>
          </div>
        </div>

        {/* Center / Right: System Tray */}
        <div className="flex items-center gap-3 bg-surface-sunken border-2 border-black px-3 py-1 text-xs font-sans shadow-inner">
          {/* Unread Alerts Tray Icon */}
          <Link
            to="/notifications"
            title={`${unreadCount} Unread Notifications`}
            className="relative p-0.5 hover:text-accent text-slate-200"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#ef4444] text-white text-[10px] font-sans font-bold rounded-full flex items-center justify-center border border-black animate-pulse">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* WebSocket Status */}
          <span title="WebSocket Live Connected" className="text-emerald-400 hidden sm:inline">
            <Wifi className="w-3.5 h-3.5" />
          </span>

          {/* Sound Icon */}
          <span title="Audio OK" className="text-slate-300 hidden sm:inline">
            <Volume2 className="w-3.5 h-3.5" />
          </span>

          {/* Live Digital Clock */}
          <span className="font-sans font-semibold text-xs text-slate-100 tracking-wide">
            {currentTime || '12:00:00 PM'}
          </span>
        </div>
      </footer>

      {/* 5. Mobile Bottom Tab Bar (Visible on mobile viewports < 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-11 left-0 right-0 z-30 bg-surface-card border-t-2 border-black grid grid-cols-6 py-1 px-1 shadow-retro"
      >
        {mobileTabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center justify-center py-1 text-xs font-sans font-medium transition-colors relative ${
                isActive
                  ? 'text-accent font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <div className="relative">
                {tab.icon}
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full border border-black">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full text-[11px] leading-tight mt-0.5">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
