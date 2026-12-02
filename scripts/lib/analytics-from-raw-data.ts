import type {
  AnalyticsCharts,
  AnalyticsChartsByYearEntry,
  AnalyticsResponse,
  KpiScope,
  SeverityCounts,
  VariantKey,
  VariantMetrics,
} from "../../src/types/analytics/analytics"
import {
  HIVE_STATUS_AI_NO_RISK,
  HIVE_STATUS_MANUAL_NO_RISK,
} from "../../src/types/vulnerability/hive-status"
import type { RawData, RawVulnerability } from "./flatten-vulnerabilities"

const VARIANT_KEYS: VariantKey[] = [
  "all",
  "afterManualAnalysis",
  "afterAiAnalysis",
  "afterBoth",
]

type MutableVariant = {
  totalFindings: number
  uniqueCves: Set<string>
  criticalFindings: number
  highFindings: number
}

type MutableScope = {
  shared: {
    manualNoRiskFindings: number
    aiNoRiskFindings: number
    activeFindings: number
  }
  variants: Record<VariantKey, MutableVariant>
}

type MutableCharts = {
  severity: SeverityCounts
  riskFactors: Map<string, number>
  trendByMonth: Map<string, number>
}

function createMutableCharts(): MutableCharts {
  return {
    severity: { critical: 0, high: 0, medium: 0, low: 0 },
    riskFactors: new Map(),
    trendByMonth: new Map(),
  }
}

function addSeverityFromVulnerability(
  severity: SeverityCounts,
  vulnerability: RawVulnerability
) {
  const level = vulnerability.severity?.toLowerCase()
  if (level === "critical") {
    severity.critical += 1
  } else if (level === "high") {
    severity.high += 1
  } else if (level === "medium") {
    severity.medium += 1
  } else if (level === "low") {
    severity.low += 1
  } else {
    throw new Error(`Invalid severity: ${vulnerability.severity ?? "(missing)"}`)
  }
}

function addChartFinding(
  charts: MutableCharts,
  vulnerability: RawVulnerability
) {
  for (const factor of Object.keys(vulnerability.riskFactors ?? {})) {
    charts.riskFactors.set(factor, (charts.riskFactors.get(factor) ?? 0) + 1)
  }

  const month = vulnerability.published?.slice(0, 7)
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    charts.trendByMonth.set(month, (charts.trendByMonth.get(month) ?? 0) + 1)
  }
}

function fillTrendGaps(trendByMonth: Map<string, number>) {
  const months = [...trendByMonth.keys()].sort()
  if (months.length === 0) return []

  const [startYear, startMonth] = months[0].split("-").map(Number)
  const [endYear, endMonth] = months.at(-1)!.split("-").map(Number)

  const result: { month: string; total: number }[] = []
  let year = startYear
  let month = startMonth

  while (year < endYear || (year === endYear && month <= endMonth)) {
    const key = `${year}-${String(month).padStart(2, "0")}`
    result.push({ month: key, total: trendByMonth.get(key) ?? 0 })
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
  }

  return result
}

function finalizeYearCharts(charts: MutableCharts): AnalyticsChartsByYearEntry {
  return {
    severity: { ...charts.severity },
    riskFactors: [...charts.riskFactors.entries()]
      .map(([factor, count]) => ({ factor, count }))
      .sort((a, b) => b.count - a.count),
  }
}

function finalizeCharts(
  charts: MutableCharts,
  allTime: MutableScope
): AnalyticsCharts {
  const { shared, variants } = allTime
  const totalFindings = variants.all.totalFindings

  return {
    severity: { ...charts.severity },
    riskFactors: [...charts.riskFactors.entries()]
      .map(([factor, count]) => ({ factor, count }))
      .sort((a, b) => b.count - a.count),
    trendByMonth: fillTrendGaps(charts.trendByMonth),
    triage: {
      manualNorisk: shared.manualNoRiskFindings,
      aiNorisk: shared.aiNoRiskFindings,
      untriaged:
        totalFindings -
        shared.manualNoRiskFindings -
        shared.aiNoRiskFindings,
    },
  }
}

function createMutableVariant(): MutableVariant {
  return {
    totalFindings: 0,
    uniqueCves: new Set(),
    criticalFindings: 0,
    highFindings: 0,
  }
}

function createMutableScope(): MutableScope {
  return {
    shared: {
      manualNoRiskFindings: 0,
      aiNoRiskFindings: 0,
      activeFindings: 0,
    },
    variants: Object.fromEntries(
      VARIANT_KEYS.map((key) => [key, createMutableVariant()])
    ) as Record<VariantKey, MutableVariant>,
  }
}

