import { getCriticalRecordIdsOnPage } from "@/lib/db/helpers/sort-findings-by-critical-score"
import { getFindingsRecordsByIds } from "@/lib/db/helpers/load-default-findings-page"
import {
  getFilteredFindingsCount,
  isDefaultFindingsView,
} from "@/lib/db/helpers/load-filtered-findings"
import { loadDefaultFindingsPage } from "@/lib/db/helpers/load-default-findings-page"
import {
  EMPTY_ANALYSIS_EXCLUSIONS,
  EMPTY_FINDINGS_FILTERS,
} from "@/types/findings-filter"
import type { FindingsQueryParams } from "@/lib/db/findings"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export async function loadFilteredFindingsPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
  sortedIds,
}: FindingsQueryParams & {
  page: number
  pageSize: number
  sortedIds: string[]
}): Promise<{
  records: VulnerabilityRecord[]
  totalRecords: number
  criticalRecordIds: string[]
}> {
  const offset = (page - 1) * pageSize
  const pageIds = sortedIds.slice(offset, offset + pageSize)
  const [records, totalRecords] = await Promise.all([
    getFindingsRecordsByIds(pageIds),
    getFilteredFindingsCount({ filters, search, analysisExclusions }),
  ])

  return {
    records,
    totalRecords,
    criticalRecordIds: getCriticalRecordIdsOnPage(records),
  }
}

export async function loadFindingsPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
  sortedIds,
}: FindingsQueryParams & {
  page: number
  pageSize: number
  sortedIds?: string[]
}): Promise<{
  records: VulnerabilityRecord[]
  totalRecords: number
  criticalRecordIds: string[]
}> {
  if (isDefaultFindingsView({ filters, search, analysisExclusions })) {
    return loadDefaultFindingsPage({ page, pageSize })
  }

  if (!sortedIds) {
    throw new Error("sortedIds required for filtered findings view")
  }

  return loadFilteredFindingsPage({
    page,
    pageSize,
    filters,
    search,
    analysisExclusions,
    sortedIds,
  })
}
