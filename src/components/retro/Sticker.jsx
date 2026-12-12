import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Sticker Component
 * Y2K / retro notebook style tilted sticker with thick border and block shadow.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Sticker text or content
 * @param {string} [props.color] - Background color or CSS variable
 * @param {string} [props.textColor="#000000"] - Text color
 * @param {number|string} [props.tilt=-3] - Degree of tilt rotation (-5 to 5)
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Sticker size
 * @param {boolean} [props.sparkle=false] - Show sparkle icon
 * @param {React.ReactNode} [props.icon] - Optional leading icon
 * @param {string} [props.className=''] - Additional class names
 */
export default function Sticker({
  children,
  color,
  textColor = '#000000',
  tilt = -3,
  size = 'md',
  sparkle = false,
  icon,
  className = '',
}) {
  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5 border-2',
    md: 'text-sm px-3 py-1 border-2',
    lg: 'text-base px-4 py-1.5 border-3',
  };

  const stickerStyle = {
    backgroundColor: color || 'var(--page-accent)',
    color: textColor,
    transform: tilt ? `rotate(${tilt}deg)` : 'none',
    boxShadow: '3px 3px 0px #000000',
  };

  return (
    <div
      style={stickerStyle}
      className={`inline-flex items-center gap-1.5 font-pixel font-bold uppercase tracking-wider border-black select-none transition-transform hover:scale-105 ${sizeStyles[size] || sizeStyles.md} ${className}`}
    >
      {sparkle && <Sparkles className="w-3 h-3 text-black animate-pulse" />}
      {icon && <span className="inline-flex">{icon}</span>}
      <span className="drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">{children}</span>
    </div>
  );
}
