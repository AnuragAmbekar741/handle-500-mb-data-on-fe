import {
  SEVERITY_CHART_COLORS,
  TRIAGE_CHART_COLORS,
} from "@/components/analytics-charts/helpers/chart-colors"
import {
  KAI_STATUS_LABELS,
  UNTRIAGED_KAI_STATUS_LABEL,
} from "@/components/findings-table/helpers/severity-styles"
import type { KaiStatus, Severity } from "@/types/vulnerability/vulnerability"

export const SUCCESS_BADGE_CLASS =
  "border-semantic-success/30 bg-semantic-success/10 text-semantic-success"

const CVSS_RING_RADIUS = 22
export const CVSS_RING_CIRCUMFERENCE = 2 * Math.PI * CVSS_RING_RADIUS

export function getSeverityColor(severity: Severity): string {
  return SEVERITY_CHART_COLORS[severity]
}

export function cvssRingDashOffset(cvss: number): number {
  return CVSS_RING_CIRCUMFERENCE * (1 - cvss / 10)
}

export function getKaiStatusDisplay(kaiStatus?: KaiStatus): {
  label: string
  dotColor: string
} {
  if (!kaiStatus) {
    return {
      label: UNTRIAGED_KAI_STATUS_LABEL,
      dotColor: TRIAGE_CHART_COLORS.untriaged,
    }
  }

  if (kaiStatus === "invalid - norisk") {
    return {
      label: KAI_STATUS_LABELS["invalid - norisk"],
      dotColor: TRIAGE_CHART_COLORS.manualNorisk,
    }
  }

  return {
    label: KAI_STATUS_LABELS["ai-invalid-norisk"],
    dotColor: TRIAGE_CHART_COLORS.aiNorisk,
  }
}
