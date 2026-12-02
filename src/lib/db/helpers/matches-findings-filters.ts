import type {
  AnalysisExclusions,
  FindingsFiltersValue,
  HiveStatusFilter,
} from "@/types/findings-filter"
import {
  HIVE_STATUS_AI_NO_RISK,
  HIVE_STATUS_MANUAL_NO_RISK,
  type HiveStatus,
} from "@/types/vulnerability/hive-status"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export function hasActiveFindingsFilters(
  filters: FindingsFiltersValue
): boolean {
  return (
    filters.severity.length > 0 ||
    filters.hiveStatus.length > 0 ||
    filters.riskFactors.length > 0 ||
    filters.fixStatus.length > 0 ||
    filters.owner.length > 0 ||
    filters.packageType.length > 0 ||
    filters.packageName.length > 0 ||
    filters.published.length > 0
  )
}

export function hasActiveAnalysisExclusions(
  exclusions: AnalysisExclusions
): boolean {
  return exclusions.excludeManual || exclusions.excludeAi
}

export function matchesAnalysisExclusions(
  record: VulnerabilityRecord,
  exclusions: AnalysisExclusions
): boolean {
  if (exclusions.excludeManual && record.hiveStatus === HIVE_STATUS_MANUAL_NO_RISK) {
    return false
  }

  if (exclusions.excludeAi && record.hiveStatus === HIVE_STATUS_AI_NO_RISK) {
    return false
  }

  return true
}

export function mapHiveStatusFilterToDb(
  value: HiveStatusFilter
): HiveStatus | undefined {
  switch (value) {
    case "manual-norisk":
      return HIVE_STATUS_MANUAL_NO_RISK
    case "ai-norisk":
      return HIVE_STATUS_AI_NO_RISK
    case "untriaged":
      return undefined
  }
}

function matchesSeverity(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["severity"]
): boolean {
  if (selected.length === 0) return true
  return selected.includes(record.severity)
}

function matchesHiveStatus(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["hiveStatus"]
): boolean {
  if (selected.length === 0) return true

  return selected.some((filter) => {
    if (filter === "untriaged") {
      return record.hiveStatus === undefined
    }

    return record.hiveStatus === mapHiveStatusFilterToDb(filter)
  })
}

function matchesRiskFactors(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["riskFactors"]
): boolean {
  if (selected.length === 0) return true
  return selected.some((factor) => record.riskFactors.includes(factor))
}

function matchesFixStatus(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["fixStatus"]
): boolean {
  if (selected.length === 0) return true

  const isFixed = Boolean(record.fixDate)
  return selected.some((status) => (status === "fixed" ? isFixed : !isFixed))
}

function matchesOwner(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["owner"]
): boolean {
  if (selected.length === 0) return true
  return selected.includes(record.owner)
}

function matchesPackageType(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["packageType"]
): boolean {
  if (selected.length === 0) return true
  return selected.includes(record.packageType)
}

function matchesPackageName(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["packageName"]
): boolean {
  if (selected.length === 0) return true
  return selected.includes(record.packageName)
}

function matchesPublished(
  record: VulnerabilityRecord,
  selected: FindingsFiltersValue["published"]
): boolean {
  if (selected.length === 0) return true

  const recordYear = Number(record.published.slice(0, 4))
  return selected.includes(recordYear)
}

export function matchesFindingsFilters(
  record: VulnerabilityRecord,
  filters: FindingsFiltersValue
): boolean {
  return (
    matchesSeverity(record, filters.severity) &&
    matchesHiveStatus(record, filters.hiveStatus) &&
    matchesRiskFactors(record, filters.riskFactors) &&
    matchesFixStatus(record, filters.fixStatus) &&
    matchesOwner(record, filters.owner) &&
    matchesPackageType(record, filters.packageType) &&
    matchesPackageName(record, filters.packageName) &&
    matchesPublished(record, filters.published)
  )
}
