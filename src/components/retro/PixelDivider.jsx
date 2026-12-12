import React from 'react';

/**
 * PixelDivider Component
 * A retro divider featuring a row of crisp pixel-art hearts, stars, or diamonds.
 * 
 * @param {Object} props
 * @param {'hearts'|'stars'|'diamonds'|'mixed'} [props.variant='hearts'] - Type of pixel symbol
 * @param {string} [props.color] - Color of the symbols (defaults to var(--page-accent))
 * @param {number} [props.count=7] - Number of repeating symbols
 * @param {string} [props.className=''] - Extra classes
 */
export default function PixelDivider({
  variant = 'hearts',
  color,
  count = 7,
  className = '',
}) {
  const symbolColor = color || 'var(--page-accent)';

  // Pixel Heart SVG (8x8 pixel art)
  const renderHeart = (key) => (
    <svg
      key={key}
      className="w-4 h-4 pixel-rendering inline-block flex-shrink-0"
      viewBox="0 0 10 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Black shadow outline */}
      <path
        d="M2 1h2v1h-2zM6 1h2v1h-2zM1 2h1v2h-1zM4 2h2v1h-2zM8 2h1v2h-1zM0 3h1v3h-1zM9 3h1v3h-1zM1 6h1v1h-1zM8 6h1v1h-1zM2 7h2v1h-2zM6 7h2v1h-2zM3 8h4v1h-4z"
        fill="#000000"
      />
      {/* Heart fill */}
      <path
        d="M2 2h2v1H2zm4 0h2v1H6zM1 3h8v2H1zm1 2h6v1H2zm1 1h4v1H3zm1 1h2v1H4z"
        fill={symbolColor}
      />
      {/* Highlight pixel */}
      <rect x="2" y="2" width="1" height="1" fill="#ffffff" opacity="0.8" />
    </svg>
  );

  // Pixel Star SVG (9x9 pixel art)
  const renderStar = (key) => (
    <svg
      key={key}
      className="w-4 h-4 pixel-rendering inline-block flex-shrink-0"
      viewBox="0 0 9 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 0h1v1H4zm-1 1h3v1H3zm-2 1h5v1H1zm-1 1h9v1H0zm1 1h7v1H1zm1 1h5v1H2zm1 1h3v1H3zm1 1h1v1H4z"
        fill={symbolColor}
      />
      <rect x="4" y="2" width="1" height="1" fill="#ffffff" opacity="0.9" />
    </svg>
  );

  // Pixel Diamond SVG (7x7)
  const renderDiamond = (key) => (
    <svg
      key={key}
      className="w-3.5 h-3.5 pixel-rendering inline-block flex-shrink-0"
      viewBox="0 0 7 7"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M3 0h1v1H3zm-1 1h3v1H2zm-1 1h5v1H1zm-1 1h7v1H0zm1 1h5v1H1zm1 1h3v1H2zm1 1h1v1H3z"
        fill={symbolColor}
      />
      <rect x="3" y="1" width="1" height="1" fill="#ffffff" opacity="0.8" />
    </svg>
  );

  const getSymbol = (index) => {
    if (variant === 'stars') return renderStar(index);
    if (variant === 'diamonds') return renderDiamond(index);
    if (variant === 'mixed') {
      const cycle = [renderHeart, renderStar, renderDiamond];
      return cycle[index % cycle.length](index);
    }
    return renderHeart(index);
  };

  return (
    <div
      role="separator"
      aria-label={`${variant} divider`}
      className={`flex items-center justify-center gap-3 my-4 select-none ${className}`}
    >
      <div className="flex-1 h-0.5 bg-neutral-800 border-b border-black" />
      <div className="flex items-center gap-2 px-2">
        {Array.from({ length: count }).map((_, i) => getSymbol(i))}
      </div>
      <div className="flex-1 h-0.5 bg-neutral-800 border-b border-black" />
    </div>
  );
}
