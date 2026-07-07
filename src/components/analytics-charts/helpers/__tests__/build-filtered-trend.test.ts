import { describe, expect, it } from "vitest"

import { buildFilteredTrend } from "@/components/analytics-charts/helpers/build-filtered-trend"
import type { TrendMonth } from "@/types/analytics/analytics"

const sampleTrend: TrendMonth[] = [
  { month: "2024-01", total: 100 },
  { month: "2024-03", total: 250 },
  { month: "2024-12", total: 80 },
  { month: "2025-01", total: 500 },
  { month: "2025-06", total: 300 },
]

describe("buildFilteredTrend", () => {
  it("aggregates by year when no published year is selected", () => {
    expect(buildFilteredTrend(sampleTrend, null)).toEqual([
      { label: "2024", total: 430 },
      { label: "2025", total: 800 },
    ])
  })

  it("returns 12 monthly points with zero-fill for a single year", () => {
    const result = buildFilteredTrend(sampleTrend, 2024)

    expect(result).toHaveLength(12)
    expect(result[0]).toEqual({ label: "Jan", total: 100 })
    expect(result[1]).toEqual({ label: "Feb", total: 0 })
    expect(result[2]).toEqual({ label: "Mar", total: 250 })
    expect(result[11]).toEqual({ label: "Dec", total: 80 })
  })

  it("returns all zeros when the year has no trend data", () => {
    const result = buildFilteredTrend(sampleTrend, 2023)

    expect(result).toHaveLength(12)
    expect(result.every((point) => point.total === 0)).toBe(true)
  })

  it("returns sparse monthly data for a single year", () => {
    const result = buildFilteredTrend(sampleTrend, 2025)

    expect(result).toEqual([
      { label: "Jan", total: 500 },
      { label: "Feb", total: 0 },
      { label: "Mar", total: 0 },
      { label: "Apr", total: 0 },
      { label: "May", total: 0 },
      { label: "Jun", total: 300 },
      { label: "Jul", total: 0 },
      { label: "Aug", total: 0 },
      { label: "Sep", total: 0 },
      { label: "Oct", total: 0 },
      { label: "Nov", total: 0 },
      { label: "Dec", total: 0 },
    ])
  })
})
