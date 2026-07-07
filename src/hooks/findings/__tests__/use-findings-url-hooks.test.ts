import { describe, expect, it } from "vitest"

import { buildFindingsUrlParams } from "@/hooks/findings/helpers/update-findings-url-params"
import { parseFindingsUrlState } from "@/lib/findings-filter-url"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
} from "@/types/findings-filter"

describe("buildFindingsUrlParams", () => {
  it("preserves existing state when patch is empty", () => {
    const current = new URLSearchParams("severity=high&q=openssl")

    const next = buildFindingsUrlParams(current, {})

    expect(parseFindingsUrlState(next)).toEqual({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      search: "openssl",
      analysisExclusions: EMPTY_ANALYSIS_EXCLUSIONS,
    })
  })

  it("updates only filters while preserving search and exclusions", () => {
    const current = new URLSearchParams("q=openssl&analysis=1")

    const next = buildFindingsUrlParams(current, {
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["critical"] },
    })

    expect(parseFindingsUrlState(next)).toEqual({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["critical"] },
      search: "openssl",
      analysisExclusions: { excludeManual: true, excludeAi: false },
    })
  })

  it("updates search while preserving filters and exclusions", () => {
    const current = new URLSearchParams("severity=high&ai=1")

    const next = buildFindingsUrlParams(current, { search: "log4j" })

    expect(parseFindingsUrlState(next)).toEqual({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      search: "log4j",
      analysisExclusions: { excludeManual: false, excludeAi: true },
    })
  })

  it("updates analysis exclusions while preserving filters and search", () => {
    const current = new URLSearchParams("severity=high&q=openssl")

    const next = buildFindingsUrlParams(current, {
      analysisExclusions: { excludeManual: true, excludeAi: true },
    })

    expect(parseFindingsUrlState(next)).toEqual({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      search: "openssl",
      analysisExclusions: { excludeManual: true, excludeAi: true },
    })
  })
})
