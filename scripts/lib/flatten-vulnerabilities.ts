import { createHash } from "node:crypto"

import { computeCriticalScore } from "../../src/lib/findings/compute-critical-score"
import {
  HIVE_STATUS_AI_NO_RISK,
  HIVE_STATUS_MANUAL_NO_RISK,
  type HiveStatus,
} from "../../src/types/vulnerability/hive-status"
import type {
  Owner,
  Severity,
  VulnerabilityRecord,
} from "../../src/types/vulnerability/vulnerability"

export {
  HIVE_STATUS_MANUAL_NO_RISK as MANUAL_NO_RISK,
  HIVE_STATUS_AI_NO_RISK as AI_NO_RISK,
} from "../../src/types/vulnerability/hive-status"
export const LAYER_TIME_SENTINEL = "1970-01-01 00:00:00"

export const SEVERITY_RANK: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

export type RawImageMetadata = {
  totalVulns?: number
}

export type RawVulnerability = {
  cve?: string
  severity?: string
  cvss?: number
  hiveStatus?: string
  riskFactors?: Record<string, object>
  published?: string
  fixDate?: string
  packageName?: string
  packageVersion?: string
  packageType?: string
  status?: string
  link?: string
  description?: string
  owner?: string
  layerTime?: string
}

export type RawImage = {
  name?: string
  version?: string
  exposed?: boolean
  metadata?: RawImageMetadata
  vulnerabilities?: RawVulnerability[]
}

export type RawData = {
  groups: Record<
    string,
    {
      repos: Record<
        string,
        {
          images: Record<string, RawImage>
        }
      >
    }
  >
}

export type FindingContext = {
  groupName: string
  repoName: string
  imageName: string
  imageVersion: string
  exposed: boolean
  vulnerability: RawVulnerability
}

