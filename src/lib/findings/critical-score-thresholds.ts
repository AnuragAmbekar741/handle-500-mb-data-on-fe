export const SCORE_CAP = 10_000

export const CRITICAL_SCORE_THRESHOLD = 80

export const CVSS_SCORE_MULTIPLIER = 3

export const SEVERITY_SCORE: Record<
  "critical" | "high" | "medium" | "low",
  number
> = {
  critical: 40,
  high: 30,
  medium: 15,
  low: 5,
}

export const CRITICAL_RISK_FACTOR_SCORES = {
  "Exploit exists - in the wild": 15,
  "Exploit exists - POC": 10,
  "Remote execution": 10,
  "Attack vector: network": 8,
  "Package in use": 6,
  "Has fix": 5,
  "Recent vulnerability": 5,
} as const

export const EXPOSED_SCORE = 8

export type CriticalRiskFactor = keyof typeof CRITICAL_RISK_FACTOR_SCORES
