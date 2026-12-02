import type { Severity } from "@/types/vulnerability/vulnerability"

type SeverityConfig = {
  label: string
  badgeClass: string
}

export const SEVERITY_CONFIG: Record<Severity, SeverityConfig> = {
  critical: {
    label: "Critical",
    badgeClass:
      "border-severity-critical/30 bg-severity-critical/10 text-severity-critical",
  },
  high: {
    label: "High",
    badgeClass:
      "border-severity-high/30 bg-severity-high/10 text-severity-high",
  },
  medium: {
    label: "Medium",
    badgeClass:
      "border-severity-medium/30 bg-severity-medium/10 text-severity-medium",
  },
  low: {
    label: "Low",
    badgeClass:
      "border-severity-low/30 bg-severity-low/10 text-severity-low",
  },
}

export const HIVE_STATUS_LABELS = {
  "invalid - norisk": "Manual no-risk",
  "ai-invalid-norisk": "AI no-risk",
} as const

export const UNTRIAGED_HIVE_STATUS_LABEL = "Untriaged"

export const UNTRIAGED_HIVE_STATUS_BADGE_CLASS =
  "border-chart-triage-untriaged/30 text-chart-triage-untriaged"
