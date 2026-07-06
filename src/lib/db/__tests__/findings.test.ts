import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import { getFindingsPage } from "@/lib/db/findings"
import { db } from "@/lib/db/schema"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const baseRecord: VulnerabilityRecord = {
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
}

const fixtures: VulnerabilityRecord[] = [
  { ...baseRecord, id: "oldest", published: "2024-01-01T00:00:00.000Z" },
  { ...baseRecord, id: "middle", published: "2024-06-15T12:00:00.000Z" },
  { ...baseRecord, id: "newest", published: "2024-12-31T23:59:59.000Z" },
  { ...baseRecord, id: "second", published: "2024-03-01T00:00:00.000Z" },
  { ...baseRecord, id: "third", published: "2024-09-01T00:00:00.000Z" },
]

describe("getFindingsPage", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
  })

  it("returns empty page when no records exist", async () => {
    const result = await getFindingsPage({ page: 1, pageSize: 10 })

    expect(result).toEqual({ records: [], totalRecords: 0 })
  })

  it("returns newest-first records on page 1", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({ page: 1, pageSize: 2 })

    expect(result.totalRecords).toBe(5)
    expect(result.records.map((r) => r.id)).toEqual(["newest", "third"])
  })

  it("returns correct offset on page 2", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({ page: 2, pageSize: 2 })

    expect(result.totalRecords).toBe(5)
    expect(result.records.map((r) => r.id)).toEqual(["middle", "second"])
  })

  it("returns remaining records on last page", async () => {
    await db.findings.bulkAdd(fixtures)

    const result = await getFindingsPage({ page: 3, pageSize: 2 })

    expect(result.totalRecords).toBe(5)
    expect(result.records.map((r) => r.id)).toEqual(["oldest"])
  })
})
