import { Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { FilterOptionRow } from "@/components/filter/FilterOptionRow"
import { getFilterCategorySectionLabel } from "@/components/filter/helpers/filter-config"
import {
  isFilterOptionSelected,
  toggleFilterValue,
} from "@/components/filter/helpers/toggle-filter-value"
import { Input } from "@/components/ui/input"
import { usePackageNameSearch } from "@/hooks/use-package-name-search"
import type { FindingsFiltersValue } from "@/types/findings-filter"

type FilterPackagePanelProps = {
  value: FindingsFiltersValue
  onChange: (value: FindingsFiltersValue) => void
}

export function FilterPackagePanel({
  value,
  onChange,
}: FilterPackagePanelProps) {
  const [inputValue, setInputValue] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputValue)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [inputValue])

  const { data: searchResults = [], isFetching } = usePackageNameSearch(
    debouncedQuery
  )

  const visibleOptions = useMemo(() => {
    const merged = new Set([...value.packageName, ...searchResults])
    return [...merged].sort((a, b) => a.localeCompare(b))
  }, [searchResults, value.packageName])

  const showHint = debouncedQuery.trim().length < 2

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative mb-[var(--space-xs)]">
        <Search className="pointer-events-none absolute top-1/2 left-[10px] size-3.5 -translate-y-1/2 text-ink-subtle" />
        <Input
          type="search"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Search packages"
          aria-label="Search packages"
          className="h-8 border-hairline bg-canvas pl-8 text-[13px] shadow-none dark:bg-surface-1"
        />
      </div>

      <div className="text-caption mb-[var(--space-xs)] px-[var(--space-xs)] uppercase tracking-wide text-ink-subtle">
        {getFilterCategorySectionLabel("packageName")}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {showHint ? (
          <p className="text-caption px-[var(--space-xs)] py-2 text-ink-subtle">
            Type at least 2 characters to search
          </p>
        ) : isFetching && visibleOptions.length === 0 ? (
          <p className="text-caption px-[var(--space-xs)] py-2 text-ink-subtle">
            Searching…
          </p>
        ) : visibleOptions.length === 0 ? (
          <p className="text-caption px-[var(--space-xs)] py-2 text-ink-subtle">
            No packages found
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {visibleOptions.map((packageName) => {
              const checked = isFilterOptionSelected(
                value,
                "packageName",
                packageName
              )
              const checkboxId = `filter-packageName-${packageName}`

              return (
                <li key={packageName}>
                  <FilterOptionRow
                    id={checkboxId}
                    checked={checked}
                    mono
                    onCheckedChange={() =>
                      onChange(
                        toggleFilterValue(value, "packageName", packageName)
                      )
                    }
                  >
                    {packageName}
                  </FilterOptionRow>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
