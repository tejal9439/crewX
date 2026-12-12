import React from 'react';

/**
 * PixelCursor Component
 * Retro pixelated desktop cursor used as visual decoration, badges, or pointers.
 * 
 * @param {Object} props
 * @param {'pointer'|'hand'|'wait'|'text'} [props.variant='pointer'] - Cursor shape
 * @param {string} [props.color='#ffffff'] - Main cursor fill color
 * @param {string} [props.outline='#000000'] - Outline border color
 * @param {number} [props.size=20] - Width/height in pixels
 * @param {string} [props.className=''] - Extra classes
 */
export default function PixelCursor({
  variant = 'pointer',
  color = '#ffffff',
  outline = '#000000',
  size = 20,
  className = '',
}) {
  // Classic 1995/Windows 98 Default Arrow Pointer (16x22 pixel art)
  const renderPointer = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pixel-rendering inline-block"
      aria-hidden="true"
    >
      {/* Outer dark stroke */}
      <path
        d="M0 0v16l4-4 3 7 3-1-3-7h6L0 0z"
        fill={outline}
      />
      {/* Inner fill */}
      <path
        d="M1 2v12.5l3.2-3.2.3-.3.4.2 2.8 6.5 1.4-.5-2.8-6.5-.2-.5.5-.1 4.7-.2L1 2z"
        fill={color}
      />
    </svg>
  );

  // Retro Clicking Hand / Link Pointer (16x20)
  const renderHand = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pixel-rendering inline-block"
      aria-hidden="true"
    >
      {/* Outline */}
      <path
        d="M5 0h3v8h1V4h2v5h1V5h2v6h1V8h2v9h-1v2h-1v1H5v-1H4v-3H3v-2H2v-3h1v-1h2V0z"
        fill={outline}
      />
      {/* Fill */}
      <path
        d="M6 1h1v8H6zm4 4h1v6h-1zm2 1h1v6h-1zm2 3h1v6h-1zM4 11h1v4H4zm1 5h8v2H5z"
        fill={color}
      />
    </svg>
  );

  // Hourglass / Wait (14x18)
  const renderWait = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pixel-rendering inline-block"
      aria-hidden="true"
    >
      <path
        d="M0 0h14v2H0zm1 2h12v2H1zm1 2h10v2H2zm1 2h8v2H3zm2 2h4v2H5zm-2 2h8v2H3zm-1 2h10v2H2zm-1 2h12v2H1zm-1 2h14v2H0z"
        fill={outline}
      />
      <rect x="2" y="3" width="10" height="2" fill={color} />
      <rect x="5" y="7" width="4" height="4" fill="var(--page-accent)" />
    </svg>
  );

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      {variant === 'hand' && renderHand()}
      {variant === 'wait' && renderWait()}
      {variant === 'pointer' && renderPointer()}
    </span>
  );
}
