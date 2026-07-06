import type { ReactNode } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/cn"

type FilterOptionRowProps = {
  id: string
  checked: boolean
  onCheckedChange: () => void
  children: ReactNode
  mono?: boolean
}

export function FilterOptionRow({
  id,
  checked,
  onCheckedChange,
  children,
  mono = false,
}: FilterOptionRowProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "text-body-sm flex cursor-pointer items-center justify-between gap-[var(--space-sm)] rounded-md px-[var(--space-xs)] py-2 transition-colors",
        checked
          ? "bg-surface-2 text-ink"
          : "text-ink-muted hover:bg-surface-2 hover:text-ink dark:hover:bg-surface-2/60"
      )}
    >
      <span
        className={cn(
          "min-w-0 text-[13.5px] leading-snug",
          mono && "text-mono truncate"
        )}
      >
        {children}
      </span>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="shrink-0"
      />
    </label>
  )
}
