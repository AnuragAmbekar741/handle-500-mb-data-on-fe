import { describe, expect, it } from "vitest"

import { HIVE_STATUS_MANUAL_NO_RISK } from "../../src/types/vulnerability/hive-status"
import { buildAnalyticsFromRawData } from "../lib/analytics-from-raw-data"
import type { RawData } from "../lib/flatten-vulnerabilities"

const fixture: RawData = {
  groups: {
    "group-a": {
      repos: {
        "repo-a": {
          images: {
            "image-a": {
              vulnerabilities: [
                {
                  cve: "CVE-2024-0001",
                  severity: "high",
                  published: "2024-06-15",
                  hiveStatus: HIVE_STATUS_MANUAL_NO_RISK,
                  riskFactors: { "Has fix": {} },
                },
                {
                  cve: "CVE-2024-0002",
                  severity: "low",
                  published: "2024-06-20",
                  riskFactors: { "Has fix": {} },
                },
              ],
            },
            "image-b": {
              vulnerabilities: [],
            },
          },
        },
      },
    },
  },
}

describe("buildAnalyticsFromRawData", () => {
  it("builds inventory counts from raw data", () => {
    const analytics = buildAnalyticsFromRawData(fixture)

    expect(analytics.inventory).toEqual({
      groups: 1,
      repos: 1,
      images: 2,
      imagesWithVulns: 1,
      cleanImages: 1,
    })
  })

  it("aggregates triage and variant metrics", () => {
    const analytics = buildAnalyticsFromRawData(fixture)

    expect(analytics.kpis.allTime.shared.manualNoRiskFindings).toBe(1)
    expect(analytics.kpis.allTime.variants.all.totalFindings).toBe(2)
    expect(analytics.kpis.allTime.variants.afterBoth.totalFindings).toBe(1)
    expect(analytics.charts.triage).toEqual({
      manualNorisk: 1,
      aiNorisk: 0,
      untriaged: 1,
    })
  })

  it("creates year-specific scopes", () => {
    const analytics = buildAnalyticsFromRawData(fixture)

    expect(analytics.kpis.byYear["2024"]?.variants.all.totalFindings).toBe(2)
    expect(analytics.chartsByYear["2024"]?.severity.high).toBe(1)
  })
})
