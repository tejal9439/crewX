import React from 'react';
import { PixelCursor, LoadingBar } from '../retro';

/**
 * Loader Component
 * Retro async loading indicator with CRT scanline pulse and pixel hourglass.
 * 
 * @param {Object} props
 * @param {string} [props.label="PROCESSING PROTOCOL..."]
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {string} [props.accent]
 * @param {string} [props.className='']
 */
export default function Loader({
  label = 'PROCESSING PROTOCOL...',
  size = 'md',
  accent,
  className = '',
}) {
  const sizeMap = {
    sm: { cursor: 16, barWidth: 'w-24', text: 'text-[9px]' },
    md: { cursor: 24, barWidth: 'w-40', text: 'text-[11px]' },
    lg: { cursor: 32, barWidth: 'w-64', text: 'text-xs' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2.5 p-4 select-none ${className}`}
    >
      <div className="flex items-center gap-3">
        <PixelCursor
          variant="wait"
          size={currentSize.cursor}
          color={accent || 'var(--page-accent)'}
        />
        <span
          className={`font-pixel text-neutral-200 tracking-wider uppercase animate-pulse ${currentSize.text}`}
        >
          {label}
        </span>
      </div>

      <LoadingBar
        animated
        segments={10}
        size="sm"
        accent={accent}
        className={currentSize.barWidth}
      />
    </div>
  );
}
