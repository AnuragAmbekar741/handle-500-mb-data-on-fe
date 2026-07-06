import type {
  FilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"

export function toggleFilterValue(
  value: FindingsFiltersValue,
  categoryId: FilterCategoryId,
  optionValue: FindingsFiltersValue[FilterCategoryId][number]
): FindingsFiltersValue {
  const current = value[categoryId] as Array<
    FindingsFiltersValue[FilterCategoryId][number]
  >
  const isSelected = current.includes(optionValue)

  const next = isSelected
    ? current.filter((item) => item !== optionValue)
    : [...current, optionValue]

  return {
    ...value,
    [categoryId]: next,
  }
}

export function isFilterOptionSelected(
  value: FindingsFiltersValue,
  categoryId: FilterCategoryId,
  optionValue: FindingsFiltersValue[FilterCategoryId][number]
): boolean {
  return (value[categoryId] as Array<FindingsFiltersValue[FilterCategoryId][number]>).includes(
    optionValue
  )
}
