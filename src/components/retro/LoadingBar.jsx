import React, { useEffect, useState } from 'react';

/**
 * LoadingBar Component
 * Segmented retro loading bar with animated pixel blocks and reduced-motion support.
 * 
 * @param {Object} props
 * @param {number} [props.value] - Progress percentage (0 - 100). If omitted, runs indeterminate animation.
 * @param {number} [props.segments=12] - Total number of segment blocks
 * @param {string} [props.accent] - Accent color for filled segments (defaults to var(--page-accent))
 * @param {string} [props.label] - Optional text label (e.g. "Loading...", "SYNCING 64%")
 * @param {boolean} [props.animated=true] - Whether indeterminate animation runs
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Height/size of the bar
 * @param {string} [props.className=''] - Extra classes
 */
export default function LoadingBar({
  value,
  segments = 12,
  accent,
  label,
  animated = true,
  size = 'md',
  className = '',
}) {
  const isIndeterminate = value === undefined || value === null;
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isIndeterminate || !animated) return;

    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % (segments + 4));
    }, 120);

    return () => clearInterval(interval);
  }, [isIndeterminate, animated, segments]);

  const heightClasses = {
    sm: 'h-2.5',
    md: 'h-4',
    lg: 'h-6',
  };

  const calculatedFilledCount = isIndeterminate
    ? -1
    : Math.round((Math.max(0, Math.min(100, value)) / 100) * segments);

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <div className="flex justify-between items-center text-xs font-sans font-semibold text-slate-200 uppercase tracking-wide">
          <span>{label}</span>
          {!isIndeterminate && <span>{Math.round(value)}%</span>}
        </div>
      )}

      {/* Segmented Container with retro sunken border */}
      <div
        role="progressbar"
        aria-valuenow={isIndeterminate ? undefined : value}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full flex gap-1 p-0.5 bg-surface-sunken border-2 border-black retro-inset ${heightClasses[size] || 'h-4'}`}
      >
        {Array.from({ length: segments }).map((_, i) => {
          let isFilled = false;
          let isGlow = false;

          if (isIndeterminate) {
            // Moving wave of 3 segments
            isFilled = i >= activeStep - 3 && i <= activeStep;
            isGlow = i === activeStep;
          } else {
            isFilled = i < calculatedFilledCount;
          }

          const fillStyle = isFilled
            ? { backgroundColor: accent || 'var(--page-accent)' }
            : { backgroundColor: 'rgba(255, 255, 255, 0.05)' };

          return (
            <div
              key={i}
              style={fillStyle}
              className={`flex-1 transition-colors duration-75 border border-black/40 ${
                isFilled ? 'shadow-[inset_1px_1px_0px_rgba(255,255,255,0.4)]' : ''
              } ${isGlow ? 'brightness-125' : ''}`}
            />
          );
        })}
      </div>
    </div>
  );
}