function finalizeVariant(variant: MutableVariant): VariantMetrics {
  return {
    totalFindings: variant.totalFindings,
    uniqueCves: variant.uniqueCves.size,
    criticalFindings: variant.criticalFindings,
    highFindings: variant.highFindings,
    criticalHighFindings: variant.criticalFindings + variant.highFindings,
  }
}

function finalizeScope(scope: MutableScope): KpiScope {
  const allTotal = scope.variants.all.totalFindings
  scope.shared.activeFindings =
    allTotal -
    scope.shared.manualNoRiskFindings -
    scope.shared.aiNoRiskFindings

  return {
    shared: { ...scope.shared },
    variants: Object.fromEntries(
      VARIANT_KEYS.map((key) => [key, finalizeVariant(scope.variants[key])])
    ) as KpiScope["variants"],
  }
}

function addFinding(
  variant: MutableVariant,
  vulnerability: RawVulnerability,
  includeManual: boolean,
  includeAi: boolean
) {
  const hiveStatus = vulnerability.hiveStatus
  const isManual = hiveStatus === HIVE_STATUS_MANUAL_NO_RISK
  const isAi = hiveStatus === HIVE_STATUS_AI_NO_RISK

  if (isManual && !includeManual) return
  if (isAi && !includeAi) return

  variant.totalFindings += 1

  if (vulnerability.cve) {
    variant.uniqueCves.add(vulnerability.cve)
  }

  const severity = vulnerability.severity?.toLowerCase()
  if (severity === "critical") {
    variant.criticalFindings += 1
  } else if (severity === "high") {
    variant.highFindings += 1
  }
}

function processFinding(
  scopes: MutableScope[],
  vulnerability: RawVulnerability
) {
  const hiveStatus = vulnerability.hiveStatus

  for (const scope of scopes) {
    if (hiveStatus === HIVE_STATUS_MANUAL_NO_RISK) {
      scope.shared.manualNoRiskFindings += 1
    }
    if (hiveStatus === HIVE_STATUS_AI_NO_RISK) {
      scope.shared.aiNoRiskFindings += 1
    }

    addFinding(scope.variants.all, vulnerability, true, true)
    addFinding(scope.variants.afterManualAnalysis, vulnerability, false, true)
    addFinding(scope.variants.afterAiAnalysis, vulnerability, true, false)
    addFinding(scope.variants.afterBoth, vulnerability, false, false)
  }
}

export function buildAnalyticsFromRawData(rawData: RawData): AnalyticsResponse {
  const allTime = createMutableScope()
  const byYear = new Map<string, MutableScope>()
  const charts = createMutableCharts()
  const chartsByYear = new Map<string, MutableCharts>()

  let images = 0
  let imagesWithVulns = 0
  let cleanImages = 0

  for (const group of Object.values(rawData.groups)) {
    for (const repo of Object.values(group.repos)) {
      for (const image of Object.values(repo.images)) {
        images += 1

        const vulnerabilities = image.vulnerabilities ?? []
        if (vulnerabilities.length === 0) {
          cleanImages += 1
        } else {
          imagesWithVulns += 1
        }

        for (const vulnerability of vulnerabilities) {
          addSeverityFromVulnerability(charts.severity, vulnerability)
          addChartFinding(charts, vulnerability)

          const year = vulnerability.published?.slice(0, 4)
          const scopes = [allTime]

          if (year && /^\d{4}$/.test(year)) {
            let yearScope = byYear.get(year)
            if (!yearScope) {
              yearScope = createMutableScope()
              byYear.set(year, yearScope)
            }
            scopes.push(yearScope)

            let yearCharts = chartsByYear.get(year)
            if (!yearCharts) {
              yearCharts = createMutableCharts()
              chartsByYear.set(year, yearCharts)
            }
            addSeverityFromVulnerability(yearCharts.severity, vulnerability)
            addChartFinding(yearCharts, vulnerability)
          }

          processFinding(scopes, vulnerability)
        }
      }
    }
  }

  const sortedYears = [...byYear.keys()].sort()

  return {
    generatedAt: new Date().toISOString(),
    inventory: {
      groups: Object.keys(rawData.groups).length,
      repos: Object.values(rawData.groups).reduce(
        (count, group) => count + Object.keys(group.repos).length,
        0
      ),
      images,
      imagesWithVulns,
      cleanImages,
    },
    kpis: {
      allTime: finalizeScope(allTime),
      byYear: Object.fromEntries(
        sortedYears.map((year) => [year, finalizeScope(byYear.get(year)!)]),
      ),
    },
    charts: finalizeCharts(charts, allTime),
    chartsByYear: Object.fromEntries(
      sortedYears.map((year) => [
        year,
        finalizeYearCharts(chartsByYear.get(year)!),
      ]),
    ),
  }
}
