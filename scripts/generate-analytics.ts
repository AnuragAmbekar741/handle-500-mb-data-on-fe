import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type {
  AnalyticsResponse,
  KpiScope,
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

function validateAnalytics(data: AnalyticsResponse) {
  const { inventory, kpis } = data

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

  for (const [year, scope] of Object.entries(kpis.byYear)) {
    validateScope(scope, `kpis.byYear.${year}`)
    assert(
      scope.variants.all.totalFindings <= kpis.allTime.variants.all.totalFindings,
      `kpis.byYear.${year}: year total must be <= allTime total`,
    )
  }
}

const root = dirname(fileURLToPath(import.meta.url))
const inputPath = join(root, "../data/kai-data.json")
const outputPath = join(root, "../public/data/analytics/analytics.json")

const kaiData = JSON.parse(readFileSync(inputPath, "utf8")) as KaiData

const allTime = createMutableScope()
const byYear = new Map<string, MutableScope>()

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
        const year = vulnerability.published?.slice(0, 4)
        const scopes = [allTime]

        if (year && /^\d{4}$/.test(year)) {
          let yearScope = byYear.get(year)
          if (!yearScope) {
            yearScope = createMutableScope()
            byYear.set(year, yearScope)
          }
          scopes.push(yearScope)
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
}

validateAnalytics(analytics)

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(analytics, null, 2))

console.log(`Wrote ${outputPath}`)
console.log("Inventory:", analytics.inventory)
console.log("Years:", sortedYears.join(", "))
console.log("All-time shared:", analytics.kpis.allTime.shared)
console.log("All-time afterBoth:", analytics.kpis.allTime.variants.afterBoth)
