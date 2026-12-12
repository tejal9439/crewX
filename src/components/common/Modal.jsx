import React, { useEffect } from 'react';
import { RetroWindow } from '../retro';

/**
 * Modal Component
 * Displays a popup dialog styled as an authentic desktop OS window
 * with backdrop dismiss, Escape key listener, and keyboard accessibility.
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {string} [props.title="CrewX Dialog"]
 * @param {string} [props.tabLabel="POPUP"]
 * @param {string} [props.accent]
 * @param {string} [props.status="Dialog Ready"]
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.footerActions]
 * @param {'sm'|'md'|'lg'|'xl'} [props.size='md']
 */
export default function Modal({
  isOpen,
  onClose,
  title = 'CrewX Dialog',
  tabLabel = 'POPUP',
  accent,
  status = 'Dialog Ready',
  children,
  footerActions,
  size = 'md',
}) {
  // Handle ESC key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px] animate-fade-in"
    >
      {/* Background click dismiss */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Window */}
      <div className={`w-full ${sizeClasses[size] || sizeClasses.md} animate-scale-up`}>
        <RetroWindow
          title={title}
          tabLabel={tabLabel}
          accent={accent}
          status={status}
          onClose={onClose}
          showAddressBar={false}
          className="shadow-retro-xl"
        >
          <div className="space-y-4">
            <div className="text-neutral-200 select-text font-sans">{children}</div>

            {footerActions && (
              <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-black">
                {footerActions}
              </div>
            )}
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
