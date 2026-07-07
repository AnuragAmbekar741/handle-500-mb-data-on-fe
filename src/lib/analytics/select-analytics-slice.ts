import type {
  AnalyticsResponse,
  KpiScope,
  RiskFactorCount,
  SeverityCounts,
  TriageBreakdown,
  VariantMetrics,
} from "@/types/analytics/analytics"

export function triageFromScope(scope: KpiScope): TriageBreakdown {
  return {
    manualNorisk: scope.shared.manualNoRiskFindings,
    aiNorisk: scope.shared.aiNoRiskFindings,
    untriaged:
      scope.variants.all.totalFindings -
      scope.shared.manualNoRiskFindings -
      scope.shared.aiNoRiskFindings,
  }
}

export function selectAnalyticsSlice(
  data: AnalyticsResponse,
  publishedYear: number | null,
): {
  scope: KpiScope
  variant: VariantMetrics
  severity: SeverityCounts
  riskFactors: RiskFactorCount[]
  triage: TriageBreakdown
} {
  if (publishedYear === null) {
    return {
      scope: data.kpis.allTime,
      variant: data.kpis.allTime.variants.all,
      severity: data.charts.severity,
      riskFactors: data.charts.riskFactors,
      triage: data.charts.triage,
    }
  }

  const yearKey = String(publishedYear)
  const scope = data.kpis.byYear[yearKey]
  const yearCharts = data.chartsByYear[yearKey]

  if (!scope || !yearCharts) {
    return {
      scope: data.kpis.allTime,
      variant: data.kpis.allTime.variants.all,
      severity: data.charts.severity,
      riskFactors: data.charts.riskFactors,
      triage: data.charts.triage,
    }
  }

  return {
    scope,
    variant: scope.variants.all,
    severity: yearCharts.severity,
    riskFactors: yearCharts.riskFactors,
    triage: triageFromScope(scope),
  }
}
