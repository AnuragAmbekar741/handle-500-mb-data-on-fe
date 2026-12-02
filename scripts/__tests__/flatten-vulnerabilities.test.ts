import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

import {
  AI_NO_RISK,
  MANUAL_NO_RISK,
  affectedImageKey,
  buildCompositeKey,
  cleanDescription,
  collectFindingStats,
  flattenVulnerabilityRecords,
  hashFindingId,
  iterateFindings,
  maxSeverity,
  parseDateToIso,
  type RawData,
  validateFindingStats,
  validateImageMetadata,
} from "../lib/flatten-vulnerabilities"

const root = dirname(fileURLToPath(import.meta.url))
const fixturePath = join(root, "fixtures/mini-raw-data.json")

function loadFixture(): RawData {
  return JSON.parse(readFileSync(fixturePath, "utf8")) as RawData
}

function flattenFixture() {
  return flattenVulnerabilityRecords(loadFixture())
}

describe("flatten-vulnerabilities", () => {
  it("normalizes dates to ISO 8601", () => {
    expect(parseDateToIso("2024-04-16 06:30:28")).toBe(
      "2024-04-16T06:30:28.000Z",
    )
    expect(parseDateToIso("1970-01-01 00:00:00")).toBeUndefined()
    expect(parseDateToIso("")).toBeUndefined()
  })

  it("cleans unicode artifacts in descriptions", () => {
    expect(cleanDescription("text with u00a0 artifact")).toBe(
      "text with \u00a0 artifact",
    )
  })

  it("produces stable hash ids from composite keys", () => {
    const composite = buildCompositeKey(
      "1356-ci-cd",
      "app_gonzfixi",
      "1.0.5",
      "CVE-2024-22262",
      "spring-web",
      "5.1.8.RELEASE",
    )

    const idA = hashFindingId(composite)
    const idB = hashFindingId(composite)

    expect(idA).toBe(idB)
    expect(idA).toMatch(/^[0-9a-f]{16}$/)
  })

  it("flattens mini fixture with unique ids and expected counts", () => {
    const data = loadFixture()
    validateImageMetadata(data)

    const records = flattenFixture()
    const stats = collectFindingStats(records)

    expect(stats.totalRecords).toBe(7)
    expect(stats.uniqueIds).toBe(7)
    expect(stats.uniqueCves).toBe(3)
    expect(stats.manualNorisk).toBe(1)
    expect(stats.aiNorisk).toBe(1)
    expect(stats.untriaged).toBe(5)
    expect(stats.severity).toEqual({
      critical: 1,
      high: 3,
      medium: 2,
      low: 1,
    })

    validateFindingStats(stats)
  })

  it("maps risk factors to string arrays and omits description", () => {
    const records = flattenFixture()
    const springWeb = records.find(
      (record) =>
        record.cve === "CVE-2024-22262" &&
        record.packageName === "spring-web" &&
        record.imageVersion === "1.0.5",
    )

    expect(springWeb).toBeDefined()
    expect(springWeb!.riskFactors).toEqual([
      "Attack complexity: low",
      "Attack vector: network",
      "Has fix",
      "High severity",
    ])
    expect(springWeb!.exposed).toBe(false)
    expect(springWeb!.criticalScore).toBeGreaterThan(0)
    expect(springWeb!.displayOrder).toBe(0)
    expect(springWeb).not.toHaveProperty("description")
    expect(springWeb!.published).toBe("2024-04-16T06:30:28.000Z")
    expect(springWeb!.fixDate).toBe("2024-04-30T23:31:20.000Z")
  })

  it("copies exposed from raw image", () => {
    const data = loadFixture()
    const firstImage = data.groups["1356-ci-cd"]!.repos.app_gonzfixi!.images["1.0.5"]!
    firstImage.exposed = true

    const records = flattenVulnerabilityRecords(data)
    const exposedRecord = records.find(
      (record) =>
        record.cve === "CVE-2024-22262" && record.imageVersion === "1.0.5",
    )

    expect(exposedRecord?.exposed).toBe(true)
  })

  it("preserves hiveStatus values when present", () => {
    const records = flattenFixture()

    expect(
      records.find((record) => record.hiveStatus === MANUAL_NO_RISK),
    ).toBeDefined()
    expect(records.find((record) => record.hiveStatus === AI_NO_RISK)).toBeDefined()
    expect(records.filter((record) => record.hiveStatus === undefined)).toHaveLength(
      5,
    )
  })

  it("ranks severity correctly for aggregation helpers", () => {
    expect(maxSeverity("high", "critical")).toBe("critical")
    expect(maxSeverity("low", "medium")).toBe("medium")
  })

  it("builds stable affected image keys", () => {
    const key = affectedImageKey(
      "1356-ci-cd",
      "app_gonzfixi",
      "quay.neelamcorp.priv/1356-ci-cd/app_gonzfixi:1.0.5",
      "1.0.5",
      "spring-web",
    )

    expect(key).toContain("spring-web")
  })
})
