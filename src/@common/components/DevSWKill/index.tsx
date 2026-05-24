'use client';

import { useEffect } from 'react';

/**
 * Dev-only safety net: unregisters any service worker that survived from a
 * previous production build and wipes its caches. Without this, a phone that
 * once visited the PWA keeps getting served stale chunks whose hashes no
 * longer exist in dev, leaving the page hydrated-but-dead.
 */
export const DevSWKill = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});

    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .catch(() => {});
    }
  }, []);

  return null;
};
