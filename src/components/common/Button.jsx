import React from 'react';
import { PixelCursor } from '../retro';

/**
 * Button Component
 * High-fidelity retro push button with 3D depressed active states,
 * keyboard accessibility, loading state, and distinct retro themes.
 * 
 * @param {Object} props
 * @param {'primary'|'secondary'|'danger'|'outline'|'retro'|'ghost'} [props.variant='retro']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {boolean} [props.isLoading=false]
 * @param {React.ReactNode} [props.icon]
 * @param {boolean} [props.showCursor=false] - Show pixel pointer on hover
 */
export default function Button({
  children,
  variant = 'retro',
  size = 'md',
  isLoading = false,
  icon,
  showCursor = false,
  disabled = false,
  className = '',
  type = 'button',
  onClick,
  ...rest
}) {
  const sizeStyles = {
    sm: 'text-xs py-1.5 px-3 gap-1.5 border-2',
    md: 'text-sm py-2 px-4 gap-2 border-2',
    lg: 'text-base py-2.5 px-5 gap-2.5 border-3',
  };

  const variantStyles = {
    // Retro standard beveled window button
    retro:
      'bg-surface-elevated text-neutral-100 border-black shadow-[3px_3px_0px_#000000] hover:bg-neutral-800 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--page-accent)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000000]',
    // Accent primary button
    primary:
      'bg-accent text-black font-bold border-black shadow-[3px_3px_0px_#000000] hover:bg-accent-light hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--page-accent-dark)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000000]',
    // Secondary cyan/subtle
    secondary:
      'bg-surface-sunken text-neutral-200 border-black shadow-[3px_3px_0px_#000000] hover:border-accent hover:text-white active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000000]',
    // Danger red button
    danger:
      'bg-[#ef4444] text-white font-bold border-black shadow-[3px_3px_0px_#000000] hover:bg-red-400 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000000]',
    // Outline button
    outline:
      'bg-transparent text-neutral-200 border-neutral-600 hover:border-accent hover:text-accent hover:bg-neutral-900 active:bg-neutral-800',
    // Ghost
    ghost:
      'bg-transparent text-neutral-300 border-transparent hover:bg-surface-elevated hover:text-white',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-sans font-semibold select-none transition-all duration-75 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-[2px_2px_0px_#000000] group ${
        sizeStyles[size] || sizeStyles.md
      } ${variantStyles[variant] || variantStyles.retro} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-current animate-ping" />
          <span>LOADING...</span>
        </span>
      ) : (
        <>
          {showCursor && (
            <PixelCursor
              variant="pointer"
              size={14}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            />
          )}
          {icon && <span className="inline-flex flex-shrink-0">{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}
