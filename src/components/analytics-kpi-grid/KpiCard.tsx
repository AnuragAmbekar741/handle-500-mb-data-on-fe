import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"

type KpiCardProps = {
  title: string
  value: number
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-w-0 flex-col gap-[var(--space-xs)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

const valueClasses = "text-display-md min-w-0 truncate text-ink tabular-nums"

export function KpiCard({
  title,
  value,
  isLoading = false,
  isError = false,
  className,
}: KpiCardProps) {
  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-[var(--space-xs)] h-10 w-36" />
      </div>
    )
  }

  if (isError) {
    return (
      <div
        className={cn(cardClasses, "border-error/40 bg-error-soft", className)}
        role="status"
        aria-label={`${title}: unable to load`}
      >
        <p className="text-body-sm text-mute">{title}</p>
        <p className={cn(valueClasses, "text-error")}>—</p>
        <p className="text-caption text-error">Unable to load</p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <p className="text-body-sm text-mute">{title}</p>
      <p className={valueClasses}>{value.toLocaleString("en-US")}</p>
    </div>
  )
}
