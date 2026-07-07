import { describe, expect, it } from "vitest"

import { sortFindingsByCriticalScore } from "@/lib/db/helpers/sort-findings-by-critical-score"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const baseRecord: VulnerabilityRecord = {
  id: "base",
  cve: "CVE-2024-BASE",
  severity: "medium",
  cvss: 5.0,
  riskFactors: [],
  published: "2024-06-01T00:00:00.000Z",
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
}

describe("sortFindingsByCriticalScore", () => {
  it("places critical findings before non-critical", () => {
    const records: VulnerabilityRecord[] = [
      {
        ...baseRecord,
        id: "newest-normal",
        published: "2024-12-31T00:00:00.000Z",
      },
      {
        ...baseRecord,
        id: "critical-high-score",
        severity: "critical",
        cvss: 9.8,
        riskFactors: ["Exploit exists - in the wild", "Remote execution"],
        published: "2024-01-01T00:00:00.000Z",
      },
    ]

    const sorted = sortFindingsByCriticalScore(records)

    expect(sorted.map((item) => item.record.id)).toEqual([
      "critical-high-score",
      "newest-normal",
    ])
  })

  it("sorts critical findings by score then published", () => {
    const records: VulnerabilityRecord[] = [
      {
        ...baseRecord,
        id: "critical-older",
        severity: "critical",
        cvss: 9.0,
        riskFactors: ["Exploit exists - POC"],
        published: "2024-01-01T00:00:00.000Z",
      },
      {
        ...baseRecord,
        id: "critical-newer-higher",
        severity: "critical",
        cvss: 9.8,
        riskFactors: ["Exploit exists - in the wild"],
        published: "2024-06-01T00:00:00.000Z",
      },
    ]

    const sorted = sortFindingsByCriticalScore(records)

    expect(sorted.map((item) => item.record.id)).toEqual([
      "critical-newer-higher",
      "critical-older",
    ])
  })

  it("sorts non-critical findings by published desc", () => {
    const records: VulnerabilityRecord[] = [
      {
        ...baseRecord,
        id: "older-normal",
        published: "2024-01-01T00:00:00.000Z",
      },
      {
        ...baseRecord,
        id: "newer-normal",
        published: "2024-12-31T00:00:00.000Z",
      },
    ]

    const sorted = sortFindingsByCriticalScore(records)

    expect(sorted.map((item) => item.record.id)).toEqual([
      "newer-normal",
      "older-normal",
    ])
  })
})