export function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Validation failed: ${message}`)
  }
}

export function buildCompositeKey(
  groupName: string,
  repoName: string,
  imageVersion: string,
  cve: string,
  packageName: string,
  packageVersion: string
): string {
  return `${groupName}:${repoName}:${imageVersion}:${cve}:${packageName}:${packageVersion}`
}

export function hashFindingId(compositeKey: string): string {
  return createHash("sha256").update(compositeKey).digest("hex").slice(0, 16)
}

export function parseDateToIso(value: string | undefined): string | undefined {
  if (!value || value.trim() === "") return undefined
  if (value.startsWith(LAYER_TIME_SENTINEL.slice(0, 10))) return undefined

  const normalized = value.includes("T")
    ? value
    : value.replace(" ", "T").concat("Z")

  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return undefined

  return date.toISOString()
}

export function cleanDescription(description: string): string {
  return description.replace(/u00a0/g, "\u00a0")
}

export function parseSeverity(value: string | undefined): Severity {
  const severity = value?.toLowerCase()
  if (
    severity === "critical" ||
    severity === "high" ||
    severity === "medium" ||
    severity === "low"
  ) {
    return severity
  }

  throw new Error(`Invalid severity: ${value ?? "(missing)"}`)
}

export function parseHiveStatus(
  value: string | undefined
): HiveStatus | undefined {
  if (value === HIVE_STATUS_MANUAL_NO_RISK || value === HIVE_STATUS_AI_NO_RISK) {
    return value
  }

  return undefined
}

export function parseOwner(value: string | undefined): Owner {
  if (value === "system" || value === "user") {
    return value
  }

  throw new Error(`Invalid owner: ${value ?? "(missing)"}`)
}

export function maxSeverity(a: Severity, b: Severity): Severity {
  return SEVERITY_RANK[a] >= SEVERITY_RANK[b] ? a : b
}

export function affectedImageKey(
  groupName: string,
  repoName: string,
  imageName: string,
  imageVersion: string,
  packageName: string
): string {
  return `${groupName}:${repoName}:${imageName}:${imageVersion}:${packageName}`
}

export function imageKey(
  groupName: string,
  repoName: string,
  imageName: string,
  imageVersion: string
): string {
  return `${groupName}:${repoName}:${imageName}:${imageVersion}`
}

export function repoKey(groupName: string, repoName: string): string {
  return `${groupName}:${repoName}`
}

export function* iterateFindings(data: RawData): Generator<FindingContext> {
  for (const [groupName, group] of Object.entries(data.groups)) {
    for (const [repoName, repo] of Object.entries(group.repos)) {
      for (const [imageVersion, image] of Object.entries(repo.images)) {
        const imageName = image.name ?? ""

        for (const vulnerability of image.vulnerabilities ?? []) {
          yield {
            groupName,
            repoName,
            imageName,
            imageVersion,
            exposed: image.exposed ?? false,
            vulnerability,
          }
        }
      }
    }
  }
}

export function normalizeVulnerability(
  context: FindingContext,
  compositeKey?: string
): VulnerabilityRecord {
  const {
    groupName,
    repoName,
    imageName,
    imageVersion,
    exposed,
    vulnerability,
  } = context

  const cve = vulnerability.cve
  const packageName = vulnerability.packageName
  const packageVersion = vulnerability.packageVersion

  if (!cve || !packageName || !packageVersion) {
    throw new Error(
      `Missing required fields for finding in ${groupName}/${repoName}/${imageVersion}`
    )
  }

  const published = parseDateToIso(vulnerability.published)
  if (!published) {
    throw new Error(
      `Missing or invalid published date for ${cve} in ${groupName}/${repoName}/${imageVersion}`
    )
  }

  const resolvedCompositeKey =
    compositeKey ??
    buildCompositeKey(
      groupName,
      repoName,
      imageVersion,
      cve,
      packageName,
      packageVersion
    )

  const record: Omit<VulnerabilityRecord, "criticalScore" | "displayOrder"> = {
    id: hashFindingId(resolvedCompositeKey),
    cve,
    severity: parseSeverity(vulnerability.severity),
    cvss: vulnerability.cvss ?? 0,
    riskFactors: Object.keys(vulnerability.riskFactors ?? {}),
    published,
    packageName,
    packageVersion,
    packageType: vulnerability.packageType ?? "",
    status: vulnerability.status ?? "",
    link: vulnerability.link ?? "",
    owner: parseOwner(vulnerability.owner),
    groupName,
    repoName,
    imageName,
    imageVersion,
    exposed,
  }

  const hiveStatus = parseHiveStatus(vulnerability.hiveStatus)
  if (hiveStatus) {
    record.hiveStatus = hiveStatus
  }

  const fixDate = parseDateToIso(vulnerability.fixDate)
  if (fixDate) {
    record.fixDate = fixDate
  }

  const withScoreFields: VulnerabilityRecord = {
    ...record,
    criticalScore: 0,
    displayOrder: 0,
  }

  return {
    ...withScoreFields,
    criticalScore: computeCriticalScore(withScoreFields),
  }
}

export function flattenVulnerabilityRecords(
  data: RawData
): VulnerabilityRecord[] {
  return [...iterateNormalizedFindings(data)].map(({ record }) => record)
}

export function* iterateNormalizedFindings(data: RawData): Generator<{
  context: FindingContext
  record: VulnerabilityRecord
}> {
  const compositeCounts = new Map<string, number>()

  for (const context of iterateFindings(data)) {
    const { vulnerability, groupName, repoName, imageVersion } = context
    const baseComposite = buildCompositeKey(
      groupName,
      repoName,
      imageVersion,
      vulnerability.cve ?? "",
      vulnerability.packageName ?? "",
      vulnerability.packageVersion ?? ""
    )

    const occurrence = compositeCounts.get(baseComposite) ?? 0
    compositeCounts.set(baseComposite, occurrence + 1)

    const compositeKey =
      occurrence === 0 ? baseComposite : `${baseComposite}#${occurrence}`

    yield {
      context,
      record: normalizeVulnerability(context, compositeKey),
    }
  }
}

