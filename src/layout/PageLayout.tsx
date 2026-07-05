import { cn } from "@/lib/cn"

type PageLayoutProps = {
  children: React.ReactNode
  className?: string
}

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto p-[var(--space-lg)]",
        className,
      )}
    >
      {children}
    </div>
  )
}
