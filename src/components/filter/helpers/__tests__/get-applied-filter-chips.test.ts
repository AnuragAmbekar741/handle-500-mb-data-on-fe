import { describe, expect, it } from "vitest"

import {
  getAppliedFilterChips,
  removeAppliedFilterChip,
} from "@/components/filter/helpers/get-applied-filter-chips"
import { EMPTY_FINDINGS_FILTERS, type FindingsFiltersValue } from "@/types/findings-filter"

describe("get-applied-filter-chips", () => {
  it("returns one chip per selected value with category prefix", () => {
    const value = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["medium", "high"],
      published: [2025],
    } satisfies FindingsFiltersValue

    expect(getAppliedFilterChips(value)).toEqual([
      expect.objectContaining({
        id: "severity:medium",
        label: "Severity: Medium",
        dotClassName: "bg-severity-medium",
      }),
      expect.objectContaining({
        id: "severity:high",
        label: "Severity: High",
        dotClassName: "bg-severity-high",
      }),
      expect.objectContaining({
        id: "published:2025",
        label: "Published: 2025",
        dotClassName: undefined,
      }),
    ])
  })

  it("returns empty array when no filters are applied", () => {
    expect(getAppliedFilterChips(EMPTY_FINDINGS_FILTERS)).toEqual([])
  })

  it("removes a single chip value via toggle", () => {
    const value = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["medium", "high"],
    } satisfies FindingsFiltersValue
    const chips = getAppliedFilterChips(value)
    const mediumChip = chips.find((chip) => chip.id === "severity:medium")!

    const next = removeAppliedFilterChip(value, mediumChip)

    expect(next.severity).toEqual(["high"])
  })
})
