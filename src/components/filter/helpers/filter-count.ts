import type {
  FilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"

export function getCategorySelectionCount(
  value: FindingsFiltersValue,
  categoryId: FilterCategoryId
): number {
  return value[categoryId].length
}

export function getActiveFilterCount(value: FindingsFiltersValue): number {
  return (
    value.severity.length +
    value.hiveStatus.length +
    value.riskFactors.length +
    value.fixStatus.length +
    value.owner.length +
    value.packageType.length +
    value.packageName.length +
    value.published.length
  )
}

export function isFiltersEmpty(value: FindingsFiltersValue): boolean {
  return getActiveFilterCount(value) === 0
}
