import type {
  AnalysisExclusions,
  FilterCategoryId,
  FindingsFiltersValue,
  FixStatusFilter,
  KaiStatusFilter,
} from "@/types/findings-filter"
import { EMPTY_ANALYSIS_EXCLUSIONS } from "@/types/findings-filter"
import type { Owner, Severity } from "@/types/vulnerability/vulnerability"

const ARRAY_FILTER_PARAM_KEYS = [
  "severity",
  "kaiStatus",
  "riskFactors",
  "fixStatus",
  "owner",
  "packageType",
  "packageName",
] as const satisfies readonly FilterCategoryId[]

const VALID_SEVERITIES = new Set<Severity>([
  "critical",
  "high",
  "medium",
  "low",
])

const VALID_KAI_STATUS = new Set<KaiStatusFilter>([
  "manual-norisk",
  "ai-norisk",
  "untriaged",
])

const VALID_FIX_STATUS = new Set<FixStatusFilter>(["open", "fixed"])

const VALID_OWNERS = new Set<Owner>(["system", "user"])

const VALID_RISK_FACTORS = new Set([
  "Exploit exists - in the wild",
  "Exploit exists - POC",
  "Remote execution",
  "Attack vector: network",
  "Package in use",
  "Has fix",
  "Recent vulnerability",
  "High severity",
  "Attack complexity: low",
  "Remote code execution",
  "Privilege escalation",
  "Network exposure",
  "Dependency chain",
])

const VALID_PACKAGE_TYPES = new Set([
  "jar",
  "npm",
  "deb",
  "rpm",
  "go",
  "python",
  "gem",
])

function parseCommaSeparated(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

function parseSeverity(values: string[]): Severity[] {
  return values.filter((value): value is Severity =>
    VALID_SEVERITIES.has(value as Severity)
  )
}

function parseKaiStatus(values: string[]): KaiStatusFilter[] {
  return values.filter((value): value is KaiStatusFilter =>
    VALID_KAI_STATUS.has(value as KaiStatusFilter)
  )
}

function parseRiskFactors(values: string[]): string[] {
  return values.filter((value) => VALID_RISK_FACTORS.has(value))
}

function parseFixStatus(values: string[]): FixStatusFilter[] {
  return values.filter((value): value is FixStatusFilter =>
    VALID_FIX_STATUS.has(value as FixStatusFilter)
  )
}

function parseOwner(values: string[]): Owner[] {
  return values.filter((value): value is Owner =>
    VALID_OWNERS.has(value as Owner)
  )
}

function parsePackageType(values: string[]): string[] {
  return values.filter((value) => VALID_PACKAGE_TYPES.has(value))
}

function parsePackageName(values: string[]): string[] {
  return values.filter((value) => value.length > 0)
}

function parsePublished(value: string | null): number[] {
  if (!value) {
    return []
  }

  return parseCommaSeparated(value)
    .map((item) => Number(item))
    .filter((year) => !Number.isNaN(year) && /^\d{4}$/.test(String(year)))
}

export function parseFindingsFiltersFromSearchParams(
  params: URLSearchParams
): FindingsFiltersValue {
  const severity = parseSeverity(
    parseCommaSeparated(params.get("severity") ?? "")
  )
  const kaiStatus = parseKaiStatus(
    parseCommaSeparated(params.get("kaiStatus") ?? "")
  )
  const riskFactors = parseRiskFactors(
    parseCommaSeparated(params.get("riskFactors") ?? "")
  )
  const fixStatus = parseFixStatus(
    parseCommaSeparated(params.get("fixStatus") ?? "")
  )
  const owner = parseOwner(parseCommaSeparated(params.get("owner") ?? ""))
  const packageType = parsePackageType(
    parseCommaSeparated(params.get("packageType") ?? "")
  )
  const packageName = parsePackageName(
    parseCommaSeparated(params.get("packageName") ?? "")
  )
  const published = parsePublished(params.get("published"))

  return {
    severity,
    kaiStatus,
    riskFactors,
    fixStatus,
    owner,
    packageType,
    packageName,
    published,
  }
}

export function serializeFindingsFiltersToSearchParams(
  filters: FindingsFiltersValue
): URLSearchParams {
  const params = new URLSearchParams()

  for (const key of ARRAY_FILTER_PARAM_KEYS) {
    const values = filters[key]
    if (values.length > 0) {
      params.set(key, values.join(","))
    }
  }

  if (filters.published.length > 0) {
    params.set("published", filters.published.join(","))
  }

  return params
}

export function parseFindingsSearchFromSearchParams(
  params: URLSearchParams
): string {
  return (params.get("q") ?? "").trim()
}

function parseAnalysisFlag(value: string | null): boolean {
  return value === "1" || value === "true"
}

export function parseAnalysisExclusionsFromSearchParams(
  params: URLSearchParams
): AnalysisExclusions {
  return {
    excludeManual: parseAnalysisFlag(params.get("analysis")),
    excludeAi: parseAnalysisFlag(params.get("ai")),
  }
}

export function serializeAnalysisExclusionsToSearchParams(
  exclusions: AnalysisExclusions,
  params: URLSearchParams
): URLSearchParams {
  if (exclusions.excludeManual) {
    params.set("analysis", "1")
  }

  if (exclusions.excludeAi) {
    params.set("ai", "1")
  }

  return params
}

export type FindingsUrlState = {
  filters: FindingsFiltersValue
  search: string
  analysisExclusions: AnalysisExclusions
}

export function parseFindingsUrlState(
  params: URLSearchParams
): FindingsUrlState {
  return {
    filters: parseFindingsFiltersFromSearchParams(params),
    search: parseFindingsSearchFromSearchParams(params),
    analysisExclusions: parseAnalysisExclusionsFromSearchParams(params),
  }
}

export function serializeFindingsUrlState(
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS
): URLSearchParams {
  const params = serializeFindingsFiltersToSearchParams(filters)
  const trimmedSearch = search.trim()

  if (trimmedSearch.length > 0) {
    params.set("q", trimmedSearch)
  }

  serializeAnalysisExclusionsToSearchParams(analysisExclusions, params)

  return params
}

export function serializeFindingsUrlStateFromParts(
  state: FindingsUrlState
): URLSearchParams {
  return serializeFindingsUrlState(
    state.filters,
    state.search,
    state.analysisExclusions
  )
}
