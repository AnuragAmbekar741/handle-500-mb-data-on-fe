import { loadSortedFindingsForPage } from "@/lib/db/helpers/load-sorted-findings-page"
import { buildFilteredCollection } from "@/lib/db/helpers/build-filtered-collection"
import {
  hasActiveAnalysisExclusions,
  hasActiveFindingsFilters,
} from "@/lib/db/helpers/matches-findings-filters"
import { hasActiveSearchQuery } from "@/lib/db/helpers/matches-text-search"
import { db } from "@/lib/db/schema"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
  type AnalysisExclusions,
  type FindingsFiltersValue,
} from "@/types/findings-filter"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export type FindingsQueryParams = {
  filters?: FindingsFiltersValue
  search?: string
  analysisExclusions?: AnalysisExclusions
}

export type FindingsPageParams = FindingsQueryParams & {
  page: number
  pageSize: number
}

export type FindingsPageResult = {
  records: VulnerabilityRecord[]
  totalRecords: number
  scoredCount: number
  isApproximate: boolean
  criticalRecordIds: string[]
}

export async function getFindingsCount(): Promise<number> {
  return db.findings.count()
}

export async function getFindingsFilteredCount({
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsQueryParams = {}): Promise<number> {
  if (
    !hasActiveFindingsFilters(filters) &&
    !hasActiveSearchQuery(search) &&
    !hasActiveAnalysisExclusions(analysisExclusions)
  ) {
    return db.findings.count()
  }

  const collection = buildFilteredCollection(
    filters,
    search,
    analysisExclusions
  )
  return collection.count()
}

export async function getFindingsPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsPageParams): Promise<FindingsPageResult> {
  return loadSortedFindingsForPage({
    page,
    pageSize,
    filters,
    search,
    analysisExclusions,
  })
}
