import { cn } from "@/lib/cn"

type CompareSectionProps = {
  children: React.ReactNode
  className?: string
}

type CompareSectionHeaderProps = {
  title: React.ReactNode
  subtitle?: React.ReactNode
  end?: React.ReactNode
  className?: string
}

export function CompareSection({ children, className }: CompareSectionProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-hairline bg-canvas",
        className,
      )}
    >
      {children}
    </div>
  )
}

export function CompareSectionHeader({
  title,
  subtitle,
  end,
  className,
}: CompareSectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-[var(--space-sm)] border-b border-hairline px-[var(--space-lg)] py-[var(--space-md)]",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-body-sm text-ink">{title}</p>
        {subtitle ? (
          <p className="text-caption text-ink-subtle">{subtitle}</p>
        ) : null}
      </div>
      {end ? <div className="shrink-0">{end}</div> : null}
    </div>
  )
}
