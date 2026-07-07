import { cn } from "@/lib/cn"

type AppToolbarProps = {
  children: React.ReactNode
  className?: string
}

export function AppToolbar({ children, className }: AppToolbarProps) {
  return (
    <div
      className={cn(
        "flex min-h-[50px] shrink-0 items-center justify-start gap-[var(--space-sm)] border-b border-border px-3 py-2",
        className,
      )}
    >
      {children}
    </div>
  )
}
