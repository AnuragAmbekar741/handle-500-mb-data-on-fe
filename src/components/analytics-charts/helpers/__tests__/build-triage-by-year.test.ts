import { describe, expect, it } from "vitest"

import { buildTriageByYear } from "@/components/analytics-charts/helpers/build-triage-by-year"
import type { KpiScope } from "@/types/analytics/analytics"

const emptyVariant = {
  totalFindings: 0,
  uniqueCves: 0,
  criticalFindings: 0,
  highFindings: 0,
  criticalHighFindings: 0,
}

function makeScope(manualNoRiskFindings: number, aiNoRiskFindings: number): KpiScope {
  return {
    shared: {
      manualNoRiskFindings,
      aiNoRiskFindings,
      activeFindings: 0,
    },
    variants: {
      all: emptyVariant,
      afterManualAnalysis: emptyVariant,
      afterAiAnalysis: emptyVariant,
      afterBoth: emptyVariant,
    },
  }
}

describe("buildTriageByYear", () => {
  it("returns an empty array for empty input", () => {
    expect(buildTriageByYear({})).toEqual([])
  })

  it("sorts years ascending and maps triage fields", () => {
    expect(
      buildTriageByYear({
        "2023": makeScope(4283, 838),
        "2015": makeScope(58, 659),
        "2020": makeScope(100, 200),
      }),
    ).toEqual([
      { year: "2015", manualNorisk: 58, aiNorisk: 659 },
      { year: "2020", manualNorisk: 100, aiNorisk: 200 },
      { year: "2023", manualNorisk: 4283, aiNorisk: 838 },
    ])
  })
})
