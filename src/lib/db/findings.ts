import { loadFindingsPage } from "@/lib/db/helpers/load-findings-page"
import {
  getFilteredFindingsCount,
  getFindingsSortedIds,
  isDefaultFindingsView,
} from "@/lib/db/helpers/load-filtered-findings"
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
  sortedIds?: string[]
}

export type FindingsPageResult = {
  records: VulnerabilityRecord[]
  totalRecords: number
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
  if (isDefaultFindingsView({ filters, search, analysisExclusions })) {
    return db.findings.count()
  }

  return getFilteredFindingsCount({ filters, search, analysisExclusions })
}

export { getFindingsSortedIds, isDefaultFindingsView }

export async function getFindingsPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
  sortedIds,
}: FindingsPageParams): Promise<FindingsPageResult> {
  return loadFindingsPage({
    page,
    pageSize,
    filters,
    search,
    analysisExclusions,
    sortedIds,
  })
}
