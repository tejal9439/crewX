import React, { useState } from 'react';
import { Avatar, Badge, LoadingBar, Sticker } from './';
import { Button } from '../common';
import {
  Sparkles,
  Award,
  Calendar,
  ShieldCheck,
  Check,
  Plus,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Lock,
  Zap,
  Info,
} from 'lucide-react';

/**
 * 6 Rotating Accent Color Presets as defined in PROJECT_SPEC.md:
 * Blue, Pink, Teal, Green, Purple, Orange
 */
export const ROTATING_ACCENTS = [
  { name: 'blue', primary: '#2563eb', secondary: '#06b6d4', glow: 'rgba(37,99,235,0.35)', label: 'COBALT' },
  { name: 'pink', primary: '#ec4899', secondary: '#f43f5e', glow: 'rgba(236,72,153,0.35)', label: 'MAGENTA' },
  { name: 'teal', primary: '#0d9488', secondary: '#14b8a6', glow: 'rgba(13,148,136,0.35)', label: 'CYAN' },
  { name: 'green', primary: '#16a34a', secondary: '#84cc16', glow: 'rgba(22,163,74,0.35)', label: 'EMERALD' },
  { name: 'purple', primary: '#8b5cf6', secondary: '#a855f7', glow: 'rgba(139,92,246,0.35)', label: 'VIOLET' },
  { name: 'orange', primary: '#ea580c', secondary: '#eab308', glow: 'rgba(234,88,12,0.35)', label: 'AMBER' },
];

/**
 * Retro Pixel Heart SVG
 */
export function PixelHeart({ filled = true, color = '#f43f5e', size = 12 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block flex-shrink-0"
      aria-hidden="true"
    >
      {filled ? (
        <path
          d="M2 1h2v1h2V1h2v1h1v3H8v1H7v1H6v1H4V7H3V6H2V5H1V2h1V1z"
          fill={color}
          stroke="#000000"
          strokeWidth="0.8"
        />
      ) : (
        <path
          d="M2 1h2v1h2V1h2v1h1v3H8v1H7v1H6v1H4V7H3V6H2V5H1V2h1V1z"
          fill="#262626"
          stroke="#404040"
          strokeWidth="0.8"
        />
      )}
    </svg>
  );
}

/**
 * MemberCard Component
 * 
 * Retro browser-window style member card with rotating accent colors,
 * avatar frame with sparkles, pixel hearts row, skills panel with proficiency chips,
 * stats mini-panel, synergy % ring, guest-disabled invite button, tiny segmented loading bar,
 * and a "Team full" card style.
 * 
 * @param {Object} props
 * @param {Object} props.user - User data object
 * @param {number} [props.accentIndex=0] - Index into rotating accents (0-5)
 * @param {number} [props.synergyScore] - Optional synergy score percentage (0-100)
 * @param {Object} [props.synergyData] - Synergy breakdown and reasons from calculateSynergyScore
 * @param {boolean} [props.showWhyMatch=false] - Whether to show the "Why this match" panel
 * @param {boolean} [props.isTeamFull=false] - Whether to style card as a closed/full team tile
 * @param {boolean} [props.isInvited=false] - Whether invite has already been sent
 * @param {boolean} [props.isGuest=false] - Guest status for permission gating
 * @param {Function} [props.onInvite] - Callback when Invite button clicked
 * @param {Function} [props.onViewProfile] - Callback to view full profile details
 */
