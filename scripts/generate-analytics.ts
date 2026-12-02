import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type {
  AnalyticsCharts,
  AnalyticsChartsByYearEntry,
  AnalyticsResponse,
  KpiScope,
  VariantKey,
} from "../src/types/analytics/analytics"
import { buildAnalyticsFromRawData } from "./lib/analytics-from-raw-data"
import { assert, type RawData } from "./lib/flatten-vulnerabilities"

const VARIANT_KEYS: VariantKey[] = [
  "all",
  "afterManualAnalysis",
  "afterAiAnalysis",
  "afterBoth",
]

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
const inputPath = join(root, "../data/raw-data.json")
const outputPath = join(root, "../public/data/analytics/analytics.json")

const rawData = JSON.parse(readFileSync(inputPath, "utf8")) as RawData
const analytics = buildAnalyticsFromRawData(rawData)

validateAnalytics(analytics)

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(analytics, null, 2))

console.log(`Wrote ${outputPath}`)
console.log("Inventory:", analytics.inventory)
console.log("Years:", Object.keys(analytics.kpis.byYear).join(", "))
console.log("All-time shared:", analytics.kpis.allTime.shared)
console.log("All-time afterBoth:", analytics.kpis.allTime.variants.afterBoth)
console.log("Charts severity:", analytics.charts.severity)
console.log("Charts risk factors:", analytics.charts.riskFactors.length)
console.log("Charts trend months:", analytics.charts.trendByMonth.length)
console.log("Charts triage:", analytics.charts.triage)
console.log("Charts by year:", Object.keys(analytics.chartsByYear).length)
