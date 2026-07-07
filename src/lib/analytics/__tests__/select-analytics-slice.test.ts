import { describe, expect, it } from "vitest"

import {
  selectAnalyticsSlice,
  triageFromScope,
} from "@/lib/analytics/select-analytics-slice"
import type { AnalyticsResponse } from "@/types/analytics/analytics"

const analytics: AnalyticsResponse = {
  generatedAt: "2024-01-01T00:00:00.000Z",
  inventory: {
    groups: 1,
    repos: 1,
    images: 1,
    imagesWithVulns: 1,
    cleanImages: 0,
  },
  kpis: {
    allTime: {
      shared: {
        manualNoRiskFindings: 2,
        aiNoRiskFindings: 3,
        activeFindings: 5,
      },
      variants: {
        all: {
          totalFindings: 10,
          uniqueCves: 8,
          criticalFindings: 1,
          highFindings: 2,
          criticalHighFindings: 3,
        },
        afterManualAnalysis: {
          totalFindings: 8,
          uniqueCves: 7,
          criticalFindings: 1,
          highFindings: 2,
          criticalHighFindings: 3,
        },
        afterAiAnalysis: {
          totalFindings: 7,
          uniqueCves: 6,
          criticalFindings: 1,
          highFindings: 2,
          criticalHighFindings: 3,
        },
        afterBoth: {
          totalFindings: 5,
          uniqueCves: 5,
          criticalFindings: 1,
          highFindings: 2,
          criticalHighFindings: 3,
        },
      },
    },
    byYear: {
      "2024": {
        shared: {
          manualNoRiskFindings: 1,
          aiNoRiskFindings: 1,
          activeFindings: 2,
        },
        variants: {
          all: {
            totalFindings: 4,
            uniqueCves: 4,
            criticalFindings: 1,
            highFindings: 1,
            criticalHighFindings: 2,
          },
          afterManualAnalysis: {
            totalFindings: 3,
            uniqueCves: 3,
            criticalFindings: 1,
            highFindings: 1,
            criticalHighFindings: 2,
          },
          afterAiAnalysis: {
            totalFindings: 3,
            uniqueCves: 3,
            criticalFindings: 1,
            highFindings: 1,
            criticalHighFindings: 2,
          },
          afterBoth: {
            totalFindings: 2,
            uniqueCves: 2,
            criticalFindings: 1,
            highFindings: 1,
            criticalHighFindings: 2,
          },
        },
      },
    },
  },
  charts: {
    severity: { critical: 1, high: 2, medium: 3, low: 4 },
    riskFactors: [{ factor: "Has fix", count: 5 }],
    trendByMonth: [{ month: "2024-01", total: 10 }],
    triage: { manualNorisk: 2, aiNorisk: 3, untriaged: 5 },
  },
  chartsByYear: {
    "2024": {
      severity: { critical: 1, high: 1, medium: 1, low: 1 },
      riskFactors: [{ factor: "Has fix", count: 2 }],
    },
  },
}

describe("triageFromScope", () => {
  it("derives untriaged count from scope totals", () => {
    expect(triageFromScope(analytics.kpis.allTime)).toEqual({
      manualNorisk: 2,
      aiNorisk: 3,
      untriaged: 5,
    })
  })
})

describe("selectAnalyticsSlice", () => {
  it("returns all-time charts when published year is null", () => {
    const slice = selectAnalyticsSlice(analytics, null)

    expect(slice.scope).toBe(analytics.kpis.allTime)
    expect(slice.severity).toBe(analytics.charts.severity)
    expect(slice.triage).toBe(analytics.charts.triage)
  })

  it("returns year-specific slice when year exists", () => {
    const slice = selectAnalyticsSlice(analytics, 2024)

    expect(slice.scope).toBe(analytics.kpis.byYear["2024"])
    expect(slice.severity).toEqual(analytics.chartsByYear["2024"]!.severity)
    expect(slice.triage).toEqual({
      manualNorisk: 1,
      aiNorisk: 1,
      untriaged: 2,
    })
  })

  it("falls back to all-time when year is missing", () => {
    const slice = selectAnalyticsSlice(analytics, 2019)

    expect(slice.scope).toBe(analytics.kpis.allTime)
    expect(slice.severity).toBe(analytics.charts.severity)
  })
})
