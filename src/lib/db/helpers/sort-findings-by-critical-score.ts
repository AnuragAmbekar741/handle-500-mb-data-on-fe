import { isMostCritical } from "@/lib/findings/compute-critical-score"
import type { FindingsSortTuple } from "@/lib/db/helpers/findings-sort-tuple"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

type CriticalSortKey = {
  criticalScore: number
  published: string
  id: string
}

type ScoredFinding = {
  record: VulnerabilityRecord
  score: number
}

function comparePublishedDesc(left: string, right: string): number {
  return right.localeCompare(left)
}

function compareCriticalItems<T extends CriticalSortKey>(
  left: T,
  right: T
): number {
  if (right.criticalScore !== left.criticalScore) {
    return right.criticalScore - left.criticalScore
  }

  return comparePublishedDesc(left.published, right.published)
}

function partitionAndSortByCriticalScore<T extends CriticalSortKey>(
  items: T[]
): T[] {
  const critical = items
    .filter((item) => isMostCritical(item.criticalScore))
    .sort(compareCriticalItems)
  const rest = items
    .filter((item) => !isMostCritical(item.criticalScore))
    .sort((left, right) => comparePublishedDesc(left.published, right.published))

  return [...critical, ...rest]
}

export function sortFindingsByCriticalScore(
  records: VulnerabilityRecord[]
): ScoredFinding[] {
  const sorted = partitionAndSortByCriticalScore(
    records.map((record) => ({
      id: record.id,
      criticalScore: record.criticalScore,
      published: record.published,
      record,
    }))
  )

  return sorted.map((item) => ({
    record: item.record,
    score: item.criticalScore,
  }))
}

export function sortFindingsSortTuples(
  tuples: FindingsSortTuple[]
): FindingsSortTuple[] {
  return partitionAndSortByCriticalScore(tuples)
}

export function getSortedIdsFromTuples(tuples: FindingsSortTuple[]): string[] {
  return sortFindingsSortTuples(tuples).map((tuple) => tuple.id)
}

export function getCriticalRecordIdsOnPage(
  records: VulnerabilityRecord[]
): string[] {
  return records
    .filter((record) => isMostCritical(record.criticalScore))
    .map((record) => record.id)
}
