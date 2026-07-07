import { computeCriticalScore, isMostCritical } from "@/lib/findings/compute-critical-score"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export type ScoredFinding = {
  record: VulnerabilityRecord
  score: number
}

function comparePublishedDesc(
  left: VulnerabilityRecord,
  right: VulnerabilityRecord
): number {
  return right.published.localeCompare(left.published)
}

function compareCriticalFindings(
  left: ScoredFinding,
  right: ScoredFinding
): number {
  if (right.score !== left.score) {
    return right.score - left.score
  }

  return comparePublishedDesc(left.record, right.record)
}

export function sortFindingsByCriticalScore(
  records: VulnerabilityRecord[]
): ScoredFinding[] {
  const scored = records.map((record) => ({
    record,
    score: computeCriticalScore(record),
  }))

  const critical = scored
    .filter((item) => isMostCritical(item.score))
    .sort(compareCriticalFindings)
  const rest = scored
    .filter((item) => !isMostCritical(item.score))
    .sort((left, right) => comparePublishedDesc(left.record, right.record))

  return [...critical, ...rest]
}

export function getSortedRecordIds(records: VulnerabilityRecord[]): string[] {
  return sortFindingsByCriticalScore(records).map((item) => item.record.id)
}

export function getCriticalRecordIdsOnPage(
  records: VulnerabilityRecord[]
): string[] {
  return records
    .filter((record) => isMostCritical(computeCriticalScore(record)))
    .map((record) => record.id)
}
