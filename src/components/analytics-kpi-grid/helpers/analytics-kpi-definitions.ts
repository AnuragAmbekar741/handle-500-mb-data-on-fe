import type { KpiPercentStyle } from "@/lib/format-kpi-percent"
import type { KpiScope, VariantMetrics } from "@/types/analytics/analytics"

export type KpiTone = "default" | "critical" | "warning"

export type KpiDefinition = {
  id: string
  title: string
  description: string
  tone: KpiTone
  percentStyle: KpiPercentStyle
  baselineLabel?: string
  getValue: (scope: KpiScope, variant: VariantMetrics) => number
}

export const analyticsKpiDefinitions: KpiDefinition[] = [
  {
    id: "total-findings",
    title: "Total Findings",
    description:
      "Number of vulnerability findings in the selected scope after filters are applied.",
    tone: "default",
    percentStyle: "none",
    baselineLabel: "All findings in scope",
    getValue: (_scope, variant) => variant.totalFindings,
  },
  {
    id: "unique-cves",
    title: "Unique CVEs",
    description:
      "Distinct CVE or advisory IDs in the selected scope. One CVE can appear across multiple images and packages.",
    tone: "default",
    percentStyle: "of-total",
    getValue: (_scope, variant) => variant.uniqueCves,
  },
  {
    id: "critical-high",
    title: "Critical + High",
    description:
      "Findings with critical or high severity. These represent the highest-priority risk in the selected scope.",
    tone: "critical",
    percentStyle: "of-total",
    getValue: (_scope, variant) => variant.criticalHighFindings,
  },
  {
    id: "manual-no-risk",
    title: "Manual No-Risk",
    description:
      "Findings marked as no-risk by manual review (kaiStatus invalid - norisk). Hidden from active totals when the Analysis toggle is on.",
    tone: "critical",
    percentStyle: "excluded",
    getValue: (scope) => scope.shared.manualNoRiskFindings,
  },
  {
    id: "ai-no-risk",
    title: "AI No-Risk",
    description:
      "Findings marked as no-risk by AI analysis (kaiStatus ai-invalid-norisk). Hidden from active totals when the AI Analysis toggle is on.",
    tone: "critical",
    percentStyle: "excluded",
    getValue: (scope) => scope.shared.aiNoRiskFindings,
  },
  {
    id: "active-after-analysis",
    title: "Active After Analysis",
    description:
      "Findings remaining after both manual and AI no-risk filters are applied. This is the focused security queue.",
    tone: "warning",
    percentStyle: "of-total",
    getValue: (scope) => scope.shared.activeFindings,
  },
]
