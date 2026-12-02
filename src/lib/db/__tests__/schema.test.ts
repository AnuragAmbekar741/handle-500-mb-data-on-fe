import "fake-indexeddb/auto"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import { db, HYDRATION_META_ID } from "@/lib/db/schema"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const baseRecord: VulnerabilityRecord = {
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
  criticalScore: 59.3,
  displayOrder: 0,
}

const fixtures: VulnerabilityRecord[] = [
  baseRecord,
  {
    ...baseRecord,
    id: "def456",
    cve: "CVE-2024-0001",
    severity: "critical",
    cvss: 9.8,
    hiveStatus: "invalid - norisk",
    packageName: "log4j-core",
    riskFactors: ["Remote code execution", "Has fix"],
  },
  {
    ...baseRecord,
    id: "ghi789",
    cve: "CVE-2024-0002",
    severity: "medium",
    cvss: 5.5,
    hiveStatus: "ai-invalid-norisk",
    packageName: "express",
    riskFactors: ["Network exposure"],
  },
  {
    ...baseRecord,
    id: "jkl012",
    cve: "CVE-2024-0003",
    severity: "low",
    cvss: 2.1,
    packageName: "lodash",
    riskFactors: ["Low impact"],
  },
  {
    ...baseRecord,
    id: "mno345",
    cve: "CVE-2024-0004",
    severity: "high",
    cvss: 7.5,
    hiveStatus: "invalid - norisk",
    packageName: "axios",
    riskFactors: ["Has fix"],
  },
  {
    ...baseRecord,
    id: "pqr678",
    cve: "CVE-2024-0005",
    severity: "critical",
    cvss: 9.0,
    packageName: "openssl",
    riskFactors: ["Critical path"],
  },
  {
    ...baseRecord,
    id: "stu901",
    cve: "CVE-2024-0006",
    severity: "medium",
    cvss: 6.0,
    packageName: "react",
    riskFactors: ["Has fix", "Dependency chain"],
  },
  {
    ...baseRecord,
    id: "vwx234",
    cve: "CVE-2024-0007",
    severity: "low",
    cvss: 3.0,
    hiveStatus: "ai-invalid-norisk",
    packageName: "moment",
    riskFactors: ["Deprecated"],
  },
  {
    ...baseRecord,
    id: "yza567",
    cve: "CVE-2024-0008",
    severity: "high",
    cvss: 8.0,
    packageName: "nginx",
    riskFactors: ["Network exposure", "Has fix"],
  },
  {
    ...baseRecord,
    id: "bcd890",
    cve: "CVE-2024-0009",
    severity: "critical",
    cvss: 9.5,
    hiveStatus: "ai-invalid-norisk",
    packageName: "kubernetes",
    riskFactors: ["Privilege escalation"],
  },
  {
    ...baseRecord,
    id: "efg123",
    cve: "CVE-2024-0010",
    severity: "medium",
    cvss: 4.5,
    packageName: "webpack",
    owner: "user",
    riskFactors: ["Build tool"],
  },
  {
    ...baseRecord,
    id: "hij456",
    cve: "CVE-2024-0011",
    severity: "low",
    cvss: 1.5,
    packageName: "eslint",
    riskFactors: ["Dev dependency"],
  },
]

describe("VulnerabilityDatabase", () => {
  beforeAll(async () => {
    await db.open()
  })

  beforeEach(async () => {
    await db.findings.clear()
    await db.hydrationMeta.clear()
  })

  describe("opens", () => {
    it("opens without error", async () => {
      await expect(db.open()).resolves.toBe(db)
    })
  })

  describe("bulkAdd", () => {
    it("bulk adds fixtures and returns correct count", async () => {
      await db.findings.bulkAdd(fixtures)
      expect(await db.findings.count()).toBe(fixtures.length)
    })
  })

  describe("indexes", () => {
    beforeEach(async () => {
      await db.findings.bulkAdd(fixtures)
    })

    it("queries by severity", async () => {
      const highSeverity = await db.findings
        .where("severity")
        .equals("high")
        .toArray()

      expect(highSeverity.map((r) => r.id).sort()).toEqual(
        ["abc123", "mno345", "yza567"].sort()
      )
    })

    it("queries by cve", async () => {
      const match = await db.findings
        .where("cve")
        .equals("CVE-2024-0001")
        .toArray()

      expect(match).toHaveLength(1)
      expect(match[0]?.id).toBe("def456")
    })

    it("queries by packageName", async () => {
      const match = await db.findings
        .where("packageName")
        .equals("express")
        .toArray()

      expect(match).toHaveLength(1)
      expect(match[0]?.id).toBe("ghi789")
    })

    it("queries by riskFactors multiEntry index", async () => {
      const matches = await db.findings
        .where("riskFactors")
        .equals("Has fix")
        .toArray()

      expect(matches.map((r) => r.id).sort()).toEqual(
        ["abc123", "def456", "mno345", "stu901", "yza567"].sort()
      )
    })

    it("queries by compound severity+hiveStatus index", async () => {
      const match = await db.findings
        .where("[severity+hiveStatus]")
        .equals(["high", "invalid - norisk"])
        .toArray()

      expect(match).toHaveLength(1)
      expect(match[0]?.id).toBe("mno345")
    })
  })

  describe("edgeCases", () => {
    beforeEach(async () => {
      await db.findings.bulkAdd(fixtures)
    })

    it("finds records without hiveStatus via severity but not compound index", async () => {
      const bySeverity = await db.findings
        .where("severity")
        .equals("high")
        .toArray()

      const untriagedHigh = bySeverity.find((r) => r.id === "abc123")
      expect(untriagedHigh).toBeDefined()
      expect(untriagedHigh?.hiveStatus).toBeUndefined()

      const byCompound = await db.findings
        .where("[severity+hiveStatus]")
        .equals(["high", "invalid - norisk"])
        .toArray()

      expect(byCompound.map((r) => r.id)).not.toContain("abc123")
      expect(byCompound.map((r) => r.id)).toContain("mno345")
    })
  })

  describe("hydrationMeta", () => {
    it("writes and reads hydration metadata", async () => {
      const meta = {
        id: HYDRATION_META_ID,
        version: 1,
        hydratedAt: "2024-04-16T06:30:28.000Z",
        totalRecords: fixtures.length,
        lastCompletedChunk: 0,
      }

      await db.hydrationMeta.put(meta)
      const stored = await db.hydrationMeta.get(HYDRATION_META_ID)

      expect(stored).toEqual(meta)
    })
  })
})
