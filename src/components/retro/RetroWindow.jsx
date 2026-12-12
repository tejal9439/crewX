import React, { useState } from 'react';
import { Globe, RefreshCw, X, Minus, Square, ExternalLink } from 'lucide-react';
import LoadingBar from './LoadingBar';

/**
 * RetroWindow Component
 * Inspired by classic desktop OS windows with tab header, 3 colored dots,
 * address bar, thick outline, offset drop-shadow block, and segmented footer.
 * 
 * @param {Object} props
 * @param {string} [props.title="CrewX Window"] - Window title
 * @param {string} [props.tabLabel] - Optional tab badge label
 * @param {string} [props.address="crewx.app/explore"] - Fake URL in address bar
 * @param {string} [props.accent] - Optional inline accent color (hex/css var)
 * @param {string} [props.status="Ready"] - Footer status bar text
 * @param {React.ReactNode} props.children - Window content
 * @param {Function} [props.onClose] - Close button handler
 * @param {Function} [props.onMinimize] - Minimize button handler
 * @param {Function} [props.onMaximize] - Maximize button handler
 * @param {boolean} [props.showAddressBar=true] - Toggle address bar visibility
 * @param {boolean} [props.showFooter=true] - Toggle footer status bar
 * @param {string} [props.className=""] - Additional class names
 * @param {React.ReactNode} [props.icon] - Optional title bar icon
 */
export default function RetroWindow({
  title = 'CrewX Window',
  tabLabel,
  address = 'crewx.app/workspace',
  accent,
  status = 'Ready',
  children,
  onClose,
  onMinimize,
  onMaximize,
  showAddressBar = true,
  showFooter = true,
  className = '',
  icon,
}) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed) {
    return null;
  }

  const handleClose = () => {
    if (onClose) onClose();
    else setIsClosed(true);
  };

  const handleMinimize = () => {
    if (onMinimize) onMinimize();
    else setIsMinimized(!isMinimized);
  };

  const handleMaximize = () => {
    if (onMaximize) onMaximize();
    else setIsMaximized(!isMaximized);
  };

  const customAccentStyle = accent
    ? {
        '--page-accent': accent,
        boxShadow: `6px 6px 0px ${accent}, 6px 6px 0px 3px #000000`,
      }
    : undefined;

  return (
    <div
      role="region"
      aria-label={title}
      style={customAccentStyle}
      className={`relative flex flex-col bg-surface-card border-3 border-black text-neutral-100 rounded-none transition-all duration-150 select-none ${
        !accent ? 'shadow-retro-accent-lg' : ''
      } ${isMaximized ? 'w-full h-full' : ''} ${className}`}
    >
      {/* 1. Window Header / Title Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-retro-charcoal border-b-3 border-black select-none">
        {/* Left: Window Dots (Close, Min, Max) */}
        <div className="flex items-center gap-2">
          {/* Close Dot */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close window"
            title="Close"
            className="w-3.5 h-3.5 rounded-full bg-[#ef4444] border-2 border-black flex items-center justify-center group cursor-pointer hover:opacity-90 active:scale-95"
          >
            <X className="w-2.5 h-2.5 text-black opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          {/* Minimize Dot */}
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize window"
            title="Minimize"
            className="w-3.5 h-3.5 rounded-full bg-[#f59e0b] border-2 border-black flex items-center justify-center group cursor-pointer hover:opacity-90 active:scale-95"
          >
            <Minus className="w-2 h-2 text-black opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          {/* Maximize Dot */}
          <button
            type="button"
            onClick={handleMaximize}
            aria-label="Maximize window"
            title="Maximize"
            className="w-3.5 h-3.5 rounded-full bg-[#10b981] border-2 border-black flex items-center justify-center group cursor-pointer hover:opacity-90 active:scale-95"
          >
            <Square className="w-1.5 h-1.5 text-black opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          {/* Optional Tab Badge Label */}
          {tabLabel && (
            <span className="ml-2 px-2 py-0.5 text-xs font-pixel bg-accent text-black border border-black uppercase font-bold tracking-wide">
              {tabLabel}
            </span>
          )}
        </div>

        {/* Center: Title & Optional Icon */}
        <div className="flex items-center gap-2 font-pixel text-sm tracking-wide text-slate-100 truncate px-2 font-bold">
          {icon && <span className="inline-flex text-accent">{icon}</span>}
          <span className="truncate">{title}</span>
        </div>

        {/* Right: Retro Window Decoration / Mini Pin */}
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-neutral-600 border border-black inline-block" />
          <span className="w-2 h-2 bg-neutral-500 border border-black inline-block" />
          <span className="w-2 h-2 bg-accent border border-black inline-block" />
        </div>
      </div>

      {/* 2. Optional Address Bar (Browser-style navigation) */}
      {showAddressBar && !isMinimized && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-sunken border-b-2 border-black text-xs font-mono">
          <div className="flex items-center gap-1 text-slate-300">
            <Globe className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs uppercase font-sans font-semibold tracking-tight text-slate-300 hidden sm:inline">
              URL:
            </span>
          </div>
          <div className="flex-1 flex items-center bg-surface-dark border border-neutral-700 px-2.5 py-1 text-xs text-slate-200 font-mono select-text truncate shadow-inner">
            <span className="text-accent mr-1 font-semibold">https://</span>
            <span className="truncate">{address}</span>
          </div>
          <button
            type="button"
            aria-label="Refresh page"
            title="Refresh"
            className="p-1 hover:bg-neutral-800 border border-transparent hover:border-black text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Window Content */}
      {!isMinimized && (
        <div className="flex-1 p-4 md:p-6 overflow-auto bg-surface-card select-text text-base leading-relaxed">
          {children}
        </div>
      )}

      {/* 4. Footer Status Bar with Segmented Loading Strip */}
      {showFooter && !isMinimized && (
        <div className="flex items-center justify-between px-3 py-2 bg-retro-charcoal border-t-3 border-black text-xs font-sans text-slate-300 select-none">
          {/* Status text */}
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse inline-block" />
            <span className="font-sans text-xs font-medium text-slate-200 truncate">
              {status}
            </span>
          </div>

          {/* Segmented Loading Strip */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300 font-sans font-semibold uppercase hidden sm:inline">
              SECURE
            </span>
            <LoadingBar
              value={100}
              segments={8}
              size="sm"
              accent={accent}
              animated={false}
              className="w-20"
            />
          </div>
        </div>
      )}
    </div>
  );
}
