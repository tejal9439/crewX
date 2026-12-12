import React from 'react';

/**
 * Badge Component
 * Retro pixel-style tag badge with dark outlines, status variants, and offset shadows.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Badge content
 * @param {'accent'|'success'|'warning'|'danger'|'neutral'|'outline'} [props.variant='accent']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {boolean} [props.pulse=false] - Optional pulse dot
 * @param {string} [props.className='']
 */
export default function Badge({
  children,
  variant = 'accent',
  size = 'md',
  pulse = false,
  className = '',
}) {
  const variantStyles = {
    accent: 'bg-accent text-black border-black shadow-[2px_2px_0px_#000000]',
    success: 'bg-[#10b981] text-black border-black shadow-[2px_2px_0px_#000000]',
    warning: 'bg-[#f59e0b] text-black border-black shadow-[2px_2px_0px_#000000]',
    danger: 'bg-[#ef4444] text-white border-black shadow-[2px_2px_0px_#000000]',
    neutral: 'bg-surface-elevated text-slate-100 border-black shadow-[2px_2px_0px_#000000]',
    outline: 'bg-transparent text-slate-200 border-slate-500 shadow-none',
  };

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5 border',
    md: 'text-sm px-2.5 py-1 border-2',
    lg: 'text-base px-3 py-1.5 border-2',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans uppercase font-bold tracking-wide select-none ${
        variantStyles[variant] || variantStyles.accent
      } ${sizeStyles[size] || sizeStyles.md} ${className}`}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping inline-block" />
      )}
      <span>{children}</span>
    </span>
  );
}
