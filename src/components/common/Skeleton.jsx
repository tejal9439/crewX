import React from 'react';

/**
 * Skeleton Component
 * Retro pixelated placeholders with segmented scanline pulse animation.
 * 
 * @param {Object} props
 * @param {string} [props.className='']
 */
export function Skeleton({ className = '' }) {
  return (
    <div
      className={`bg-surface-elevated/70 border border-black/40 relative overflow-hidden animate-pulse ${className}`}
    >
      {/* Retro scanline stripe overlay */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.4) 2px, rgba(0, 0, 0, 0.4) 4px)',
        }}
      />
    </div>
  );
}

/**
 * SkeletonCard Component
 * Pre-styled retro window skeleton card
 */
export function SkeletonCard() {
  return (
    <div className="p-4 bg-surface-card border-2 border-black space-y-3 shadow-retro">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-12" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 flex-shrink-0" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-1 pt-1">
        <Skeleton className="h-2.5 w-full" />
        <Skeleton className="h-2.5 w-4/5" />
      </div>
      <div className="pt-2 border-t border-neutral-800 flex justify-between items-center">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-6 w-20" />
      </div>
    </div>
  );
}

/**
 * SkeletonAvatar Component
 */
export function SkeletonAvatar({ size = 48 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="p-1 bg-surface-card border-2 border-black shadow-[2px_2px_0px_#000000] flex-shrink-0"
    >
      <Skeleton className="w-full h-full" />
    </div>
  );
}

/**
 * SkeletonText Component
 */
export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export default Skeleton;
