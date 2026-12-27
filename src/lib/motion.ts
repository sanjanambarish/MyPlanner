import type { Transition, Variants } from 'framer-motion';

/**
 * Bloomday Motion Language
 * Every curve communicates calm physical presence — zero jarring snaps, zero excessive bounce.
 */
export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.8,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 230,
  damping: 26,
  mass: 0.95,
};

export const SPRING_MAGNETIC: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 25,
  mass: 0.85,
};

export const EASE_ORGANIC = [0.22, 1, 0.36, 1] as const;

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.42,
      ease: EASE_ORGANIC,
      staggerChildren: 0.045,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: 'blur(2px)',
    transition: {
      duration: 0.24,
      ease: EASE_ORGANIC,
    },
  },
};

export const cardItemVariants: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: EASE_ORGANIC,
    },
  },
};
