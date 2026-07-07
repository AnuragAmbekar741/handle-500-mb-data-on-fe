export type VariantMetrics = {
  totalFindings: number
  uniqueCves: number
  criticalFindings: number
  highFindings: number
  criticalHighFindings: number
}

export type VariantKey =
  | "all"
  | "afterManualAnalysis"
  | "afterAiAnalysis"
  | "afterBoth"

export type KpiScope = {
  shared: {
    manualNoRiskFindings: number
    aiNoRiskFindings: number
    activeFindings: number
  }
  variants: Record<VariantKey, VariantMetrics>
}

export type AnalyticsInventory = {
  groups: number
  repos: number
  images: number
  imagesWithVulns: number
  cleanImages: number
}

export type SeverityCounts = {
  critical: number
  high: number
  medium: number
  low: number
}

export type RiskFactorCount = {
  factor: string
  count: number
}

export type TrendMonth = {
  month: string
  total: number
}

export type TriageBreakdown = {
  manualNorisk: number
  aiNorisk: number
  untriaged: number
}

export type AnalyticsCharts = {
  severity: SeverityCounts
  riskFactors: RiskFactorCount[]
  trendByMonth: TrendMonth[]
  triage: TriageBreakdown
}

export type AnalyticsChartsByYearEntry = {
  severity: SeverityCounts
  riskFactors: RiskFactorCount[]
}

export type AnalyticsResponse = {
  generatedAt: string
  inventory: AnalyticsInventory
  kpis: {
    allTime: KpiScope
    byYear: Record<string, KpiScope>
  }
  charts: AnalyticsCharts
  chartsByYear: Record<string, AnalyticsChartsByYearEntry>
}

export type AnalyticsDateFilter = "all" | string
