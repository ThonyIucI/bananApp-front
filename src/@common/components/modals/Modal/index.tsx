'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLenis } from 'lenis/react';
import { useMediaQueryScreen } from '@/@common/hooks/useMediaQueryScreen';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg';
  /** Fired once the open animation finishes — ideal for deferring focus until the panel settles. */
  onEntered?: () => void;
}

const MAX_WIDTH_CLASS: Record<NonNullable<ModalProps['maxWidth']>, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
};

/** Matches Tailwind's `sm:` breakpoint so the animation tracks the layout switch. */
const DESKTOP_QUERY = '(min-width: 640px)';

/** Reusable modal with bottom-sheet on mobile and centered on desktop. */
export const Modal = ({ open, onClose, title, children, footer, maxWidth = 'md', onEntered }: ModalProps) => {
  const isDesktop = useMediaQueryScreen(DESKTOP_QUERY);
  const prefersReducedMotion = useReducedMotion();
  const lenis = useLenis();

  // Close on Escape and freeze background scroll while the modal is open.
  // Lenis (when present) owns the scroller, so pause it; the body overflow lock
  // covers contexts without Lenis (auth pages / reduced motion).
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [open, onClose, lenis]);

  // Panel hidden state: opacity-only when reduced motion, scale on desktop, slide-up sheet on mobile.
  const panelHidden = prefersReducedMotion
    ? { opacity: 0 }
    : isDesktop
      ? { opacity: 0, scale: 0.96 }
      : { opacity: 0, y: '100%' };

  const panelVisible = prefersReducedMotion
    ? { opacity: 1 }
    : isDesktop
      ? { opacity: 1, scale: 1 }
      : { opacity: 1, y: 0 };

  const enterTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: 'easeOut' as const };

  const exitTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: 'easeIn' as const };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
        >
          <motion.div
            className={`w-full rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-2xl sm:pb-0 ${MAX_WIDTH_CLASS[maxWidth]}`}
            initial={panelHidden}
            animate={panelVisible}
            exit={{ ...panelHidden, transition: exitTransition }}
            transition={enterTransition}
            onAnimationComplete={() => { if (open) onEntered?.(); }}
          >
            <div className="flex justify-center pt-3 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-gray-300" />
            </div>
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 active:scale-[0.97]"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div data-lenis-prevent className="max-h-[65dvh] overflow-y-auto px-6 py-4">{children}</div>

            {footer && (
              <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4
                    shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] sm:shadow-none">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
