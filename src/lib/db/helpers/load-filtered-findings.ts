import { buildFilteredCollection } from "@/lib/db/helpers/build-filtered-collection"
import type { FindingsSortTuple } from "@/lib/db/helpers/findings-sort-tuple"
import { getSortedIdsFromTuples } from "@/lib/db/helpers/sort-findings-by-critical-score"
import {
  hasActiveAnalysisExclusions,
  hasActiveFindingsFilters,
} from "@/lib/db/helpers/matches-findings-filters"
import { hasActiveSearchQuery } from "@/lib/db/helpers/matches-text-search"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
  type AnalysisExclusions,
  type FindingsFiltersValue,
} from "@/types/findings-filter"
import type { FindingsQueryParams } from "@/lib/db/findings"

export function isDefaultFindingsView({
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsQueryParams = {}): boolean {
  return (
    !hasActiveFindingsFilters(filters) &&
    !hasActiveSearchQuery(search) &&
    !hasActiveAnalysisExclusions(analysisExclusions)
  )
}

export async function loadFilteredSortTuples(
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions
): Promise<FindingsSortTuple[]> {
  const collection = buildFilteredCollection(filters, search, analysisExclusions)
  const records = await collection.toArray()

  return records.map((record) => ({
    id: record.id,
    criticalScore: record.criticalScore,
    published: record.published,
  }))
}

export async function getFindingsSortedIds({
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsQueryParams = {}): Promise<string[]> {
  const tuples = await loadFilteredSortTuples(filters, search, analysisExclusions)
  return getSortedIdsFromTuples(tuples)
}

export async function getFilteredFindingsCount({
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsQueryParams = {}): Promise<number> {
  const collection = buildFilteredCollection(filters, search, analysisExclusions)
  return collection.count()
}
