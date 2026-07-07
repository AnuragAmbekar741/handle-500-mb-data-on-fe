import { describe, expect, it } from "vitest"

import {
  computeCriticalScore,
  isMostCritical,
} from "@/lib/findings/compute-critical-score"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const baseRecord: VulnerabilityRecord = {
  id: "base",
  cve: "CVE-2024-BASE",
  severity: "high",
  cvss: 8.0,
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
  criticalScore: 0,
  displayOrder: 0,
}

describe("computeCriticalScore", () => {
  it("weights severity and cvss", () => {
    expect(
      computeCriticalScore({ ...baseRecord, severity: "critical", cvss: 9.8 })
    ).toBeCloseTo(40 + 9.8 * 3)
  })

  it("adds risk factor bonuses", () => {
    const score = computeCriticalScore({
      ...baseRecord,
      severity: "critical",
      cvss: 9.8,
      riskFactors: [
        "Exploit exists - in the wild",
        "Remote execution",
        "Attack vector: network",
        "Package in use",
        "Has fix",
        "Recent vulnerability",
      ],
    })

    expect(score).toBeCloseTo(40 + 29.4 + 15 + 10 + 8 + 6 + 5 + 5)
  })

  it("adds exposed bonus", () => {
    const without = computeCriticalScore(baseRecord)
    const withExposed = computeCriticalScore({ ...baseRecord, exposed: true })

    expect(withExposed - without).toBe(8)
  })
})

describe("isMostCritical", () => {
  it("is true at and above 80", () => {
    expect(isMostCritical(80)).toBe(true)
    expect(isMostCritical(120)).toBe(true)
    expect(isMostCritical(79)).toBe(false)
  })
})
