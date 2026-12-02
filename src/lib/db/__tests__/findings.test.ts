import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import {
  withCriticalScoreFields,
  withDisplayOrder,
} from "@/lib/db/__tests__/findings-test-helpers"
import {
  getFindingsFilteredCount,
  getFindingsPage,
  getFindingsSortedIds,
  isDefaultFindingsView,
} from "@/lib/db/findings"
import { db } from "@/lib/db/schema"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const baseRecord = withCriticalScoreFields({
  id: "base",
  cve: "CVE-2024-BASE",
  severity: "high",
  cvss: 8.0,
  riskFactors: ["Has fix"],
  published: "2024-01-01T00:00:00.000Z",
  packageName: "pkg-a",
  packageVersion: "1.0.0",
  packageType: "jar",
  status: "open",
  link: "https://example.com",
  owner: "system",
  groupName: "group-a",
  repoName: "repo-a",
  imageName: "image-a",
  imageVersion: "1.0.0",
  exposed: false,
})

const { criticalScore: _baseScore, displayOrder: _baseOrder, ...baseWithoutScores } =
  baseRecord

const rawFixtures = [
  {
    ...baseWithoutScores,
    id: "newest-high-system-fixed",
    severity: "high" as const,
    owner: "system" as const,
    published: "2024-12-31T23:59:59.000Z",
    fixDate: "2025-01-01T00:00:00.000Z",
    hiveStatus: "invalid - norisk" as const,
    riskFactors: ["Has fix", "High severity"],
  },
  {
    ...baseWithoutScores,
    id: "middle-medium-user-open",
    severity: "medium" as const,
    owner: "user" as const,
    published: "2024-06-15T12:00:00.000Z",
    hiveStatus: "ai-invalid-norisk" as const,
    packageType: "npm",
    riskFactors: ["Attack vector: network"],
  },
  {
    ...baseWithoutScores,
    id: "older-low-system-untriaged",
    severity: "low" as const,
    owner: "system" as const,
    published: "2024-03-01T00:00:00.000Z",
    hiveStatus: undefined,
    packageType: "deb",
  },
  {
    ...baseWithoutScores,
    id: "oldest-critical-user-fixed",
    severity: "critical" as const,
    owner: "user" as const,
    published: "2024-01-01T00:00:00.000Z",
    fixDate: "2024-02-01T00:00:00.000Z",
    packageType: "rpm",
    hiveStatus: "invalid - norisk" as const,
  },
]

const fixtures = withDisplayOrder(rawFixtures)

async function queryFindingsPage(
  params: Parameters<typeof getFindingsPage>[0]
) {
  if (
    isDefaultFindingsView({
      filters: params.filters,
      search: params.search,
      analysisExclusions: params.analysisExclusions,
    })
  ) {
    return getFindingsPage(params)
  }

  const sortedIds = await getFindingsSortedIds({
    filters: params.filters,
    search: params.search,
    analysisExclusions: params.analysisExclusions,
  })

  return getFindingsPage({ ...params, sortedIds })
}

