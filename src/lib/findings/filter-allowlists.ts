// Canonical allowlists for findings filters (URL parsing + filter UI).
// CRITICAL_RISK_FACTOR_SCORES in critical-score-thresholds.ts is an intentional
// scoring subset (8 of 12 factors).

export const FINDINGS_RISK_FACTORS = [
  "Exploit exists - in the wild",
  "Exploit exists - POC",
  "Remote execution",
  "Attack vector: network",
  "Package in use",
  "Has fix",
  "Recent vulnerability",
  "High severity",
  "Attack complexity: low",
  "Remote code execution",
  "Privilege escalation",
  "Network exposure",
  "Dependency chain",
] as const

export const FINDINGS_PACKAGE_TYPES = [
  "jar",
  "npm",
  "deb",
  "rpm",
  "go",
  "python",
  "gem",
] as const

export const VALID_RISK_FACTORS = new Set<string>(FINDINGS_RISK_FACTORS)

export const VALID_PACKAGE_TYPES = new Set<string>(FINDINGS_PACKAGE_TYPES)
