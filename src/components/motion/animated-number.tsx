"use client"

import * as React from "react"
import { animate, useReducedMotion } from "framer-motion"

import { EASE_OUT_EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

type AnimatedNumberProps = {
  /** Target value. Animates from the previous value (0 on first mount). */
  value: number
  /** Custom formatter; defaults to `Intl.NumberFormat`. */
  format?: (n: number) => string
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  /** Fixed fraction digits used when `format` is absent. */
  decimals?: number
  /** Animation duration in seconds (default 0.9). */
  duration?: number
  className?: string
  /** Accessible label; the animated digits are exposed as an image. */
  ariaLabel?: string
}

/**
 * Animated KPI/number. Tweens from the previous value to the new one with
 * `EASE_OUT_EXPO`. Under reduced motion the final value renders immediately.
 */
function AnimatedNumber({
  value,
  format,
  prefix,
  suffix,
  decimals,
  duration = 0.9,
  className,
  ariaLabel,
}: AnimatedNumberProps) {
  const reduce = useReducedMotion()
  const previous = React.useRef(0)
  const [display, setDisplay] = React.useState<number>(value)

  const numberFormat = React.useMemo(() => {
    if (format) return null
    return new Intl.NumberFormat(
      undefined,
      decimals !== undefined
        ? {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          }
        : undefined
    )
  }, [format, decimals])

  const formatValue = React.useCallback(
    (n: number) => (format ? format(n) : numberFormat!.format(n)),
    [format, numberFormat]
  )

  React.useEffect(() => {
    const from = previous.current
    previous.current = value

    if (reduce || from === value || !Number.isFinite(value)) {
      setDisplay(value)
      return
    }

    const controls = animate(from, value, {
      duration,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(latest),
      onComplete: () => setDisplay(value),
    })

    return () => controls.stop()
  }, [value, reduce, duration])

  return (
    <span
      className={cn("tabular-nums", className)}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
    >
      {prefix}
      {formatValue(display)}
      {suffix}
    </span>
  )
}

export { AnimatedNumber }
export type { AnimatedNumberProps }
