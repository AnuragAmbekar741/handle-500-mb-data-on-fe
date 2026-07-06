import { X } from "lucide-react"

import {
  getAppliedFilterChips,
  removeAppliedFilterChip,
  type AppliedFilterChip,
} from "@/components/filter/helpers/get-applied-filter-chips"
import { cn } from "@/lib/cn"
import type { FindingsFiltersValue } from "@/types/findings-filter"

type FilterAppliedChipsProps = {
  value: FindingsFiltersValue
  onChange: (value: FindingsFiltersValue) => void
}

function AppliedFilterChipItem({
  chip,
  onRemove,
}: {
  chip: AppliedFilterChip
  onRemove: () => void
}) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-[var(--space-xs)] rounded-full border border-hairline bg-surface-2 py-0 pr-1.5 pl-2.5 text-[12px] whitespace-nowrap text-ink-muted">
      {chip.dotClassName ? (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", chip.dotClassName)}
        />
      ) : null}
      <span>{chip.label}</span>
      <button
        type="button"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-ink-subtle hover:text-ink"
        aria-label={`Remove ${chip.label}`}
        onClick={onRemove}
      >
        <X className="size-3" />
      </button>
    </span>
  )
}

export function FilterAppliedChips({ value, onChange }: FilterAppliedChipsProps) {
  const chips = getAppliedFilterChips(value)

  if (chips.length === 0) {
    return null
  }

  return (
    <div className="border-b border-hairline bg-canvas px-[var(--space-md)] py-[var(--space-sm)] dark:bg-surface-1">
      <div className="flex flex-nowrap gap-[var(--space-xs)] overflow-x-auto">
        {chips.map((chip) => (
          <AppliedFilterChipItem
            key={chip.id}
            chip={chip}
            onRemove={() => onChange(removeAppliedFilterChip(value, chip))}
          />
        ))}
      </div>
    </div>
  )
}
