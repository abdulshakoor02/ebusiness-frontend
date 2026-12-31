import type { Transition, Variants } from "framer-motion";

/**
 * Motion tokens for the UI revamp.
 *
 * Keep these in sync with the CSS custom properties in `src/app/globals.css`
 * (`--ease-out-expo`, `--ease-out-quint`, `--ease-spring`).
 */

/** Primary enter/exit curve. */
export const EASE_OUT_EXPO: [number, number, number, number] = [
  0.16, 1, 0.3, 1,
];

/** Hover/expand curve. */
export const EASE_OUT_QUINT: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

/** Small press/active feedback only. */
export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
} as const satisfies Transition;

/** Larger surfaces / gentle reveals. */
export const SPRING_GENTLE = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 0.9,
} as const satisfies Transition;

/** Page/section entrance: opacity + a small rise, no scale on dense data. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE_OUT_EXPO },
  },
};

/** Default child variant for staggered lists/cards. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE_OUT_EXPO },
  },
};

/**
 * Container variant that staggers its children.
 * Stagger is capped by callers (lists/cards use 40–70ms).
 */
export function staggerContainer(
  stagger = 0.06,
  delayChildren = 0
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };
}

/** Reveal once when ~20% of the element is in view. */
export const viewportOnce = { once: true, amount: 0.2 } as const;