export function validateImageMetadata(data: RawData): void {
  for (const group of Object.values(data.groups)) {
    for (const repo of Object.values(group.repos)) {
      for (const image of Object.values(repo.images)) {
        const vulnerabilities = image.vulnerabilities ?? []
        const totalVulns = image.metadata?.totalVulns

        if (totalVulns !== undefined) {
          assert(
            totalVulns === vulnerabilities.length,
            `metadata.totalVulns (${totalVulns}) !== vulnerabilities.length (${vulnerabilities.length}) for image ${image.name ?? "unknown"}`
          )
        }
      }
    }
  }
}

export type FindingStats = {
  totalRecords: number
  uniqueIds: number
  uniqueCves: number
  severity: Record<Severity, number>
  manualNorisk: number
  aiNorisk: number
  untriaged: number
}

export function collectFindingStats(
  records: VulnerabilityRecord[]
): FindingStats {
  const ids = new Set<string>()
  const cves = new Set<string>()
  const severity: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  }

  let manualNorisk = 0
  let aiNorisk = 0
  let untriaged = 0

  for (const record of records) {
    ids.add(record.id)
    cves.add(record.cve)
    severity[record.severity] += 1

    if (record.hiveStatus === HIVE_STATUS_MANUAL_NO_RISK) {
      manualNorisk += 1
    } else if (record.hiveStatus === HIVE_STATUS_AI_NO_RISK) {
      aiNorisk += 1
    } else {
      untriaged += 1
    }
  }

  return {
    totalRecords: records.length,
    uniqueIds: ids.size,
    uniqueCves: cves.size,
    severity,
    manualNorisk,
    aiNorisk,
    untriaged,
  }
}

export type ExpectedDatasetTotals = {
  totalRecords: number
  uniqueCves: number
  manualNorisk: number
  aiNorisk: number
  untriaged: number
  severity: Record<Severity, number>
}

export const FULL_DATASET_TOTALS: ExpectedDatasetTotals = {
  totalRecords: 236_656,
  uniqueCves: 2_713,
  manualNorisk: 17_046,
  aiNorisk: 11_959,
  untriaged: 207_651,
  severity: {
    critical: 1_773,
    high: 45_841,
    medium: 127_993,
    low: 61_049,
  },
}

export function validateFindingStats(
  stats: FindingStats,
  expected?: ExpectedDatasetTotals
): void {
  assert(
    stats.totalRecords === stats.uniqueIds,
    `Duplicate finding ids detected (${stats.totalRecords} records, ${stats.uniqueIds} unique ids)`
  )

  const severitySum =
    stats.severity.critical +
    stats.severity.high +
    stats.severity.medium +
    stats.severity.low

  assert(
    severitySum === stats.totalRecords,
    `Severity sum (${severitySum}) must equal total records (${stats.totalRecords})`
  )

  assert(
    stats.manualNorisk + stats.aiNorisk + stats.untriaged ===
      stats.totalRecords,
    `hiveStatus breakdown must sum to total records`
  )

  if (!expected) return

  assert(
    stats.totalRecords === expected.totalRecords,
    `totalRecords must be ${expected.totalRecords} (got ${stats.totalRecords})`
  )
  assert(
    stats.uniqueCves === expected.uniqueCves,
    `uniqueCves must be ${expected.uniqueCves} (got ${stats.uniqueCves})`
  )
  assert(
    stats.manualNorisk === expected.manualNorisk,
    `manualNorisk must be ${expected.manualNorisk} (got ${stats.manualNorisk})`
  )
  assert(
    stats.aiNorisk === expected.aiNorisk,
    `aiNorisk must be ${expected.aiNorisk} (got ${stats.aiNorisk})`
  )
  assert(
    stats.untriaged === expected.untriaged,
    `untriaged must be ${expected.untriaged} (got ${stats.untriaged})`
  )

  for (const severity of ["critical", "high", "medium", "low"] as Severity[]) {
    assert(
      stats.severity[severity] === expected.severity[severity],
      `${severity} count must be ${expected.severity[severity]} (got ${stats.severity[severity]})`
    )
  }
}
