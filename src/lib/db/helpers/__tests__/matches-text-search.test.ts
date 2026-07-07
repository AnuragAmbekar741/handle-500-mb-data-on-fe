import { describe, expect, it } from "vitest"

import {
  hasActiveSearchQuery,
  matchesTextSearch,
} from "@/lib/db/helpers/matches-text-search"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const record: VulnerabilityRecord = {
  id: "record-1",
  cve: "CVE-2025-0938",
  severity: "medium",
  cvss: 6.8,
  riskFactors: [],
  published: "2025-01-01T00:00:00.000Z",
  packageName: "python3.9",
  packageVersion: "1.0.0",
  packageType: "rpm",
  status: "open",
  link: "https://example.com",
  owner: "system",
  groupName: "group-a",
  repoName: "repo-a",
  imageName: "registry.example.io/python-app",
  imageVersion: "1.0.0",
  exposed: false,
  criticalScore: 29,
  displayOrder: 0,
}

describe("matches-text-search", () => {
  it("treats queries under 2 characters as inactive", () => {
    expect(hasActiveSearchQuery("")).toBe(false)
    expect(hasActiveSearchQuery("p")).toBe(false)
    expect(hasActiveSearchQuery("  p  ")).toBe(false)
    expect(hasActiveSearchQuery("py")).toBe(true)
  })

  it("matches CVE case-insensitively", () => {
    expect(matchesTextSearch(record, "cve-2025")).toBe(true)
    expect(matchesTextSearch(record, "CVE-2025-0938")).toBe(true)
    expect(matchesTextSearch(record, "2024")).toBe(false)
  })

  it("matches package name case-insensitively", () => {
    expect(matchesTextSearch(record, "PYTHON")).toBe(true)
    expect(matchesTextSearch(record, "3.9")).toBe(true)
  })

  it("matches image name case-insensitively", () => {
    expect(matchesTextSearch(record, "python-app")).toBe(true)
    expect(matchesTextSearch(record, "REGISTRY.EXAMPLE")).toBe(true)
  })

  it("returns true for inactive queries regardless of record", () => {
    expect(matchesTextSearch(record, "")).toBe(true)
    expect(matchesTextSearch(record, "a")).toBe(true)
  })
})
