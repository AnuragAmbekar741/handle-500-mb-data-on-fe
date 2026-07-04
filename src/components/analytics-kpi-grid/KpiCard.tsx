import { InfoIcon } from "lucide-react"

import type { KpiTone } from "@/components/analytics-kpi-grid/helpers/analytics-kpi-definitions"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/cn"
import { formatCompactNumber } from "@/lib/format-compact-number"

type KpiCardProps = {
  title: string
  value: number
  description: string
  subtitle?: string
  tone?: KpiTone
  isLoading?: boolean
  className?: string
}

const toneValueClasses: Record<KpiTone, string> = {
  default: "text-ink",
  critical: "text-ink",
  warning: "text-ink-muted",
}

export function KpiCard({
  title,
  value,
  description,
  subtitle,
  tone = "default",
  isLoading = false,
  className,
}: KpiCardProps) {
  const fullValue = value.toLocaleString("en-US")
  const tooltipText = `${fullValue} — ${description}`

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex flex-col gap-[var(--space-sm)] rounded-lg border border-hairline bg-surface-1 p-[var(--space-lg)]",
          className
        )}
      >
        <div className="flex items-start justify-between gap-[var(--space-xs)]">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="size-8 shrink-0 rounded-full" />
        </div>
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-[var(--space-sm)] rounded-lg border border-hairline bg-surface-1 p-[var(--space-lg)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-[var(--space-xs)]">
        <p className="text-caption text-ink-subtle">{title}</p>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0 text-ink-subtle hover:text-ink-muted"
                aria-label={`About ${title}`}
              >
                <InfoIcon className="size-4" aria-hidden />
              </Button>
            }
          />
          <TooltipContent className="max-w-xs text-left">
            {tooltipText}
          </TooltipContent>
        </Tooltip>
      </div>
      <p
        className={cn("text-headline tabular-nums", toneValueClasses[tone])}
      >
        {formatCompactNumber(value)}
      </p>
      {subtitle ? (
        <p className="text-caption text-ink-subtle">{subtitle}</p>
      ) : null}
    </div>
  )
}
