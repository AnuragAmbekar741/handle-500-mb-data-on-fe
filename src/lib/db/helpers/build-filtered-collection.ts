import {
  mapKaiStatusFilterToDb,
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
import type { KaiStatus } from "@/types/vulnerability/vulnerability"

function getIndexedKaiStatusValues(
  filters: FindingsFiltersValue
): KaiStatus[] {
  return filters.kaiStatus
    .filter((value) => value !== "untriaged")
    .map((value) => mapKaiStatusFilterToDb(value))
    .filter((value): value is KaiStatus => value !== undefined)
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
    const indexedKaiStatuses = getIndexedKaiStatusValues(filters)
    if (indexedKaiStatuses.length > 0) {
      collection = db.findings.where("kaiStatus").anyOf(indexedKaiStatuses)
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
