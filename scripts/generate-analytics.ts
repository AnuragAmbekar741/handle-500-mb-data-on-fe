import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type {
  AnalyticsCharts,
  AnalyticsChartsByYearEntry,
  AnalyticsResponse,
  KpiScope,
  SeverityCounts,
  VariantMetrics,
  VariantKey,
} from "../src/types/analytics/analytics"

const MANUAL_NO_RISK = "invalid - norisk"
const AI_NO_RISK = "ai-invalid-norisk"

const VARIANT_KEYS: VariantKey[] = [
  "all",
  "afterManualAnalysis",
  "afterAiAnalysis",
  "afterBoth",
]

type ImageMetadata = {
  totalVulns?: number
  criticalVulns?: number
  highVulns?: number
  mediumVulns?: number
  lowVulns?: number
}

type KaiData = {
  groups: Record<
    string,
    {
      repos: Record<
        string,
        {
          images: Record<
            string,
            {
              metadata?: ImageMetadata
              vulnerabilities?: Vulnerability[]
            }
          >
        }
      >
    }
  >
}

type Vulnerability = {
  cve?: string
  severity?: string
  published?: string
  kaiStatus?: string
  riskFactors?: Record<string, object>
}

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
  vulnerability: Vulnerability,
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

function addChartFinding(charts: MutableCharts, vulnerability: Vulnerability) {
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
  allTime: MutableScope,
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
      VARIANT_KEYS.map((key) => [key, createMutableVariant()]),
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
      VARIANT_KEYS.map((key) => [key, finalizeVariant(scope.variants[key])]),
    ) as KpiScope["variants"],
  }
}

