import React from 'react';
import { Sticker } from '../retro';
import Button from './Button';

/**
 * EmptyState Component
 * Retro empty state with pixel art floppy disk / folder illustration.
 * 
 * @param {Object} props
 * @param {string} [props.title="No Records Found"]
 * @param {string} [props.description="There are no items matching this filter in the archive."]
 * @param {string} [props.actionText] - CTA button label
 * @param {Function} [props.onAction] - CTA button callback
 * @param {'floppy'|'folder'|'search'} [props.variant='floppy']
 * @param {string} [props.className='']
 */
export default function EmptyState({
  title = 'No Records Found',
  description = 'There are no items matching this criteria in the local sector.',
  actionText,
  onAction,
  variant = 'floppy',
  className = '',
}) {
  // Pixel Floppy Disk SVG (16x16)
  const renderFloppy = () => (
    <svg
      className="w-16 h-16 pixel-rendering text-accent"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer casing */}
      <path
        d="M1 1h12l2 2v12H1V1z"
        fill="#1f2330"
        stroke="#000000"
        strokeWidth="1.5"
      />
      {/* Label area */}
      <rect x="3" y="2" width="8" height="5" fill="#f8fafc" stroke="#000000" strokeWidth="1" />
      <rect x="4" y="3" width="6" height="1" fill="#ef4444" />
      <rect x="4" y="5" width="4" height="1" fill="#94a3b8" />
      {/* Shutter / Metal slider */}
      <rect x="3" y="9" width="10" height="6" fill="#334155" stroke="#000000" strokeWidth="1" />
      <rect x="5" y="10" width="3" height="4" fill="#0f172a" />
    </svg>
  );

  // Pixel Empty Folder SVG
  const renderFolder = () => (
    <svg
      className="w-16 h-16 pixel-rendering text-accent"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1 2h5l2 2h7v10H1V2z"
        fill="#f59e0b"
        stroke="#000000"
        strokeWidth="1.5"
      />
      <path
        d="M2 5h12l-1 8H1L2 5z"
        fill="#fbbf24"
        stroke="#000000"
        strokeWidth="1"
      />
    </svg>
  );

  return (
    <div
      role="region"
      aria-label={title}
      className={`flex flex-col items-center justify-center p-8 bg-surface-sunken border-2 border-black text-center shadow-retro ${className}`}
    >
      <div className="mb-3 relative">
        {variant === 'folder' ? renderFolder() : renderFloppy()}
        <span className="absolute -bottom-1 -right-2 w-3 h-3 bg-accent rotate-45 border border-black" />
      </div>

      <div className="mb-2">
        <Sticker size="sm" tilt={-2} color="var(--page-accent)">
          EMPTY SECTOR
        </Sticker>
      </div>

      <h3 className="font-pixel text-lg md:text-xl text-white mb-2 uppercase leading-snug">
        {title}
      </h3>

      <p className="text-base text-slate-300 font-sans prose-measure mb-5 leading-relaxed">
        {description}
      </p>

      {actionText && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
