import type { SeverityCounts, TriageBreakdown } from "@/types/analytics/analytics"

export const SEVERITY_CHART_COLORS: Record<keyof SeverityCounts, string> = {
  critical: "var(--color-severity-critical)",
  high: "var(--color-severity-high)",
  medium: "var(--color-severity-medium)",
  low: "var(--color-severity-low)",
}

export const SEVERITY_LABELS: Record<keyof SeverityCounts, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
}

export const TRIAGE_CHART_COLORS: Record<keyof TriageBreakdown, string> = {
  manualNorisk: "var(--color-chart-triage-manual)",
  aiNorisk: "var(--color-chart-triage-ai)",
  untriaged: "var(--color-chart-triage-untriaged)",
}

export const TRIAGE_LABELS: Record<keyof TriageBreakdown, string> = {
  manualNorisk: "Manual no-risk",
  aiNorisk: "AI no-risk",
  untriaged: "Untriaged",
}

export const TREND_LINE_COLOR = "var(--color-chart-trend-line)"

const CHART_SERIES_COLORS = [
  "var(--color-chart-series-1)",
  "var(--color-chart-series-2)",
  "var(--color-chart-series-3)",
  "var(--color-chart-series-4)",
  "var(--color-chart-series-5)",
  "var(--color-chart-series-6)",
  "var(--color-chart-series-7)",
  "var(--color-chart-series-8)",
  "var(--color-chart-series-9)",
  "var(--color-chart-series-10)",
  "var(--color-chart-series-11)",
  "var(--color-chart-series-12)",
  "var(--color-chart-series-13)",
] as const

export const RISK_FACTOR_CHART_COLORS: Record<string, string> = {
  "Has fix": CHART_SERIES_COLORS[0],
  "Attack vector: network": CHART_SERIES_COLORS[1],
  "Attack complexity: low": CHART_SERIES_COLORS[2],
  "Medium severity": CHART_SERIES_COLORS[3],
  "DoS - High": CHART_SERIES_COLORS[4],
  "High severity": CHART_SERIES_COLORS[5],
  "DoS - Low": CHART_SERIES_COLORS[6],
  "Package in use": CHART_SERIES_COLORS[7],
  "Recent vulnerability": CHART_SERIES_COLORS[8],
  "Remote execution": CHART_SERIES_COLORS[9],
  "Exploit exists - POC": CHART_SERIES_COLORS[10],
  "Exploit exists - in the wild": CHART_SERIES_COLORS[11],
  "Critical severity": CHART_SERIES_COLORS[12],
}

export function getRiskFactorColor(factor: string) {
  return RISK_FACTOR_CHART_COLORS[factor] ?? CHART_SERIES_COLORS[0]
}

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: "var(--color-surface-3)",
  border: "1px solid var(--color-hairline)",
  borderRadius: "var(--radius-md)",
  color: "var(--color-ink)",
  fontSize: 12,
}

export const CHART_AXIS_TICK_STYLE = {
  fill: "var(--color-ink-subtle)",
  fontSize: 11,
}
