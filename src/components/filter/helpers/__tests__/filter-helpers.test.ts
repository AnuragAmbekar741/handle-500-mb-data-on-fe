import { describe, expect, it } from "vitest"

import {
  getActiveFilterCount,
  getCategorySelectionCount,
  isFiltersEmpty,
} from "@/components/filter/helpers/filter-count"
import { getPublishedYearOptions } from "@/components/filter/helpers/published-year-options"
import {
  isFilterOptionSelected,
  toggleFilterValue,
} from "@/components/filter/helpers/toggle-filter-value"
import {
  EMPTY_FINDINGS_FILTERS,
  type FindingsFiltersValue,
} from "@/types/findings-filter"

describe("filter helpers", () => {
  it("counts active selections across categories", () => {
    const value = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["high", "medium"],
      hiveStatus: ["untriaged"],
      riskFactors: ["Has fix"],
    } satisfies FindingsFiltersValue

    expect(getActiveFilterCount(value)).toBe(4)
    expect(getCategorySelectionCount(value, "severity")).toBe(2)
    expect(isFiltersEmpty(value)).toBe(false)
  })

  it("toggles options on and off immutably", () => {
    const withHigh = toggleFilterValue(
      EMPTY_FINDINGS_FILTERS,
      "severity",
      "high"
    )

    expect(isFilterOptionSelected(withHigh, "severity", "high")).toBe(true)

    const withoutHigh = toggleFilterValue(withHigh, "severity", "high")

    expect(withoutHigh).toEqual(EMPTY_FINDINGS_FILTERS)
    expect(isFiltersEmpty(withoutHigh)).toBe(true)
  })

  it("returns published years from 2025 down to 2015", () => {
    expect(getPublishedYearOptions()).toEqual([
      2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015,
    ])
  })
})
