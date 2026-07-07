import { ListFilter } from "lucide-react"
import { useState } from "react"

import { FilterAppliedChips } from "@/components/filter/FilterAppliedChips"
import { FilterCategoryRail } from "@/components/filter/FilterCategoryRail"
import { FilterCheckboxPanel } from "@/components/filter/FilterCheckboxPanel"
import { FilterFooter } from "@/components/filter/FilterFooter"
import { FilterPackagePanel } from "@/components/filter/FilterPackagePanel"
import {
  FILTER_CATEGORIES,
  getCategoryById,
} from "@/components/filter/helpers/filter-config"
import {
  getActiveFilterCount,
  isFiltersEmpty,
} from "@/components/filter/helpers/filter-count"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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
  disabled?: boolean
}

type FilterTriggerLabelProps = {
  activeCount: number
}

function FilterTriggerLabel({ activeCount }: FilterTriggerLabelProps) {
  return (
    <>
      <ListFilter className="size-3.5 text-ink-subtle" />
      Filter
      {activeCount > 0 ? (
        <span className="text-caption ml-0.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-primary px-1.5 font-semibold text-primary-foreground">
          {activeCount}
        </span>
      ) : null}
    </>
  )
}

export function Filter({ value, onChange, className, disabled = false }: FilterProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<FilterCategoryId>(
    FILTER_CATEGORIES[0]!.id
  )

  const activeCount = getActiveFilterCount(value)
  const activeCategory = getCategoryById(activeCategoryId)

  const filterButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled}
      className={cn(
        "h-[34px] gap-[var(--space-xs)] border-hairline bg-surface-2 px-[13px] text-[13px] font-medium",
        className
      )}
      aria-label={
        activeCount > 0 ? `Filter, ${activeCount} active` : "Filter findings"
      }
    >
      <FilterTriggerLabel activeCount={activeCount} />
    </Button>
  )

  if (disabled) {
    return (
      <Tooltip>
        <TooltipTrigger render={filterButton} />
        <TooltipContent side="bottom">
          Filters available after findings finish loading
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Popover>
      <PopoverTrigger render={filterButton} />

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[500px] max-w-[min(100vw-2rem,600px)] gap-0 overflow-hidden rounded-md border border-hairline bg-surface-1 p-0 text-ink shadow-none ring-0"
      >
        <div className="flex items-center justify-between border-b border-hairline px-[var(--space-md)] py-[13px]">
          <div className="flex items-center gap-[var(--space-sm)]">
            <h2 className="text-[14px] font-semibold text-ink">Filters</h2>
            {activeCount > 0 ? (
              <Badge
                variant="outline"
                className="text-caption h-auto rounded-full border-hairline bg-surface-2 px-[7px] py-px font-normal text-ink-subtle"
              >
                {activeCount} applied
              </Badge>
            ) : null}
          </div>
        </div>

        <FilterAppliedChips value={value} onChange={onChange} />

        <div className="flex h-[340px]">
          <FilterCategoryRail
            value={value}
            activeCategoryId={activeCategoryId}
            onCategoryChange={setActiveCategoryId}
          />

          <div
            className="min-w-0 flex-1 px-[14px] py-3"
            role="tabpanel"
            aria-label={`${activeCategory.label} options`}
          >
            {activeCategory.panel === "checkbox" ? (
              <FilterCheckboxPanel
                category={activeCategory}
                value={value}
                onChange={onChange}
              />
            ) : null}

            {activeCategory.panel === "searchable-checkbox" ? (
              <FilterPackagePanel value={value} onChange={onChange} />
            ) : null}
          </div>
        </div>

        <FilterFooter
          value={value}
          disabled={isFiltersEmpty(value)}
          onReset={() => onChange(EMPTY_FINDINGS_FILTERS)}
        />
      </PopoverContent>
    </Popover>
  )
}
