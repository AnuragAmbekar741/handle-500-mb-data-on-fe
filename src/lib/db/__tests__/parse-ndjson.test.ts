import { describe, expect, it } from "vitest"

import { parseNdjson } from "@/lib/db/parse-ndjson"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const sampleRecord: VulnerabilityRecord = {
  id: "abc123",
  cve: "CVE-2024-22262",
  severity: "high",
  cvss: 8.1,
  riskFactors: ["Has fix"],
  published: "2024-04-16T06:30:28.000Z",
  packageName: "spring-web",
  packageVersion: "5.1.8.RELEASE",
  packageType: "jar",
  status: "fixed",
  link: "https://example.com",
  owner: "system",
  groupName: "group-a",
  repoName: "repo-a",
  imageName: "image-a",
  imageVersion: "1.0.0",
  exposed: false,
  criticalScore: 69.4,
  displayOrder: 0,
}

describe("parseNdjson", () => {
  it("returns empty array for empty string", () => {
    expect(parseNdjson("")).toEqual([])
  })

  it("parses a single line", () => {
    expect(parseNdjson(JSON.stringify(sampleRecord))).toEqual([sampleRecord])
  })

  it("parses multiple lines and skips blank lines", () => {
    const second = { ...sampleRecord, id: "def456", cve: "CVE-2024-0001" }
    const text = [
      JSON.stringify(sampleRecord),
      "",
      "   ",
      JSON.stringify(second),
    ].join("\n")

    expect(parseNdjson(text)).toEqual([sampleRecord, second])
  })
})
