import {
  FILTER_CATEGORIES,
  FILTER_CATEGORY_ICONS,
} from "@/components/filter/helpers/filter-config"
import { getCategorySelectionCount } from "@/components/filter/helpers/filter-count"
import { cn } from "@/lib/cn"
import type { FilterCategoryId, FindingsFiltersValue } from "@/types/findings-filter"

type FilterCategoryRailProps = {
  value: FindingsFiltersValue
  activeCategoryId: FilterCategoryId
  onCategoryChange: (categoryId: FilterCategoryId) => void
}

export function FilterCategoryRail({
  value,
  activeCategoryId,
  onCategoryChange,
}: FilterCategoryRailProps) {
  return (
    <div
      className="w-[210px] shrink-0 overflow-y-auto border-r border-hairline bg-surface-1 p-[var(--space-xs)] dark:bg-canvas"
      role="tablist"
      aria-label="Filter categories"
    >
      {FILTER_CATEGORIES.map((category) => {
        const selectionCount = getCategorySelectionCount(value, category.id)
        const isActive = category.id === activeCategoryId
        const Icon = FILTER_CATEGORY_ICONS[category.id]

        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={cn(
              "text-body-sm relative flex w-full cursor-pointer items-center gap-[var(--space-sm)] rounded-md px-[var(--space-sm)] py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas dark:focus-visible:ring-offset-surface-1",
              isActive
                ? "bg-surface-2 text-ink"
                : "text-ink-muted hover:bg-surface-2 hover:text-ink dark:hover:bg-surface-2/60"
            )}
            onClick={() => onCategoryChange(category.id)}
          >
            {isActive ? (
              <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-primary" />
            ) : null}
            <Icon className="size-[15px] shrink-0" />
            <span className="min-w-0 flex-1 truncate">{category.label}</span>
            {selectionCount > 0 ? (
              <span className="text-caption shrink-0 text-primary">
                {selectionCount}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
