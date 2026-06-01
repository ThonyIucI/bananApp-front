'use client';

import { ReactLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';

interface SmoothScrollProps {
  children: React.ReactNode;
  /** Applied to the scroller element — pass the overflow/height/padding classes here. */
  className?: string;
}

/**
 * Smooth-scroll container powered by Lenis. The rendered element IS the scroller,
 * so give it the `overflow-y-auto` / sizing / padding classes the old container had.
 * Falls back to native scroll when the user prefers reduced motion.
 * Descendants can call `useLenis()` to control the instance (e.g. stop it while a modal is open).
 */
export const SmoothScroll = ({ children, className }: SmoothScrollProps) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ReactLenis className={className} options={{ lerp: 0.1, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
};