export default function MemberCard({
  user,
  accentIndex = 0,
  synergyScore,
  synergyData,
  showWhyMatch = false,
  isTeamFull = false,
  isInvited = false,
  isGuest = false,
  onInvite,
  onViewProfile,
}) {
  const [whyExpanded, setWhyExpanded] = useState(showWhyMatch);
  const [showGuestTooltip, setShowGuestTooltip] = useState(false);

  if (!user) return null;

  // Resolve accent colors
  const accent = ROTATING_ACCENTS[Math.abs(accentIndex) % ROTATING_ACCENTS.length];

  // Calculate pixel hearts (5 hearts scale based on reliability score 0-100)
  const reliability = user.reliabilityScore ?? 90;
  const filledHeartsCount = Math.min(5, Math.max(1, Math.round(reliability / 20)));

  // Team full condition
  const isFull = isTeamFull || user.availability === 'Squad Full' || user.isTeamFull;

  // Circular ring calculations for synergy
  const scoreVal = synergyScore ?? (synergyData?.score);
  const hasSynergy = typeof scoreVal === 'number' && scoreVal > 0;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = hasSynergy ? circumference - (scoreVal / 100) * circumference : circumference;

  const handleInviteClick = (e) => {
    e.stopPropagation();
    if (isGuest) {
      setShowGuestTooltip(true);
      setTimeout(() => setShowGuestTooltip(false), 3000);
      return;
    }
    if (onInvite && !isInvited && !isFull) {
      onInvite(user);
    }
  };

  return (
    <article
      tabIndex={0}
      aria-label={`Developer card for ${user.name}, ${user.role}`}
      className={`group relative bg-surface-card border-3 border-black flex flex-col transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-accent ${isFull
          ? 'opacity-85 bg-neutral-900 border-dashed border-neutral-700 shadow-none'
          : 'hover:-translate-y-1 hover:shadow-retro-lg shadow-retro'
        }`}
      style={{
        boxShadow: isFull
          ? 'none'
          : `4px 4px 0px #000000, 4px 4px 12px ${accent.glow}`,
      }}
    >
      {/* ==============================================================
          1. MINI RETRO BROWSER WINDOW HEADER
         ============================================================== */}
      <div
        className="px-2.5 py-1.5 border-b-2 border-black flex items-center justify-between select-none"
        style={{
          backgroundColor: isFull ? '#1f2937' : accent.primary,
          color: '#ffffff',
        }}
      >
        {/* Left: 3 Colored Window Dots */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-black inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] border border-black inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] border border-black inline-block" />
          <span className="font-pixel text-xs uppercase tracking-wide ml-1 text-white font-bold truncate max-w-[140px]">
            {user.handle || `DEV_${String(user.id ?? '').slice(-4) || '8BIT'}`}
          </span>
        </div>

        {/* Right: Window Controls / Accent Pill */}
        <div className="flex items-center gap-1.5">
          {hasSynergy && (
            <span className="font-sans text-xs bg-black/60 text-yellow-300 px-1.5 py-0.5 border border-black uppercase font-bold">
              {scoreVal}% SYNERGY
            </span>
          )}
          <span className="text-xs font-sans text-white/90">_ □ ✕</span>
        </div>
      </div>

      {/* TEAM FULL CLOSING TILE BANNER (if roster is filled) */}
      {isFull && (
        <div className="bg-rose-950 border-b-2 border-black px-3 py-1.5 flex items-center justify-between text-rose-200 text-xs font-sans font-semibold uppercase">
          <span className="flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-rose-300" />
            ROSTER FILLED • CLOSED
          </span>
          <span className="font-sans text-xs text-slate-300">SIH 6/6 Quota</span>
        </div>
      )}

      {/* ==============================================================
          2. CARD BODY
         ============================================================== */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
        {/* Row A: Framed Avatar Box + Identity */}
        <div className="flex items-start gap-3">
          {/* Framed Avatar Box with Sparkles */}
          <div
            className="relative flex-shrink-0 p-1 bg-surface-sunken border-2 border-black shadow-retro-sm"
            style={{ borderColor: isFull ? '#4b5563' : accent.primary }}
          >
            <Avatar name={user.name} size={50} sparkles showFrame={false} />
            {/* Sparkle Decoration in Corner */}
            <span
              className="absolute -top-1.5 -right-1.5 text-xs select-none pointer-events-none animate-pulse"
              title="Verified Builder Sparkle"
              aria-hidden="true"
            >
              ✨
            </span>
          </div>

          {/* Name, Role & Location */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <h3 className="font-pixel text-base text-white truncate font-bold leading-snug group-hover:text-accent transition-colors">
                {user.name}
              </h3>
              {user.gender === 'female' && (
                <span
                  title="Fulfills SIH Mandatory Female Teammate Quota"
                  className="px-1.5 py-0.5 bg-pink-900/70 border border-pink-400 text-pink-200 font-sans font-bold text-xs flex-shrink-0"
                >
                  SIH ♀
                </span>
              )}
            </div>

            <p className="text-sm font-sans font-medium text-sky-300 truncate mt-0.5">
              {user.role}
            </p>

            <p className="text-xs text-slate-300 font-sans truncate">
              {user.university || user.location || 'India'}
            </p>

            {/* Availability & Experience Badges */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <Badge
                variant={
                  isFull
                    ? 'neutral'
                    : user.availability === 'Looking for Squad'
                      ? 'success'
                      : 'warning'
                }
                size="sm"
              >
                {isFull ? 'Roster Locked' : user.availability || 'Available'}
              </Badge>

              <span className="font-sans text-xs font-medium text-slate-200 bg-surface-sunken px-2 py-0.5 border border-neutral-700">
                {user.experienceYears ? `${user.experienceYears}y Exp` : '3y Exp'}
              </span>
            </div>
          </div>
        </div>

        {/* Row B: Pixel Hearts Row & Reliability */}
        <div className="bg-surface-sunken border border-neutral-800 px-2.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5" title={`Delivery Reliability: ${reliability}%`}>
            <span className="font-sans font-semibold text-xs text-slate-300">TRUST:</span>
            <div className="flex items-center gap-0.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <PixelHeart
                  key={i}
                  filled={i < filledHeartsCount}
                  color={accent.primary}
                  size={12}
                />
              ))}
            </div>
          </div>
          <span className="font-sans text-sm text-emerald-300 font-bold">
            {reliability}% Rate
          </span>
        </div>

        {/* Row C: Skills Panel with Proficiency Chips */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-sans font-semibold text-slate-300">
            <span>CORE STACK</span>
            <span className="text-slate-300 font-normal">{user.skills?.length || 0} Skills</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {user.skills?.slice(0, 4).map((skill) => {
              const sName = typeof skill === 'string' ? skill : skill.name;
              const sProf = typeof skill === 'object' ? skill.proficiency : null;

              return (
                <span
                  key={sName}
                  className="inline-flex items-center gap-1 bg-surface-sunken border border-neutral-700 hover:border-accent text-slate-100 px-2 py-0.5 text-xs font-sans transition-colors"
                >
                  <span className="font-semibold text-white">{sName}</span>
                  {sProf && (
                    <span className="text-xs text-slate-300 bg-black/50 px-1">
                      {sProf.slice(0, 3)}
                    </span>
                  )}
                </span>
              );
            })}
            {(user.skills?.length || 0) > 4 && (
              <span className="text-xs font-sans text-slate-300 px-1 py-0.5">
                +{user.skills.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Row D: Mini Stats Panel */}
        <div className="grid grid-cols-3 gap-1 bg-surface-sunken border border-neutral-800 p-2 text-center font-sans">
          <div className="border-r border-neutral-800 px-1">
            <span className="block text-xs text-slate-300 font-semibold">EVENTS</span>
            <span className="font-bold text-white text-sm">
              {user.hackathonsJoined || 4}
            </span>
          </div>
          <div className="border-r border-neutral-800 px-1">
            <span className="block text-xs text-slate-300 font-semibold">WINS</span>
            <span className="font-bold text-amber-300 text-sm">
              {user.winsCount || 1} 🏆
            </span>
          </div>
          <div className="px-1 truncate">
            <span className="block text-xs text-slate-300 font-semibold">FOCUS</span>
            <span className="font-bold text-sky-300 text-sm truncate block" title={user.preferredRole || user.role}>
              {user.preferredRole?.split(' ')[0] || user.role?.split(' ')[0] || 'Dev'}
            </span>
          </div>
        </div>

        {/* Row E: Synergy % Ring & "Why this match" Toggle (if synergy data provided) */}
        {hasSynergy && (
          <div className="p-2.5 bg-gradient-to-r from-amber-950/60 to-purple-950/60 backdrop-blur-sm border border-amber-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* Circular Synergy Ring */}
                <div className="relative w-12 h-12 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 48 48">
                    {/* Background Ring */}
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      stroke="#262626"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    {/* Foreground Progress Ring */}
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      stroke={scoreVal >= 85 ? '#eab308' : scoreVal >= 70 ? '#06b6d4' : '#ec4899'}
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="square"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <span className="absolute font-sans text-xs font-bold text-white">
                    {scoreVal}%
                  </span>
                </div>

                <div>
                  <span className="font-sans font-bold text-xs text-amber-300 block">
                    {synergyData?.label || (scoreVal >= 85 ? 'HIGH COMPLEMENT' : 'SYNERGY FIT')}
                  </span>
                  <span className="text-xs font-sans text-slate-200">
                    {synergyData?.complementarySkills?.length || 2} Gap Skills Covered
                  </span>
                </div>
              </div>

              {/* "Why this match" toggle button */}
              <button
                type="button"
                onClick={() => setWhyExpanded(!whyExpanded)}
                className="text-xs font-sans font-semibold px-2.5 py-1 bg-surface-card border border-neutral-700 text-slate-200 hover:text-white hover:border-amber-400 flex items-center gap-1"
                aria-expanded={whyExpanded}
              >
                <span>WHY</span>
                {whyExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Expandable "Why this match" section */}
            {whyExpanded && (
              <div className="pt-2 border-t border-neutral-800 space-y-2 text-sm font-sans select-text">
                <div className="flex items-center justify-between text-slate-300 font-semibold text-xs">
                  <span>MATCH REASONING</span>
                  <span className="text-amber-300">ALGORITHMIC FIT</span>
                </div>

                {/* Concrete synergy reasons */}
                {synergyData?.reasons && synergyData.reasons.length > 0 ? (
                  <ul className="space-y-1.5">
                    {synergyData.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-100 leading-relaxed">
                        <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="space-y-1.5 text-slate-200 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>Fulfills open technical role for target squad</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>Complements tech stack without duplicate redundancy</span>
                    </li>
                  </ul>
                )}

                {/* Complementary novel skills badge list */}
                {synergyData?.complementarySkills?.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-sans font-semibold text-slate-300">NOVEL:</span>
                    {synergyData.complementarySkills.map((s) => (
                      <span
                        key={s}
                        className="text-xs bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 px-1.5 py-0.5"
                      >
                        +{s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Row F: Action Button (Invite to Squad) */}
        <div className="pt-1 relative">
          {/* Guest Tooltip popup */}
          {showGuestTooltip && isGuest && (
            <div
              role="alert"
              className="absolute -top-12 left-0 right-0 z-30 p-2 bg-rose-950 border-2 border-rose-500 text-rose-100 text-xs font-sans text-center shadow-retro animate-bounce"
            >
              ⚠️ Sign in to invite teammates to your squad!
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFull || isInvited}
              onClick={handleInviteClick}
              title={
                isFull
                  ? 'Squad roster is full'
                  : isGuest
                    ? 'Sign in to invite teammates'
                    : isInvited
                      ? 'Invitation already sent'
                      : `Invite ${user.name} to squad`
              }
              className={`flex-1 py-2 px-3 font-sans font-bold text-sm border-2 border-black flex items-center justify-center gap-1.5 transition-all select-none shadow-retro-sm ${isFull
                  ? 'bg-slate-800 text-slate-300 cursor-not-allowed border-slate-700'
                  : isInvited
                    ? 'bg-emerald-900 border-emerald-500 text-emerald-200 cursor-default'
                    : isGuest
                      ? 'bg-surface-sunken border-neutral-600 text-slate-200 hover:text-white hover:border-neutral-400 cursor-pointer'
                      : 'bg-white text-black hover:bg-accent hover:text-black active:translate-y-0.5'
                }`}
            >
              {isFull ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-300" />
                  <span>ROSTER FILLED</span>
                </>
              ) : isInvited ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>INVITED ✓</span>
                </>
              ) : isGuest ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-300" />
                  <span>SIGN IN TO INVITE</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>INVITE TO SQUAD</span>
                </>
              )}
            </button>

            {onViewProfile && (
              <button
                type="button"
                onClick={() => onViewProfile(user)}
                title="View dossier & portfolio"
                aria-label={`View dossier for ${user.name}`}
                className="p-2 bg-surface-sunken border-2 border-black hover:border-accent text-slate-200 hover:text-white transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==============================================================
          3. TINY SEGMENTED LOADING BAR AT BOTTOM
         ============================================================== */}
      <div className="px-3 py-2 border-t border-neutral-800 bg-surface-sunken flex items-center justify-between text-xs font-sans text-slate-300 select-none">
        <span className="font-sans font-semibold text-xs text-slate-300">
          {isFull ? 'LOCKED' : 'SPRINT READINESS'}
        </span>
        {/* Retro Segmented Bar */}
        <div className="flex items-center gap-0.5" aria-hidden="true">
          {[...Array(10)].map((_, i) => {
            const isFilled = i < (isFull ? 10 : Math.round(reliability / 10));
            return (
              <span
                key={i}
                className="w-1.5 h-2 border border-black inline-block transition-colors"
                style={{
                  backgroundColor: isFilled
                    ? isFull
                      ? '#ef4444'
                      : accent.primary
                    : '#262626',
                }}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
}
