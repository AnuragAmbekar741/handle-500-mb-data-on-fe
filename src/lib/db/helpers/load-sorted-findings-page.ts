import { SCORE_CAP } from "@/lib/findings/critical-score-thresholds"
import { buildFilteredCollection } from "@/lib/db/helpers/build-filtered-collection"
import {
  getCriticalRecordIdsOnPage,
  getSortedRecordIds,
} from "@/lib/db/helpers/sort-findings-by-critical-score"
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
import type { FindingsQueryParams } from "@/lib/db/findings"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

async function getFilteredCount(
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions
): Promise<number> {
  if (
    !hasActiveFindingsFilters(filters) &&
    !hasActiveSearchQuery(search) &&
    !hasActiveAnalysisExclusions(analysisExclusions)
  ) {
    return db.findings.count()
  }

  const collection = buildFilteredCollection(filters, search, analysisExclusions)
  return collection.count()
}

async function loadCappedFilteredRecords(
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions
): Promise<VulnerabilityRecord[]> {
  if (
    !hasActiveFindingsFilters(filters) &&
    !hasActiveSearchQuery(search) &&
    !hasActiveAnalysisExclusions(analysisExclusions)
  ) {
    return db.findings
      .orderBy("published")
      .reverse()
      .limit(SCORE_CAP)
      .toArray()
  }

  const collection = buildFilteredCollection(filters, search, analysisExclusions)
  const sorted = await collection.sortBy("published")
  return sorted.reverse().slice(0, SCORE_CAP)
}

export async function getFindingsRecordsByIds(
  ids: string[]
): Promise<VulnerabilityRecord[]> {
  if (ids.length === 0) {
    return []
  }

  const records = await db.findings.bulkGet(ids)
  const recordById = new Map(
    records
      .filter((record): record is VulnerabilityRecord => record !== undefined)
      .map((record) => [record.id, record])
  )

  return ids
    .map((id) => recordById.get(id))
    .filter((record): record is VulnerabilityRecord => record !== undefined)
}

export async function loadSortedFindingsForPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
  search = "",
  analysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
}: FindingsQueryParams & { page: number; pageSize: number }): Promise<{
  records: VulnerabilityRecord[]
  totalRecords: number
  scoredCount: number
  isApproximate: boolean
  criticalRecordIds: string[]
}> {
  const offset = (page - 1) * pageSize
  const [cappedRecords, totalRecords] = await Promise.all([
    loadCappedFilteredRecords(filters, search, analysisExclusions),
    getFilteredCount(filters, search, analysisExclusions),
  ])

  const scoredCount = cappedRecords.length
  const isApproximate = totalRecords > SCORE_CAP
  const sortedIds = getSortedRecordIds(cappedRecords)
  const pageIds = sortedIds.slice(offset, offset + pageSize)
  const records = await getFindingsRecordsByIds(pageIds)

  return {
    records,
    totalRecords,
    scoredCount,
    isApproximate,
    criticalRecordIds: getCriticalRecordIdsOnPage(records),
  }
}
