import { ListFilter } from "lucide-react"
import { useState } from "react"

import {
  FILTER_CATEGORIES,
  type FilterCategoryConfig,
} from "@/components/filter/helpers/filter-tier-one-config"
import {
  getActiveFilterCount,
  getCategorySelectionCount,
  isFiltersEmpty,
} from "@/components/filter/helpers/filter-count"
import {
  isFilterOptionSelected,
  toggleFilterValue,
} from "@/components/filter/helpers/toggle-filter-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/cn"
import {
  EMPTY_FINDINGS_FILTERS,
  type FilterCategoryId,
  type FindingsFiltersValue,
} from "@/types/findings-filter"

type FilterProps = {
  value: FindingsFiltersValue
  onChange: (value: FindingsFiltersValue) => void
  className?: string
}

function getCategoryById(categoryId: FilterCategoryId): FilterCategoryConfig {
  const category = FILTER_CATEGORIES.find((item) => item.id === categoryId)
  if (!category) {
    throw new Error(`Unknown filter category: ${categoryId}`)
  }

  return category
}

export function Filter({ value, onChange, className }: FilterProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<FilterCategoryId>(
    FILTER_CATEGORIES[0]!.id
  )

  const activeCount = getActiveFilterCount(value)
  const activeCategory = getCategoryById(activeCategoryId)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn("gap-[var(--space-xs)]", className)}
            aria-label={
              activeCount > 0
                ? `Filter, ${activeCount} active`
                : "Filter findings"
            }
          />
        }
      >
        <ListFilter />
        Filter
        {activeCount > 0 ? (
          <Badge
            variant="secondary"
            className="text-caption h-5 min-w-5 border-hairline bg-surface-2 px-1.5 text-ink-muted"
          >
            {activeCount}
          </Badge>
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-max max-w-[min(100vw-2rem,26rem)] gap-0 rounded-md border border-hairline bg-canvas p-0 text-ink shadow-none ring-0 dark:bg-surface-1"
      >
        <div className="flex items-center justify-between border-b border-hairline px-3 py-1.5">
          <h2 className="text-display-sm text-ink">Filters</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-caption h-8 text-ink-muted hover:text-ink"
            disabled={isFiltersEmpty(value)}
            aria-label="Clear all filters"
            onClick={() => onChange(EMPTY_FINDINGS_FILTERS)}
          >
            Clear
          </Button>
        </div>

        <div className="flex min-h-[220px]">
          <div
            className="w-40 shrink-0 border-r border-hairline py-[var(--space-xs)]"
            role="tablist"
            aria-label="Filter categories"
          >
            {FILTER_CATEGORIES.map((category) => {
              const selectionCount = getCategorySelectionCount(
                value,
                category.id
              )
              const isActive = category.id === activeCategoryId

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={cn(
                    "text-body-sm flex w-full items-center justify-between gap-[var(--space-xs)] border-l-2 border-transparent px-[var(--space-md)] py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas dark:focus-visible:ring-offset-surface-1",
                    isActive
                      ? "border-l-primary bg-surface-2 text-ink"
                      : "text-ink-muted hover:bg-surface-2 hover:text-ink dark:hover:bg-surface-2/60"
                  )}
                  onClick={() => setActiveCategoryId(category.id)}
                >
                  <span>{category.label}</span>
                  {selectionCount > 0 ? (
                    <Badge
                      variant="outline"
                      className="text-caption h-5 min-w-5 border-hairline px-1.5 text-ink-subtle"
                    >
                      {selectionCount}
                    </Badge>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div
            className="w-48 shrink-0 px-[var(--space-md)] py-[var(--space-sm)]"
            role="tabpanel"
            aria-label={`${activeCategory.label} options`}
          >
            <div className="max-h-[240px] overflow-y-auto">
              <ul className="flex flex-col">
                {activeCategory.options.map((option) => {
                  const checked = isFilterOptionSelected(
                    value,
                    activeCategory.id,
                    option.value
                  )
                  const checkboxId = `filter-${activeCategory.id}-${option.value}`

                  return (
                    <li key={option.value}>
                      <label
                        htmlFor={checkboxId}
                        className="text-body-sm flex cursor-pointer items-center gap-[var(--space-sm)] rounded-md py-2.5 pr-[var(--space-xs)] text-ink hover:bg-surface-2 dark:hover:bg-surface-2/60"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          onCheckedChange={() =>
                            onChange(
                              toggleFilterValue(
                                value,
                                activeCategory.id,
                                option.value
                              )
                            )
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
