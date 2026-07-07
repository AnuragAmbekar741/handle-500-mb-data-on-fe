import { computeCriticalScore } from "@/lib/findings/compute-critical-score"
import { sortFindingsByCriticalScore } from "@/lib/db/helpers/sort-findings-by-critical-score"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

type RecordInput = Omit<VulnerabilityRecord, "criticalScore" | "displayOrder"> &
  Partial<Pick<VulnerabilityRecord, "displayOrder">>

export function withCriticalScoreFields(record: RecordInput): VulnerabilityRecord {
  const withPlaceholders: VulnerabilityRecord = {
    ...record,
    criticalScore: 0,
    displayOrder: record.displayOrder ?? 0,
  }

  return {
    ...withPlaceholders,
    criticalScore: computeCriticalScore(withPlaceholders),
  }
}

export function withDisplayOrder(records: RecordInput[]): VulnerabilityRecord[] {
  const withScores = records.map((record) => withCriticalScoreFields(record))

  return sortFindingsByCriticalScore(withScores).map((item, index) => ({
    ...item.record,
    criticalScore: item.score,
    displayOrder: index,
  }))
}