describe("getFindingsPage", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
  })

  it("returns empty page when no records exist", async () => {
    const result = await getFindingsPage({ page: 1, pageSize: 10 })

    expect(result).toEqual({
      records: [],
      totalRecords: 0,
      criticalRecordIds: [],
    })
  })

  it("returns displayOrder records on page 1 without filters", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({ page: 1, pageSize: 2 })

    expect(result.totalRecords).toBe(4)
    expect(result.records.map((r) => r.id)).toEqual(
      fixtures.slice(0, 2).map((record) => record.id)
    )
  })

  it("returns correct offset on page 2 without filters", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({ page: 2, pageSize: 2 })

    expect(result.totalRecords).toBe(4)
    expect(result.records.map((r) => r.id)).toEqual(
      fixtures.slice(2, 4).map((record) => record.id)
    )
  })

  it("filters by severity", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["medium", "low"] },
    })

    expect(result.totalRecords).toBe(2)
    expect(result.records.map((r) => r.id)).toEqual([
      "middle-medium-user-open",
      "older-low-system-untriaged",
    ])
  })

  it("filters by hiveStatus untriaged", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, hiveStatus: ["untriaged"] },
    })

    expect(result.totalRecords).toBe(1)
    expect(result.records[0]?.id).toBe("older-low-system-untriaged")
  })

  it("filters by hiveStatus manual and ai with OR", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        hiveStatus: ["manual-norisk", "ai-norisk"],
      },
    })

    const result = await getFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        hiveStatus: ["manual-norisk", "ai-norisk"],
      },
      sortedIds,
    })

    expect(result.totalRecords).toBe(3)
    expect(result.records.map((r) => r.id)).toEqual(
      sortedIds.slice(0, 3)
    )
  })

  it("filters by fixStatus open and fixed", async () => {
    await db.findings.bulkAdd(fixtures)

    const openResult = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, fixStatus: ["open"] },
    })
    const fixedResult = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, fixStatus: ["fixed"] },
    })

    expect(openResult.totalRecords).toBe(2)
    expect(openResult.records.map((r) => r.id)).toEqual([
      "middle-medium-user-open",
      "older-low-system-untriaged",
    ])
    expect(fixedResult.totalRecords).toBe(2)
    expect(fixedResult.records.map((r) => r.id)).toEqual([
      "newest-high-system-fixed",
      "oldest-critical-user-fixed",
    ])
  })

  it("filters by riskFactors with OR within category", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        riskFactors: ["Attack vector: network", "High severity"],
      },
    })

    const result = await getFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        riskFactors: ["Attack vector: network", "High severity"],
      },
      sortedIds,
    })

    expect(result.totalRecords).toBe(2)
    expect(result.records.map((r) => r.id)).toEqual(sortedIds)
  })

  it("combines filters with AND across categories", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high", "low"],
        owner: ["system"],
      },
    })

    const result = await getFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        severity: ["high", "low"],
        owner: ["system"],
      },
      sortedIds,
    })

    expect(result.totalRecords).toBe(2)
    expect(result.records.map((r) => r.id)).toEqual(sortedIds)
  })

  it("paginates filtered results", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: { ...EMPTY_FINDINGS_FILTERS, owner: ["system", "user"] },
    })

    const page1 = await getFindingsPage({
      page: 1,
      pageSize: 2,
      filters: { ...EMPTY_FINDINGS_FILTERS, owner: ["system", "user"] },
      sortedIds,
    })
    const page2 = await getFindingsPage({
      page: 2,
      pageSize: 2,
      filters: { ...EMPTY_FINDINGS_FILTERS, owner: ["system", "user"] },
      sortedIds,
    })

    expect(page1.totalRecords).toBe(4)
    expect(page1.records).toHaveLength(2)
    expect(page2.records).toHaveLength(2)
    expect(page2.records[0]?.id).toBe(sortedIds[2])
  })

  it("filters by packageType", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: { ...EMPTY_FINDINGS_FILTERS, packageType: ["npm", "deb"] },
    })

    const result = await getFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, packageType: ["npm", "deb"] },
      sortedIds,
    })

    expect(result.totalRecords).toBe(2)
    expect(result.records.map((r) => r.id)).toEqual(sortedIds)
  })

  it("filters by packageName", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        packageName: ["pkg-a"],
      },
    })

    expect(result.totalRecords).toBe(4)
    expect(
      result.records.every((record) => record.packageName === "pkg-a")
    ).toBe(true)
  })

  it("filters by published calendar year", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        published: [2024],
      },
    })

    expect(result.totalRecords).toBe(4)
    expect(
      result.records.every((record) => record.published.startsWith("2024"))
    ).toBe(true)
  })

  it("combines packageName with severity using AND", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: {
        ...EMPTY_FINDINGS_FILTERS,
        packageName: ["pkg-a"],
        severity: ["high"],
      },
    })

    expect(result.totalRecords).toBe(1)
    expect(result.records[0]?.id).toBe("newest-high-system-fixed")
  })

  it("filters by text search on CVE, package name, and image name", async () => {
    const searchFixtures = withDisplayOrder([
      {
        ...baseRecord,
        id: "search-cve",
        cve: "CVE-2025-SEARCH",
        packageName: "alpha",
        imageName: "img-alpha",
      },
      {
        ...baseRecord,
        id: "search-package",
        cve: "CVE-2025-OTHER",
        packageName: "python3.9",
        imageName: "img-beta",
      },
      {
        ...baseRecord,
        id: "search-image",
        cve: "CVE-2025-THIRD",
        packageName: "gamma",
        imageName: "registry.io/python-app",
      },
    ])

    await db.findings.bulkAdd(searchFixtures)

    const cveResult = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      search: "search",
    })
    const packageResult = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      search: "python3.9",
    })
    const imageResult = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      search: "python-app",
    })

    expect(cveResult.totalRecords).toBe(1)
    expect(cveResult.records[0]?.id).toBe("search-cve")
    expect(packageResult.totalRecords).toBe(1)
    expect(packageResult.records[0]?.id).toBe("search-package")
    expect(imageResult.totalRecords).toBe(1)
    expect(imageResult.records[0]?.id).toBe("search-image")
  })

  it("ignores text search queries shorter than 2 characters", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({
      page: 1,
      pageSize: 10,
      search: "p",
    })

    expect(result.totalRecords).toBe(4)
  })

  it("combines text search with facet filters using AND", async () => {
    await db.findings.bulkAdd(
      withDisplayOrder([
        {
          ...baseRecord,
          id: "search-high",
          severity: "high",
          packageName: "python3.9",
          imageName: "img-high",
        },
        {
          ...baseRecord,
          id: "search-low",
          severity: "low",
          packageName: "python3.9",
          imageName: "img-low",
        },
      ])
    )

    const result = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      filters: { ...EMPTY_FINDINGS_FILTERS, severity: ["high"] },
      search: "python",
    })

    expect(result.totalRecords).toBe(1)
    expect(result.records[0]?.id).toBe("search-high")
  })

  it("filters by analysis exclusions only", async () => {
    await db.findings.bulkAdd(fixtures)

    const manualExcluded = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      analysisExclusions: { excludeManual: true, excludeAi: false },
    })
    const aiExcluded = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      analysisExclusions: { excludeManual: false, excludeAi: true },
    })
    const bothExcluded = await queryFindingsPage({
      page: 1,
      pageSize: 10,
      analysisExclusions: { excludeManual: true, excludeAi: true },
    })

    expect(manualExcluded.totalRecords).toBe(2)
    expect(manualExcluded.records.map((record) => record.id)).toEqual([
      "middle-medium-user-open",
      "older-low-system-untriaged",
    ])
    expect(aiExcluded.totalRecords).toBe(3)
    expect(aiExcluded.records.map((record) => record.id)).toEqual([
      "newest-high-system-fixed",
      "older-low-system-untriaged",
      "oldest-critical-user-fixed",
    ])
    expect(bothExcluded.totalRecords).toBe(1)
    expect(bothExcluded.records[0]?.id).toBe("older-low-system-untriaged")
  })

  it("returns filtered count without pagination", async () => {
    await db.findings.bulkAdd(fixtures)

    const count = await getFindingsFilteredCount({
      analysisExclusions: { excludeManual: true, excludeAi: true },
    })

    expect(count).toBe(1)
  })

  it("returns critical findings before non-critical on page 1", async () => {
    const criticalFixtures = withDisplayOrder([
      {
        ...baseRecord,
        id: "newest-normal",
        severity: "low",
        cvss: 2,
        riskFactors: [],
        published: "2024-12-31T23:59:59.000Z",
      },
      {
        ...baseRecord,
        id: "critical-top",
        severity: "critical",
        cvss: 9.8,
        riskFactors: ["Exploit exists - in the wild", "Remote execution"],
        exposed: true,
        published: "2024-01-01T00:00:00.000Z",
      },
    ])

    await db.findings.bulkAdd(criticalFixtures)

    const result = await getFindingsPage({ page: 1, pageSize: 2 })

    expect(result.records.map((record) => record.id)).toEqual([
      "critical-top",
      "newest-normal",
    ])
    expect(result.criticalRecordIds).toEqual(["critical-top"])
  })

  it("getFindingsSortedIds returns critical-first order for filtered view", async () => {
    await db.findings.bulkAdd(fixtures)

    const sortedIds = await getFindingsSortedIds({
      filters: { ...EMPTY_FINDINGS_FILTERS, owner: ["system", "user"] },
    })

    expect(sortedIds).toEqual(fixtures.map((record) => record.id))
  })
})