function addFinding(
  variant: MutableVariant,
  vulnerability: Vulnerability,
  includeManual: boolean,
  includeAi: boolean,
) {
  const kaiStatus = vulnerability.kaiStatus
  const isManual = kaiStatus === MANUAL_NO_RISK
  const isAi = kaiStatus === AI_NO_RISK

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
  vulnerability: Vulnerability,
) {
  const kaiStatus = vulnerability.kaiStatus

  for (const scope of scopes) {
    if (kaiStatus === MANUAL_NO_RISK) {
      scope.shared.manualNoRiskFindings += 1
    }
    if (kaiStatus === AI_NO_RISK) {
      scope.shared.aiNoRiskFindings += 1
    }

    addFinding(scope.variants.all, vulnerability, true, true)
    addFinding(scope.variants.afterManualAnalysis, vulnerability, false, true)
    addFinding(scope.variants.afterAiAnalysis, vulnerability, true, false)
    addFinding(scope.variants.afterBoth, vulnerability, false, false)
  }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Validation failed: ${message}`)
  }
}

function assertNonNegative(value: number, label: string) {
  assert(value >= 0, `${label} must be >= 0 (got ${value})`)
}

function validateScope(scope: KpiScope, label: string) {
  const { shared, variants } = scope

  assertNonNegative(shared.manualNoRiskFindings, `${label}.shared.manualNoRiskFindings`)
  assertNonNegative(shared.aiNoRiskFindings, `${label}.shared.aiNoRiskFindings`)
  assertNonNegative(shared.activeFindings, `${label}.shared.activeFindings`)

  assert(
    shared.activeFindings === variants.afterBoth.totalFindings,
    `${label}: shared.activeFindings must equal variants.afterBoth.totalFindings`,
  )

  assert(
    shared.activeFindings ===
      variants.all.totalFindings -
        shared.manualNoRiskFindings -
        shared.aiNoRiskFindings,
    `${label}: shared.activeFindings must equal all.total - manual - ai`,
  )

  for (const key of VARIANT_KEYS) {
    const variant = variants[key]
    assertNonNegative(variant.totalFindings, `${label}.variants.${key}.totalFindings`)
    assertNonNegative(variant.uniqueCves, `${label}.variants.${key}.uniqueCves`)
    assertNonNegative(variant.criticalFindings, `${label}.variants.${key}.criticalFindings`)
    assertNonNegative(variant.highFindings, `${label}.variants.${key}.highFindings`)
    assertNonNegative(
      variant.criticalHighFindings,
      `${label}.variants.${key}.criticalHighFindings`,
    )

    assert(
      variant.criticalHighFindings ===
        variant.criticalFindings + variant.highFindings,
      `${label}.variants.${key}: criticalHighFindings must equal critical + high`,
    )
  }
}

function validateCharts(charts: AnalyticsCharts, allTime: KpiScope) {
  const { severity, riskFactors, trendByMonth, triage } = charts
  const totalFindings = allTime.variants.all.totalFindings

  const severitySum =
    severity.critical + severity.high + severity.medium + severity.low
  assert(
    severitySum === totalFindings,
    `charts.severity sum must equal all.totalFindings (got ${severitySum} vs ${totalFindings})`,
  )

  assert(
    severity.critical === allTime.variants.all.criticalFindings,
    "charts.severity.critical must match variants.all.criticalFindings",
  )
  assert(
    severity.high === allTime.variants.all.highFindings,
    "charts.severity.high must match variants.all.highFindings",
  )

  const trendSum = trendByMonth.reduce((sum, point) => sum + point.total, 0)
  assert(
    trendSum === totalFindings,
    `charts.trendByMonth sum must equal all.totalFindings (got ${trendSum} vs ${totalFindings})`,
  )

  const triageSum = triage.manualNorisk + triage.aiNorisk + triage.untriaged
  assert(
    triageSum === totalFindings,
    `charts.triage sum must equal all.totalFindings (got ${triageSum} vs ${totalFindings})`,
  )

  assert(
    triage.manualNorisk === allTime.shared.manualNoRiskFindings,
    "charts.triage.manualNorisk must match shared.manualNoRiskFindings",
  )
  assert(
    triage.aiNorisk === allTime.shared.aiNoRiskFindings,
    "charts.triage.aiNorisk must match shared.aiNoRiskFindings",
  )

  assert(riskFactors.length > 0, "charts.riskFactors must not be empty")
  assert(trendByMonth.length > 0, "charts.trendByMonth must not be empty")
}

function validateYearCharts(
  entry: AnalyticsChartsByYearEntry,
  scope: KpiScope,
  label: string,
) {
  const { severity } = entry
  const totalFindings = scope.variants.all.totalFindings

  const severitySum =
    severity.critical + severity.high + severity.medium + severity.low
  assert(
    severitySum === totalFindings,
    `${label}.severity sum must equal variants.all.totalFindings (got ${severitySum} vs ${totalFindings})`,
  )

  assert(
    severity.critical === scope.variants.all.criticalFindings,
    `${label}.severity.critical must match variants.all.criticalFindings`,
  )
  assert(
    severity.high === scope.variants.all.highFindings,
    `${label}.severity.high must match variants.all.highFindings`,
  )
}

function validateAnalytics(data: AnalyticsResponse) {
  const { inventory, kpis, charts, chartsByYear } = data

  assertNonNegative(inventory.groups, "inventory.groups")
  assertNonNegative(inventory.repos, "inventory.repos")
  assertNonNegative(inventory.images, "inventory.images")
  assertNonNegative(inventory.imagesWithVulns, "inventory.imagesWithVulns")
  assertNonNegative(inventory.cleanImages, "inventory.cleanImages")

  assert(
    inventory.cleanImages + inventory.imagesWithVulns === inventory.images,
    "inventory: cleanImages + imagesWithVulns must equal images",
  )

  validateScope(kpis.allTime, "kpis.allTime")
  validateCharts(charts, kpis.allTime)

  for (const [year, scope] of Object.entries(kpis.byYear)) {
    validateScope(scope, `kpis.byYear.${year}`)
    assert(
      scope.variants.all.totalFindings <= kpis.allTime.variants.all.totalFindings,
      `kpis.byYear.${year}: year total must be <= allTime total`,
    )
    validateYearCharts(chartsByYear[year], scope, `chartsByYear.${year}`)
  }
}

const root = dirname(fileURLToPath(import.meta.url))
const inputPath = join(root, "../data/kai-data.json")
const outputPath = join(root, "../public/data/analytics/analytics.json")

const kaiData = JSON.parse(readFileSync(inputPath, "utf8")) as KaiData

const allTime = createMutableScope()
const byYear = new Map<string, MutableScope>()
const charts = createMutableCharts()
const chartsByYear = new Map<string, MutableCharts>()

let images = 0
let imagesWithVulns = 0
let cleanImages = 0

for (const group of Object.values(kaiData.groups)) {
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

const analytics: AnalyticsResponse = {
  generatedAt: new Date().toISOString(),
  inventory: {
    groups: Object.keys(kaiData.groups).length,
    repos: Object.values(kaiData.groups).reduce(
      (count, group) => count + Object.keys(group.repos).length,
      0,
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

validateAnalytics(analytics)

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(analytics, null, 2))

console.log(`Wrote ${outputPath}`)
console.log("Inventory:", analytics.inventory)
console.log("Years:", sortedYears.join(", "))
console.log("All-time shared:", analytics.kpis.allTime.shared)
console.log("All-time afterBoth:", analytics.kpis.allTime.variants.afterBoth)
console.log("Charts severity:", analytics.charts.severity)
console.log("Charts risk factors:", analytics.charts.riskFactors.length)
console.log("Charts trend months:", analytics.charts.trendByMonth.length)
console.log("Charts triage:", analytics.charts.triage)
console.log("Charts by year:", Object.keys(analytics.chartsByYear).length)
