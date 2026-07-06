import {
  FILTER_CATEGORIES,
  SEVERITY_DOT_CLASS,
  getCategoryById,
  getFilterOptionLabel,
} from "@/components/filter/helpers/filter-config"
import { toggleFilterValue } from "@/components/filter/helpers/toggle-filter-value"
import type {
  FilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import type { Severity } from "@/types/vulnerability/vulnerability"

export type AppliedFilterChip = {
  id: string
  categoryId: FilterCategoryId
  value: string | number
  label: string
  dotClassName?: string
}

export function getAppliedFilterChips(
  value: FindingsFiltersValue
): AppliedFilterChip[] {
  const chips: AppliedFilterChip[] = []

  for (const category of FILTER_CATEGORIES) {
    const selected = value[category.id]

    for (const item of selected) {
      const categoryLabel = getCategoryById(category.id).label
      const optionLabel = getFilterOptionLabel(category.id, item)

      chips.push({
        id: `${category.id}:${item}`,
        categoryId: category.id,
        value: item,
        label: `${categoryLabel}: ${optionLabel}`,
        dotClassName:
          category.id === "severity"
            ? SEVERITY_DOT_CLASS[item as Severity]
            : undefined,
      })
    }
  }

  return chips
}

export function removeAppliedFilterChip(
  value: FindingsFiltersValue,
  chip: AppliedFilterChip
): FindingsFiltersValue {
  return toggleFilterValue(
    value,
    chip.categoryId,
    chip.value as FindingsFiltersValue[typeof chip.categoryId][number]
  )
}
