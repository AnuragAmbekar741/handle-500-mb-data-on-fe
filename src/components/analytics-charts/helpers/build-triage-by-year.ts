import type { KpiScope } from "@/types/analytics/analytics"

export type TriageYearPoint = {
  year: string
  manualNorisk: number
  aiNorisk: number
}

export function buildTriageByYear(
  byYear: Record<string, KpiScope>,
): TriageYearPoint[] {
  return Object.entries(byYear)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, scope]) => ({
      year,
      manualNorisk: scope.shared.manualNoRiskFindings,
      aiNorisk: scope.shared.aiNoRiskFindings,
    }))
}
