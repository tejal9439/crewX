import React from 'react';
import { RetroWindow, Sticker, Badge } from '../components/retro';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Sparkles } from 'lucide-react';

/**
 * PageShell Component
 * Standard retro window wrapper for CrewX pages with automatic theme application,
 * fake address bar, and quick navigation breadcrumbs.
 */
export default function PageShell({
  title,
  themeId,
  address,
  tabLabel,
  status = 'Ready',
  children,
  badgeText,
}) {
  return (
    <div
      data-theme={themeId}
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Navigation Bar / Quick Links */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link
              to="/home"
              className="btn-retro text-[10px] py-1 px-2.5 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3 h-3 text-accent" />
              <span>Home</span>
            </Link>
            <span className="text-neutral-500 font-pixel">/</span>
            <span className="font-pixel text-[11px] text-accent tracking-wide uppercase">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {badgeText && (
              <Badge variant="accent" size="sm">
                {badgeText}
              </Badge>
            )}
            <span className="text-[10px] font-pixel text-neutral-400 uppercase hidden sm:inline">
              THEME: {themeId}
            </span>
          </div>
        </div>

        {/* Main Retro Window Container */}
        <RetroWindow
          title={title}
          tabLabel={tabLabel || 'CREWX'}
          address={address || `crewx.app/${themeId}`}
          status={status}
          className="min-h-[500px]"
        >
          {children}
        </RetroWindow>
      </div>
    </div>
  );
}
