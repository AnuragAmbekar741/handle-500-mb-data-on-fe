import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import { withCriticalScoreFields } from "@/lib/db/__tests__/findings-test-helpers"
import { buildFilteredCollection } from "@/lib/db/helpers/build-filtered-collection"
import { db } from "@/lib/db/schema"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const base = withCriticalScoreFields({
  id: "base",
  cve: "CVE-2024-BASE",
  severity: "high",
  cvss: 8,
  riskFactors: ["Has fix"],
  published: "2024-01-01T00:00:00.000Z",
  packageName: "alpha-pkg",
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

describe("buildFilteredCollection", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
    await db.findings.bulkAdd([
      base,
      {
        ...base,
        id: "match-severity",
        severity: "low",
        packageName: "beta-pkg",
        packageType: "npm",
        owner: "user",
        hiveStatus: "ai-invalid-norisk",
      },
      {
        ...base,
        id: "match-package-name",
        severity: "medium",
        packageName: "gamma-pkg",
        packageType: "deb",
        owner: "user",
      },
    ])
  })

  it("returns all records when filters are empty", async () => {
    const results = await buildFilteredCollection(EMPTY_FINDINGS_FILTERS).toArray()
    expect(results).toHaveLength(3)
  })

  it("prefers packageName index when package names are selected", async () => {
    const results = await buildFilteredCollection({
      ...EMPTY_FINDINGS_FILTERS,
      packageName: ["gamma-pkg"],
    }).toArray()

    expect(results.map((record) => record.id)).toEqual(["match-package-name"])
  })

  it("uses severity index when packageName is empty", async () => {
    const results = await buildFilteredCollection({
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["low"],
      owner: ["user"],
    }).toArray()

    expect(results.map((record) => record.id)).toEqual(["match-severity"])
  })

  it("applies in-memory filters for non-indexed categories", async () => {
    const results = await buildFilteredCollection({
      ...EMPTY_FINDINGS_FILTERS,
      severity: ["high", "medium"],
      fixStatus: ["open"],
    }).toArray()

    expect(results.map((record) => record.id).sort()).toEqual(
      ["base", "match-package-name"].sort()
    )
  })

  it("filters by search query in memory", async () => {
    const results = await buildFilteredCollection(
      EMPTY_FINDINGS_FILTERS,
      "gamma"
    ).toArray()

    expect(results.map((record) => record.id)).toEqual(["match-package-name"])
  })
})
