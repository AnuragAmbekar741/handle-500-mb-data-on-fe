import { cn } from "@/lib/cn"

type AppToolbarProps = {
  children: React.ReactNode
  end?: React.ReactNode
  className?: string
}

export function AppToolbar({ children, end, className }: AppToolbarProps) {
  return (
    <div
      className={cn(
        "flex min-h-[50px] shrink-0 items-center justify-between gap-[var(--space-sm)] border-b border-border px-3 py-2",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-[var(--space-sm)]">
        {children}
      </div>
      {end ? (
        <div className="flex shrink-0 items-center gap-[var(--space-sm)]">
          {end}
        </div>
      ) : null}
    </div>
  )
}
