import { describe, expect, it } from "vitest"

import {
  parseAnalysisExclusionsFromSearchParams,
  parseFindingsFiltersFromSearchParams,
  parseFindingsSearchFromSearchParams,
  parseFindingsUrlState,
  serializeFindingsFiltersToSearchParams,
  serializeFindingsUrlState,
} from "@/lib/findings-filter-url"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
  type FindingsFiltersValue,
} from "@/types/findings-filter"

describe("findings-filter-url", () => {
  it("parses comma-separated filter params", () => {
    const params = new URLSearchParams(
      "severity=medium,high&owner=system&hiveStatus=untriaged"
    )

    expect(parseFindingsFiltersFromSearchParams(params)).toEqual({
      severity: ["medium", "high"],
      hiveStatus: ["untriaged"],
      riskFactors: [],
      fixStatus: [],
      owner: ["system"],
      packageType: [],
      packageName: [],
      published: [],
    })
  })

  it("drops unknown tokens silently", () => {
    const params = new URLSearchParams(
      "severity=extreme,medium&owner=admin&fixStatus=maybe"
    )

    expect(parseFindingsFiltersFromSearchParams(params)).toEqual({
      severity: ["medium"],
      hiveStatus: [],
      riskFactors: [],
      fixStatus: [],
      owner: [],
      packageType: [],
      packageName: [],
      published: [],
    })
  })

  it("parses packageName and published params", () => {
    const params = new URLSearchParams(
      "packageName=spring-web,webpack&published=2024,2023"
    )

    expect(parseFindingsFiltersFromSearchParams(params)).toEqual({
      severity: [],
      hiveStatus: [],
      riskFactors: [],
      fixStatus: [],
      owner: [],
      packageType: [],
      packageName: ["spring-web", "webpack"],
      published: [2024, 2023],
    })
  })

  it("serializes packageName and published", () => {
    const params = serializeFindingsFiltersToSearchParams({
      ...EMPTY_FINDINGS_FILTERS,
      packageName: ["spring-web"],
      published: [2024, 2023],
    })

    expect(params.toString()).toBe(
      "packageName=spring-web&published=2024%2C2023"
    )
  })

  it("drops invalid published values", () => {
    const params = new URLSearchParams("published=last-year,not-a-year,2024")

    expect(parseFindingsFiltersFromSearchParams(params).published).toEqual([
      2024,
    ])
  })

  it("serializes non-empty categories only", () => {
    const params = serializeFindingsFiltersToSearchParams({
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["low"],
      riskFactors: ["Has fix", "High severity"],
    })

    expect(params.toString()).toBe(
      "severity=low&riskFactors=Has+fix%2CHigh+severity"
    )
  })

  it("round-trips filters through parse and serialize", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["critical", "high"],
      fixStatus: ["open"],
      packageType: ["jar", "npm"],
      published: [2024, 2022],
    } satisfies FindingsFiltersValue

    const serialized = serializeFindingsFiltersToSearchParams(filters)
    expect(parseFindingsFiltersFromSearchParams(serialized)).toEqual(filters)
  })

  it("returns empty filters when params are absent", () => {
    expect(parseFindingsFiltersFromSearchParams(new URLSearchParams())).toEqual(
      EMPTY_FINDINGS_FILTERS
    )
  })

  it("parses search query from q param", () => {
    const params = new URLSearchParams("q=python3.9")

    expect(parseFindingsSearchFromSearchParams(params)).toBe("python3.9")
  })

  it("serializes search query with filters", () => {
    const params = serializeFindingsUrlState(
      {
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high"],
      },
      "python3.9"
    )

    expect(params.toString()).toBe("severity=high&q=python3.9")
  })

  it("omits empty search query from serialized URL state", () => {
    const params = serializeFindingsUrlState(
      {
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high"],
      },
      "   "
    )

    expect(params.toString()).toBe("severity=high")
  })

  it("round-trips filters and search through parse and serialize", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["critical"],
      owner: ["system"],
    } satisfies FindingsFiltersValue
    const search = "registry.io"

    const serialized = serializeFindingsUrlState(filters, search)

    expect(parseFindingsFiltersFromSearchParams(serialized)).toEqual(filters)
    expect(parseFindingsSearchFromSearchParams(serialized)).toBe(search)
  })

  it("parses analysis exclusion params", () => {
    const params = new URLSearchParams("analysis=1&ai=1")

    expect(parseAnalysisExclusionsFromSearchParams(params)).toEqual({
      excludeManual: true,
      excludeAi: true,
    })
  })

  it("serializes analysis exclusion params", () => {
    const params = serializeFindingsUrlState(EMPTY_FINDINGS_FILTERS, "", {
      excludeManual: true,
      excludeAi: false,
    })

    expect(params.toString()).toBe("analysis=1")
  })

  it("round-trips full findings URL state", () => {
    const state = {
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high"],
      } satisfies FindingsFiltersValue,
      search: "python",
      analysisExclusions: {
        excludeManual: true,
        excludeAi: true,
      },
    }

    const serialized = serializeFindingsUrlState(
      state.filters,
      state.search,
      state.analysisExclusions
    )

    expect(parseFindingsUrlState(serialized)).toEqual(state)
  })

  it("preserves analysis params when serializing filters and search", () => {
    const serialized = serializeFindingsUrlState(
      { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      "cve",
      { excludeManual: false, excludeAi: true }
    )

    expect(parseFindingsUrlState(serialized)).toEqual({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      search: "cve",
      analysisExclusions: { excludeManual: false, excludeAi: true },
    })
  })

  it("omits analysis params when exclusions are empty", () => {
    const serialized = serializeFindingsUrlState(
      EMPTY_FINDINGS_FILTERS,
      "",
      EMPTY_ANALYSIS_EXCLUSIONS
    )

    expect(serialized.toString()).toBe("")
    expect(parseAnalysisExclusionsFromSearchParams(serialized)).toEqual(
      EMPTY_ANALYSIS_EXCLUSIONS
    )
  })

  it("parses scoring risk factor params", () => {
    const params = new URLSearchParams(
      "riskFactors=Exploit+exists+-+in+the+wild,Remote+execution,Recent+vulnerability"
    )

    expect(parseFindingsFiltersFromSearchParams(params).riskFactors).toEqual([
      "Exploit exists - in the wild",
      "Remote execution",
      "Recent vulnerability",
    ])
  })
})
