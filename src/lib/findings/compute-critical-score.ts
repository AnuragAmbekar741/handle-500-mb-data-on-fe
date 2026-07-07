import {
  CRITICAL_RISK_FACTOR_SCORES,
  CRITICAL_SCORE_THRESHOLD,
  CVSS_SCORE_MULTIPLIER,
  EXPOSED_SCORE,
  SEVERITY_SCORE,
} from "@/lib/findings/critical-score-thresholds"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export function computeCriticalScore(record: VulnerabilityRecord): number {
  let score = SEVERITY_SCORE[record.severity] + record.cvss * CVSS_SCORE_MULTIPLIER

  for (const [factor, points] of Object.entries(CRITICAL_RISK_FACTOR_SCORES)) {
    if (record.riskFactors.includes(factor)) {
      score += points
    }
  }

  if (record.exposed ?? false) {
    score += EXPOSED_SCORE
  }

  return score
}

export function isMostCritical(score: number): boolean {
  return score >= CRITICAL_SCORE_THRESHOLD
}

export function isMostCriticalRecord(record: VulnerabilityRecord): boolean {
  return isMostCritical(computeCriticalScore(record))
}
