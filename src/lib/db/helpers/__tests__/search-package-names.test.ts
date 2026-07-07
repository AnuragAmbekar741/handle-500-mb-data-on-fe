import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import { withCriticalScoreFields } from "@/lib/db/__tests__/findings-test-helpers"
import { searchPackageNames } from "@/lib/db/helpers/search-package-names"
import { db } from "@/lib/db/schema"

describe("searchPackageNames", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
    await db.findings.bulkAdd([
      withCriticalScoreFields({
        id: "1",
        cve: "CVE-1",
        severity: "high",
        cvss: 8,
        riskFactors: [],
        published: "2024-01-01T00:00:00.000Z",
        packageName: "Zebra-Core",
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
      }),
      withCriticalScoreFields({
        id: "2",
        cve: "CVE-2",
        severity: "low",
        cvss: 3,
        riskFactors: [],
        published: "2024-01-01T00:00:00.000Z",
        packageName: "alpha-lib",
        packageVersion: "2.0.0",
        packageType: "npm",
        status: "open",
        link: "https://example.com",
        owner: "system",
        groupName: "g",
        repoName: "r",
        imageName: "i",
        imageVersion: "1",
        exposed: false,
      }),
      withCriticalScoreFields({
        id: "3",
        cve: "CVE-3",
        severity: "medium",
        cvss: 5,
        riskFactors: [],
        published: "2024-01-01T00:00:00.000Z",
        packageName: "alpha-tools",
        packageVersion: "3.0.0",
        packageType: "deb",
        status: "open",
        link: "https://example.com",
        owner: "system",
        groupName: "g",
        repoName: "r",
        imageName: "i",
        imageVersion: "1",
        exposed: false,
      }),
    ])
  })

  it("returns empty array for queries shorter than 2 characters", async () => {
    expect(await searchPackageNames("a")).toEqual([])
    expect(await searchPackageNames("  ")).toEqual([])
  })

  it("matches package names case-insensitively", async () => {
    expect(await searchPackageNames("ALPHA")).toEqual([
      "alpha-lib",
      "alpha-tools",
    ])
  })

  it("respects the result limit", async () => {
    const results = await searchPackageNames("al", 1)
    expect(results).toHaveLength(1)
  })

  it("returns sorted package names", async () => {
    expect(await searchPackageNames("al")).toEqual(["alpha-lib", "alpha-tools"])
  })
})
