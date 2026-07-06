import { Check, X } from "lucide-react"

import { FilterOptionRow } from "@/components/filter/FilterOptionRow"
import {
  SEVERITY_DOT_CLASS,
  type CheckboxFilterCategoryConfig,
  getFilterCategorySectionLabel,
} from "@/components/filter/helpers/filter-config"
import {
  isFilterOptionSelected,
  toggleFilterValue,
} from "@/components/filter/helpers/toggle-filter-value"
import type { FindingsFiltersValue, FixStatusFilter } from "@/types/findings-filter"
import type { Severity } from "@/types/vulnerability/vulnerability"

type FilterCheckboxPanelProps = {
  category: CheckboxFilterCategoryConfig
  value: FindingsFiltersValue
  onChange: (value: FindingsFiltersValue) => void
}

function renderOptionLabel(
  categoryId: CheckboxFilterCategoryConfig["id"],
  optionValue: CheckboxFilterCategoryConfig["options"][number]["value"],
  label: string
) {
  if (categoryId === "severity") {
    return (
      <span className="flex items-center gap-[var(--space-sm)]">
        <span
          className={`size-2 shrink-0 rounded-full ${SEVERITY_DOT_CLASS[optionValue as Severity]}`}
        />
        {label}
      </span>
    )
  }

  if (categoryId === "fixStatus") {
    const fixValue = optionValue as FixStatusFilter
    return (
      <span className="flex items-center gap-[var(--space-sm)]">
        {fixValue === "fixed" ? (
          <Check className="size-[13px] shrink-0 text-semantic-success" />
        ) : (
          <X className="size-[13px] shrink-0 text-ink-subtle" />
        )}
        {label}
      </span>
    )
  }

  return label
}

export function FilterCheckboxPanel({
  category,
  value,
  onChange,
}: FilterCheckboxPanelProps) {
  const mono = category.id === "published" || category.id === "packageType"

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="text-caption mb-[var(--space-xs)] px-[var(--space-xs)] uppercase tracking-wide text-ink-subtle">
        {getFilterCategorySectionLabel(category.id)}
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        {category.options.map((option) => {
          const checked = isFilterOptionSelected(
            value,
            category.id,
            option.value
          )
          const checkboxId = `filter-${category.id}-${option.value}`

          return (
            <li key={String(option.value)}>
              <FilterOptionRow
                id={checkboxId}
                checked={checked}
                mono={mono}
                onCheckedChange={() =>
                  onChange(toggleFilterValue(value, category.id, option.value))
                }
              >
                {renderOptionLabel(category.id, option.value, option.label)}
              </FilterOptionRow>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
