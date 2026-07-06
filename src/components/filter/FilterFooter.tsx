import { getActiveFilterCount } from "@/components/filter/helpers/filter-count"
import { Button } from "@/components/ui/button"
import type { FindingsFiltersValue } from "@/types/findings-filter"

type FilterFooterProps = {
  value: FindingsFiltersValue
  disabled: boolean
  onReset: () => void
}

export function FilterFooter({ value, disabled, onReset }: FilterFooterProps) {
  const activeCount = getActiveFilterCount(value)

  return (
    <div className="flex items-center justify-between border-t border-hairline bg-surface-1 px-[var(--space-md)] py-3 dark:bg-canvas">
      <span className="text-body-sm text-ink-subtle">
        <span className="font-medium text-ink">{activeCount}</span> filters
        selected
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 border-hairline bg-surface-2 text-ink-muted hover:text-ink"
        disabled={disabled}
        aria-label="Reset all filters"
        onClick={onReset}
      >
        Reset
      </Button>
    </div>
  )
}
