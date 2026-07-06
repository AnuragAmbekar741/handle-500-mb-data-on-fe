import { buildFilteredCollection } from "@/lib/db/helpers/build-filtered-collection"
import { hasActiveFindingsFilters } from "@/lib/db/helpers/matches-findings-filters"
import { db } from "@/lib/db/schema"
import {
  EMPTY_FINDINGS_FILTERS,
  type FindingsFiltersValue,
} from "@/types/findings-filter"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export type FindingsPageParams = {
  page: number
  pageSize: number
  filters?: FindingsFiltersValue
}

export type FindingsPageResult = {
  records: VulnerabilityRecord[]
  totalRecords: number
}

export async function getFindingsCount(): Promise<number> {
  return db.findings.count()
}

export async function getFindingsPage({
  page,
  pageSize,
  filters = EMPTY_FINDINGS_FILTERS,
}: FindingsPageParams): Promise<FindingsPageResult> {
  const offset = (page - 1) * pageSize

  if (!hasActiveFindingsFilters(filters)) {
    const [records, totalRecords] = await Promise.all([
      db.findings
        .orderBy("published")
        .reverse()
        .offset(offset)
        .limit(pageSize)
        .toArray(),
      db.findings.count(),
    ])

    return { records, totalRecords }
  }

  const collection = buildFilteredCollection(filters)
  const [sorted, totalRecords] = await Promise.all([
    collection.sortBy("published"),
    collection.count(),
  ])
  const records = sorted.reverse().slice(offset, offset + pageSize)

  return { records, totalRecords }
}
