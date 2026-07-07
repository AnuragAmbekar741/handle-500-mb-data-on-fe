import { Calendar } from "lucide-react"

import { FilterOptionRow } from "@/components/filter/FilterOptionRow"
import { getPublishedYearOptions } from "@/components/filter/helpers/published-year-options"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/cn"

type AnalyticsPublishedFilterProps = {
  value: number | null
  onChange: (value: number | null) => void
  className?: string
  disabled?: boolean
}

export function AnalyticsPublishedFilter({
  value,
  onChange,
  className,
  disabled = false,
}: AnalyticsPublishedFilterProps) {
  const years = getPublishedYearOptions()

  function handleYearToggle(year: number) {
    onChange(value === year ? null : year)
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            className={cn(
              "h-[34px] gap-[var(--space-xs)] border-hairline bg-surface-2 px-[13px] text-[13px] font-medium",
              className,
            )}
            aria-label={
              value !== null
                ? `Published year ${value} selected`
                : "Filter by published year"
            }
          />
        }
      >
        <Calendar className="size-3.5 text-ink-subtle" />
        Published
        <span
          className={cn(
            "text-caption ml-0.5 inline-flex h-[17px] min-w-[34px] items-center justify-center rounded-full px-1.5 font-semibold",
            value !== null
              ? "bg-primary text-primary-foreground"
              : "invisible",
          )}
          aria-hidden={value === null}
        >
          {value ?? "2025"}
        </span>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[280px] gap-0 overflow-hidden rounded-md border border-hairline bg-surface-1 p-0 text-ink shadow-none ring-0"
      >
        <div className="px-[14px] py-3">
          <div className="text-caption mb-[var(--space-xs)] px-[var(--space-xs)] uppercase tracking-wide text-ink-subtle">
            Published year
          </div>
          <ul className="flex max-h-[280px] flex-col gap-0.5 overflow-y-auto">
            <li>
              <FilterOptionRow
                id="analytics-published-all-time"
                checked={value === null}
                onCheckedChange={() => onChange(null)}
              >
                All time
              </FilterOptionRow>
            </li>
            {years.map((year) => {
              const checked = value === year
              const checkboxId = `analytics-published-${year}`

              return (
                <li key={year}>
                  <FilterOptionRow
                    id={checkboxId}
                    checked={checked}
                    mono
                    onCheckedChange={() => handleYearToggle(year)}
                  >
                    {year}
                  </FilterOptionRow>
                </li>
              )
            })}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  )
}
