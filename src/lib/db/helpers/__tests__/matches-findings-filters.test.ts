import { describe, expect, it } from "vitest"

import {
  hasActiveAnalysisExclusions,
  hasActiveFindingsFilters,
  mapHiveStatusFilterToDb,
  matchesAnalysisExclusions,
  matchesFindingsFilters,
} from "@/lib/db/helpers/matches-findings-filters"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
  type FindingsFiltersValue,
} from "@/types/findings-filter"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const baseRecord: VulnerabilityRecord = {
  id: "test-1",
  cve: "CVE-2024-0001",
  severity: "high",
  cvss: 8.0,
  hiveStatus: "invalid - norisk",
  riskFactors: ["Has fix", "Attack vector: network"],
  published: "2024-06-01T00:00:00.000Z",
  fixDate: "2024-06-15T00:00:00.000Z",
  packageName: "pkg-a",
  packageVersion: "1.0.0",
  packageType: "jar",
  status: "fixed",
  link: "https://example.com",
  owner: "system",
  groupName: "group-a",
  repoName: "repo-a",
  imageName: "image-a",
  imageVersion: "1.0.0",
  exposed: false,
  criticalScore: 29,
  displayOrder: 0,
}

describe("hasActiveFindingsFilters", () => {
  it("returns false for empty filters", () => {
    expect(hasActiveFindingsFilters(EMPTY_FINDINGS_FILTERS)).toBe(false)
  })

  it("returns true when any category has selections", () => {
    expect(
      hasActiveFindingsFilters({
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high"],
      })
    ).toBe(true)
  })
})

describe("mapHiveStatusFilterToDb", () => {
  it("maps filter values to DB hiveStatus", () => {
    expect(mapHiveStatusFilterToDb("manual-norisk")).toBe("invalid - norisk")
    expect(mapHiveStatusFilterToDb("ai-norisk")).toBe("ai-invalid-norisk")
    expect(mapHiveStatusFilterToDb("untriaged")).toBeUndefined()
  })
})

describe("matchesFindingsFilters", () => {
  it("matches all records when filters are empty", () => {
    expect(matchesFindingsFilters(baseRecord, EMPTY_FINDINGS_FILTERS)).toBe(
      true
    )
  })

  it("matches severity with OR within category", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["high", "low"],
    } satisfies FindingsFiltersValue

    expect(matchesFindingsFilters(baseRecord, filters)).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, severity: "medium" },
        filters
      )
    ).toBe(false)
  })

  it("matches hiveStatus untriaged", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      hiveStatus: ["untriaged"],
    } satisfies FindingsFiltersValue

    expect(
      matchesFindingsFilters({ ...baseRecord, hiveStatus: undefined }, filters)
    ).toBe(true)
    expect(matchesFindingsFilters(baseRecord, filters)).toBe(false)
  })

  it("matches hiveStatus manual and ai with OR", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      hiveStatus: ["manual-norisk", "ai-norisk"],
    } satisfies FindingsFiltersValue

    expect(matchesFindingsFilters(baseRecord, filters)).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, hiveStatus: "ai-invalid-norisk" },
        filters
      )
    ).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, hiveStatus: undefined },
        filters
      )
    ).toBe(false)
  })

  it("matches fixStatus by fixDate presence", () => {
    const fixedFilters = {
      ...EMPTY_FINDINGS_FILTERS,
      fixStatus: ["fixed"],
    } satisfies FindingsFiltersValue
    const openFilters = {
      ...EMPTY_FINDINGS_FILTERS,
      fixStatus: ["open"],
    } satisfies FindingsFiltersValue

    expect(matchesFindingsFilters(baseRecord, fixedFilters)).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, fixDate: undefined },
        fixedFilters
      )
    ).toBe(false)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, fixDate: undefined },
        openFilters
      )
    ).toBe(true)
  })

  it("matches riskFactors with OR within category", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      riskFactors: ["Dependency chain"],
    }

    expect(matchesFindingsFilters(baseRecord, filters)).toBe(false)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, riskFactors: ["Dependency chain"] },
        filters
      )
    ).toBe(true)
  })

  it("matches packageName with OR within category", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      packageName: ["other-package"],
    }

    expect(matchesFindingsFilters(baseRecord, filters)).toBe(false)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, packageName: "pkg-a" },
        { ...filters, packageName: ["other-package", "pkg-a"] }
      )
    ).toBe(true)
  })

  it("matches published calendar year", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      published: [2024],
    }

    expect(
      matchesFindingsFilters(
        { ...baseRecord, published: "2024-06-01T00:00:00.000Z" },
        filters
      )
    ).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, published: "2023-06-01T00:00:00.000Z" },
        filters
      )
    ).toBe(false)
  })

  it("matches any selected published year (OR)", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      published: [2024, 2022],
    }

    expect(
      matchesFindingsFilters(
        { ...baseRecord, published: "2024-06-01T00:00:00.000Z" },
        filters
      )
    ).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, published: "2022-06-01T00:00:00.000Z" },
        filters
      )
    ).toBe(true)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, published: "2023-06-01T00:00:00.000Z" },
        filters
      )
    ).toBe(false)
  })

  it("requires AND across categories", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["high"],
      owner: ["user"],
    } satisfies FindingsFiltersValue

    expect(matchesFindingsFilters(baseRecord, filters)).toBe(false)
    expect(
      matchesFindingsFilters({ ...baseRecord, owner: "user" }, filters)
    ).toBe(true)
  })
})

describe("hasActiveAnalysisExclusions", () => {
  it("returns false when both exclusions are off", () => {
    expect(hasActiveAnalysisExclusions(EMPTY_ANALYSIS_EXCLUSIONS)).toBe(false)
  })

  it("returns true when either exclusion is on", () => {
    expect(
      hasActiveAnalysisExclusions({
        excludeManual: true,
        excludeAi: false,
      })
    ).toBe(true)
    expect(
      hasActiveAnalysisExclusions({
        excludeManual: false,
        excludeAi: true,
      })
    ).toBe(true)
  })
})

describe("matchesAnalysisExclusions", () => {
  it("excludes manual no-risk when excludeManual is true", () => {
    const exclusions = { excludeManual: true, excludeAi: false }

    expect(matchesAnalysisExclusions(baseRecord, exclusions)).toBe(false)
    expect(
      matchesAnalysisExclusions(
        { ...baseRecord, hiveStatus: "ai-invalid-norisk" },
        exclusions
      )
    ).toBe(true)
    expect(
      matchesAnalysisExclusions(
        { ...baseRecord, hiveStatus: undefined },
        exclusions
      )
    ).toBe(true)
  })

  it("excludes AI no-risk when excludeAi is true", () => {
    const exclusions = { excludeManual: false, excludeAi: true }

    expect(matchesAnalysisExclusions(baseRecord, exclusions)).toBe(true)
    expect(
      matchesAnalysisExclusions(
        { ...baseRecord, hiveStatus: "ai-invalid-norisk" },
        exclusions
      )
    ).toBe(false)
  })

  it("combines with facet filters via AND", () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["high"],
    } satisfies FindingsFiltersValue
    const exclusions = { excludeManual: true, excludeAi: false }

    expect(
      matchesFindingsFilters(baseRecord, filters) &&
        matchesAnalysisExclusions(baseRecord, exclusions)
    ).toBe(false)
    expect(
      matchesFindingsFilters(
        { ...baseRecord, hiveStatus: "ai-invalid-norisk" },
        filters
      ) &&
        matchesAnalysisExclusions(
          { ...baseRecord, hiveStatus: "ai-invalid-norisk" },
          exclusions
        )
    ).toBe(true)
  })
})
