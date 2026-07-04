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

export type AnalyticsResponse = {
  generatedAt: string
  inventory: AnalyticsInventory
  kpis: {
    allTime: KpiScope
    byYear: Record<string, KpiScope>
  }
}

export type AnalyticsDateFilter = "all" | string
