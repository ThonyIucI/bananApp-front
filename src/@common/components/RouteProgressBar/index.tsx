'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';

const START_DELAY_MS = 80;
const COMPLETE_HOLD_MS = 200;

/**
 * Thin progress bar shown at the top of the viewport during route
 * transitions. Listens to global Link clicks for immediate feedback,
 * then completes when the pathname actually changes.
 */
const RouteProgressBar = () => {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const startTimeoutRef = useRef<number | null>(null);
  const completeTimeoutRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  const stopTimers = () => {
    if (startTimeoutRef.current) {
      window.clearTimeout(startTimeoutRef.current);
      startTimeoutRef.current = null;
    }
    if (completeTimeoutRef.current) {
      window.clearTimeout(completeTimeoutRef.current);
      completeTimeoutRef.current = null;
    }
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const start = () => {
    stopTimers();
    startTimeoutRef.current = window.setTimeout(() => {
      setActive(true);
      setProgress(20);
      tickRef.current = window.setInterval(() => {
        setProgress((p) => {
          if (p >= 88) return p;
          const remaining = 95 - p;
          return p + Math.max(1, remaining * 0.08);
        });
      }, 180);
    }, START_DELAY_MS);
  };

  const complete = () => {
    stopTimers();
    setProgress(100);
    completeTimeoutRef.current = window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, COMPLETE_HOLD_MS);
  };

  useEffect(() => {
    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.button !== 0) return;

      const anchor = target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (anchor.target === '_blank') return;
      if (anchor.hasAttribute('download')) return;

      // Skip same-route clicks (no transition will happen)
      try {
        const url = new URL(href, window.location.origin);
        if (url.pathname === window.location.pathname) return;
      } catch {
        return;
      }

      start();
    };

    document.addEventListener('click', onAnchorClick);
    return () => document.removeEventListener('click', onAnchorClick);
  }, []);

  // Complete whenever the pathname has actually changed.
  useEffect(() => {
    if (!active) return;
    complete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => () => stopTimers(), []);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="route-progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
          aria-hidden
        >
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.25 }}
            className="h-full bg-[#27ae60] shadow-[0_0_12px_rgba(39,174,96,0.7)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RouteProgressBar;
