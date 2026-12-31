"use client"

import * as React from "react"
import { motion, useReducedMotion, type MotionProps } from "framer-motion"

import { Card } from "@/components/ui/card"
import { SPRING_SNAPPY } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * `motion.create(Card)` types the DOM `onAnimationStart` handler against
 * framer-motion's animation callback, which conflicts with Card's div props.
 * Card forwards every prop (including ref in React 19) to its div, so we
 * narrow the wrapper type to Card props plus the two motion props we use.
 */
const MotionCard = motion.create(Card) as unknown as React.ComponentType<
  React.ComponentProps<typeof Card> & {
    children?: React.ReactNode
    whileHover?: MotionProps["whileHover"]
    transition?: MotionProps["transition"]
  }
>

type GlassCardProps = React.ComponentProps<typeof Card> & {
  /** Hover lift (≤2px) + spring feedback. Defaults to true. */
  interactive?: boolean
  /** Track the pointer and paint a subtle radial highlight. Defaults to false. */
  spotlight?: boolean
}

/**
 * Card with the `glass-card` surface. Wraps `Card`, so children stay
 * `CardHeader` / `CardContent` / `CardFooter`. Hover lift and the pointer
 * spotlight are disabled under `prefers-reduced-motion`.
 */
function GlassCard({
  interactive = true,
  spotlight = false,
  className,
  children,
  onPointerMove,
  ...props
}: GlassCardProps) {
  const reduce = useReducedMotion()

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event)
      if (!spotlight) return
      const el = event.currentTarget
      const rect = el.getBoundingClientRect()
      el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`)
      el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`)
    },
    [onPointerMove, spotlight]
  )

  return (
    <MotionCard
      className={cn(
        "glass-card",
        interactive && "glass-card-interactive",
        spotlight && "spotlight",
        className
      )}
      whileHover={
        interactive && !reduce
          ? { y: -2, transition: SPRING_SNAPPY }
          : undefined
      }
      onPointerMove={spotlight ? handlePointerMove : onPointerMove}
      {...props}
    >
      {children}
    </MotionCard>
  )
}

export { GlassCard }
export type { GlassCardProps }
