"use client"

import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

type PageHeaderProps = {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: LucideIcon
  actions?: React.ReactNode
  className?: string
}

/**
 * Consistent module header: optional icon, title, one-line description and
 * the primary action(s). Reveals once with a small rise.
 */
function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <Reveal
      data-slot="page-header"
      y={10}
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {Icon ? (
          <span
            data-slot="page-header-icon"
            className="glass-pill text-primary flex size-10 shrink-0 items-center justify-center rounded-xl border"
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-1 text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div
          data-slot="page-header-actions"
          className="flex shrink-0 flex-wrap items-center gap-2"
        >
          {actions}
        </div>
      ) : null}
    </Reveal>
  )
}

export { PageHeader }
export type { PageHeaderProps }
