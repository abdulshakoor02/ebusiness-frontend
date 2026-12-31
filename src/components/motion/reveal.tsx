"use client"

import * as React from "react"
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion"

import {
  EASE_OUT_EXPO,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion"

type RevealProps = Omit<
  HTMLMotionProps<"div">,
  "initial" | "whileInView" | "viewport" | "transition"
> & {
  children?: React.ReactNode
  /** Delay before the reveal starts (seconds). */
  delay?: number
  /** Vertical rise in px (12–16px for page/section entrances). */
  y?: number
  /** Only animate the first time it enters the viewport. */
  once?: boolean
}

/**
 * Fade + rise a section into view once. Respects `prefers-reduced-motion`
 * by rendering the final state immediately.
 */
function Reveal({
  children,
  delay = 0,
  y = 14,
  once = true,
  className,
  ...props
}: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    return (
      <motion.div className={className} {...props}>
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={once ? viewportOnce : { amount: 0.2 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

type StaggerProps = Omit<
  HTMLMotionProps<"div">,
  "initial" | "whileInView" | "viewport" | "transition" | "variants"
> & {
  children?: React.ReactNode
  /** Initial delay before the first child animates (seconds). */
  delay?: number
  /** Delay between children (seconds); keep 0.04–0.07 for lists/cards. */
  stagger?: number
  /** Only animate the first time it enters the viewport. */
  once?: boolean
}

/** Container that staggers `StaggerItem` children into view. */
function Stagger({
  children,
  delay = 0,
  stagger = 0.06,
  once = true,
  className,
  ...props
}: StaggerProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    return (
      <motion.div className={className} {...props}>
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      whileInView="visible"
      viewport={once ? viewportOnce : { amount: 0.2 }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

type StaggerItemProps = Omit<
  HTMLMotionProps<"div">,
  "variants" | "transition"
> & {
  children?: React.ReactNode
  /** Vertical rise in px. */
  y?: number
}

/** Child of `Stagger`; fades + rises with the container's stagger timing. */
function StaggerItem({
  children,
  y = 12,
  className,
  ...props
}: StaggerItemProps) {
  const reduce = useReducedMotion()

  if (reduce) {
    return (
      <motion.div className={className} {...props}>
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: EASE_OUT_EXPO },
        },
      }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export { Reveal, Stagger, StaggerItem }
export type { RevealProps, StaggerProps, StaggerItemProps }
