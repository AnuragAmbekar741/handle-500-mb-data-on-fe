import { isMostCritical } from "@/lib/findings/compute-critical-score"
import { CRITICAL_SCORE_THRESHOLD } from "@/lib/findings/critical-score-thresholds"
import type { FindingsSortTuple } from "@/lib/db/helpers/findings-sort-tuple"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export type ScoredFinding = {
  record: VulnerabilityRecord
  score: number
}

function comparePublishedDesc(left: string, right: string): number {
  return right.localeCompare(left)
}

function compareCriticalTuples(
  left: FindingsSortTuple,
  right: FindingsSortTuple
): number {
  if (right.criticalScore !== left.criticalScore) {
    return right.criticalScore - left.criticalScore
  }

  return comparePublishedDesc(left.published, right.published)
}

function getRecordScore(record: VulnerabilityRecord): number {
  return record.criticalScore
}

function compareCriticalFindings(
  left: ScoredFinding,
  right: ScoredFinding
): number {
  if (right.score !== left.score) {
    return right.score - left.score
  }

  return comparePublishedDesc(left.record.published, right.record.published)
}

export function sortFindingsByCriticalScore(
  records: VulnerabilityRecord[]
): ScoredFinding[] {
  const scored = records.map((record) => ({
    record,
    score: getRecordScore(record),
  }))

  const critical = scored
    .filter((item) => isMostCritical(item.score))
    .sort(compareCriticalFindings)
  const rest = scored
    .filter((item) => !isMostCritical(item.score))
    .sort((left, right) =>
      comparePublishedDesc(left.record.published, right.record.published)
    )

  return [...critical, ...rest]
}

export function getSortedRecordIds(records: VulnerabilityRecord[]): string[] {
  return sortFindingsByCriticalScore(records).map((item) => item.record.id)
}

export function sortFindingsSortTuples(
  tuples: FindingsSortTuple[]
): FindingsSortTuple[] {
  const critical = tuples
    .filter((tuple) => isMostCritical(tuple.criticalScore))
    .sort(compareCriticalTuples)
  const rest = tuples
    .filter((tuple) => !isMostCritical(tuple.criticalScore))
    .sort((left, right) => comparePublishedDesc(left.published, right.published))

  return [...critical, ...rest]
}

export function getSortedIdsFromTuples(tuples: FindingsSortTuple[]): string[] {
  return sortFindingsSortTuples(tuples).map((tuple) => tuple.id)
}

export function getCriticalRecordIdsOnPage(
  records: VulnerabilityRecord[]
): string[] {
  return records
    .filter((record) => record.criticalScore >= CRITICAL_SCORE_THRESHOLD)
    .map((record) => record.id)
}
