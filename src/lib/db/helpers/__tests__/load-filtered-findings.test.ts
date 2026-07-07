import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import {
  withDisplayOrder,
} from "@/lib/db/__tests__/findings-test-helpers"
import {
  getFilteredFindingsCount,
  getFindingsSortedIds,
  isDefaultFindingsView,
} from "@/lib/db/helpers/load-filtered-findings"
import { db } from "@/lib/db/schema"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
  type FindingsFiltersValue,
} from "@/types/findings-filter"

const fixtures = withDisplayOrder([
  {
    id: "a",
    cve: "CVE-A",
    severity: "high",
    cvss: 8,
    riskFactors: ["Has fix"],
    published: "2024-12-01T00:00:00.000Z",
    packageName: "pkg-a",
    packageVersion: "1.0.0",
    packageType: "jar",
    status: "open",
    link: "https://example.com",
    owner: "system",
    groupName: "g",
    repoName: "r",
    imageName: "i",
    imageVersion: "1",
    exposed: false,
  },
  {
    id: "b",
    cve: "CVE-B",
    severity: "low",
    cvss: 3,
    riskFactors: [],
    published: "2024-01-01T00:00:00.000Z",
    packageName: "pkg-b",
    packageVersion: "1.0.0",
    packageType: "npm",
    status: "open",
    link: "https://example.com",
    owner: "user",
    groupName: "g",
    repoName: "r",
    imageName: "i",
    imageVersion: "1",
    exposed: false,
  },
])

describe("isDefaultFindingsView", () => {
  it("returns true for empty filters, search, and exclusions", () => {
    expect(
      isDefaultFindingsView({
        filters: EMPTY_FINDINGS_FILTERS,
        search: "",
        analysisExclusions: EMPTY_ANALYSIS_EXCLUSIONS,
      })
    ).toBe(true)
  })

  it("returns false when any filter is active", () => {
    expect(
      isDefaultFindingsView({
        filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      })
    ).toBe(false)
  })
})

describe("load-filtered-findings", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
    await db.findings.bulkAdd(fixtures)
  })

  it("returns sorted ids for filtered view", async () => {
    const ids = await getFindingsSortedIds({
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high", "low"] },
    })

    expect(ids).toEqual(["a", "b"])
  })

  it("returns filtered count matching sorted ids length", async () => {
    const filters = {
      ...EMPTY_FINDINGS_FILTERS,
      owner: ["system"],
    } satisfies FindingsFiltersValue
    const [count, ids] = await Promise.all([
      getFilteredFindingsCount({ filters }),
      getFindingsSortedIds({ filters }),
    ])

    expect(count).toBe(1)
    expect(ids).toHaveLength(1)
    expect(ids[0]).toBe("a")
  })
})
