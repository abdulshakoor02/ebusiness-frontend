"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type AmbientBackgroundProps = {
  className?: string
}

/**
 * Fixed, pointer-events-none ambient layer with slow blue / indigo / emerald
 * blobs in the existing tone. Blobs are static under reduced motion.
 */
function AmbientBackground({ className }: AmbientBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      data-glass="ambient"
      data-slot="ambient-background"
      className={cn("ambient-background", className)}
    >
      <div className="ambient-blob ambient-blob-blue" />
      <div className="ambient-blob ambient-blob-indigo" />
      <div className="ambient-blob ambient-blob-emerald" />
    </div>
  )
}

export { AmbientBackground }
export type { AmbientBackgroundProps }
