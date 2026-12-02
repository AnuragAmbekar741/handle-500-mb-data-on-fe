import {
  mapHiveStatusFilterToDb,
  matchesAnalysisExclusions,
  matchesFindingsFilters,
} from "@/lib/db/helpers/matches-findings-filters"
import { matchesTextSearch } from "@/lib/db/helpers/matches-text-search"
import { db } from "@/lib/db/schema"
import type {
  AnalysisExclusions,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import { EMPTY_ANALYSIS_EXCLUSIONS } from "@/types/findings-filter"
import type { HiveStatus } from "@/types/vulnerability/vulnerability"

function getIndexedHiveStatusValues(
  filters: FindingsFiltersValue
): HiveStatus[] {
  return filters.hiveStatus
    .filter((value) => value !== "untriaged")
    .map((value) => mapHiveStatusFilterToDb(value))
    .filter((value): value is HiveStatus => value !== undefined)
}

export function buildFilteredCollection(
  filters: FindingsFiltersValue,
  search = "",
  analysisExclusions: AnalysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS
) {
  let collection

  if (filters.packageName.length > 0) {
    collection = db.findings.where("packageName").anyOf(filters.packageName)
  } else if (filters.severity.length > 0) {
    collection = db.findings.where("severity").anyOf(filters.severity)
  } else if (filters.owner.length > 0) {
    collection = db.findings.where("owner").anyOf(filters.owner)
  } else if (filters.packageType.length > 0) {
    collection = db.findings.where("packageType").anyOf(filters.packageType)
  } else if (filters.riskFactors.length > 0) {
    collection = db.findings.where("riskFactors").anyOf(filters.riskFactors)
  } else {
    const indexedHiveStatuses = getIndexedHiveStatusValues(filters)
    if (indexedHiveStatuses.length > 0) {
      collection = db.findings.where("hiveStatus").anyOf(indexedHiveStatuses)
    } else {
      collection = db.findings.toCollection()
    }
  }

  return collection.filter(
    (record) =>
      matchesFindingsFilters(record, filters) &&
      matchesAnalysisExclusions(record, analysisExclusions) &&
      matchesTextSearch(record, search)
  )
}
