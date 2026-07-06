import type {
  ArrayFilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"

export function toggleFilterValue<C extends ArrayFilterCategoryId>(
  value: FindingsFiltersValue,
  categoryId: C,
  optionValue: FindingsFiltersValue[C][number]
): FindingsFiltersValue {
  const current = value[categoryId]
  const isSelected = current.includes(optionValue as never)

  const next = isSelected
    ? current.filter((item) => item !== optionValue)
    : [...current, optionValue]

  return {
    ...value,
    [categoryId]: next,
  }
}

export function isFilterOptionSelected<C extends ArrayFilterCategoryId>(
  value: FindingsFiltersValue,
  categoryId: C,
  optionValue: FindingsFiltersValue[C][number]
): boolean {
  return value[categoryId].includes(optionValue as never)
}
