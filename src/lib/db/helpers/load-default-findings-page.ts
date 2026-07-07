import { getCriticalRecordIdsOnPage } from "@/lib/db/helpers/sort-findings-by-critical-score"
import { db } from "@/lib/db/schema"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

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

export async function loadDefaultFindingsPage({
  page,
  pageSize,
}: {
  page: number
  pageSize: number
}): Promise<{
  records: VulnerabilityRecord[]
  totalRecords: number
  criticalRecordIds: string[]
}> {
  const offset = (page - 1) * pageSize
  const [records, totalRecords] = await Promise.all([
    db.findings.orderBy("displayOrder").offset(offset).limit(pageSize).toArray(),
    db.findings.count(),
  ])

  return {
    records,
    totalRecords,
    criticalRecordIds: getCriticalRecordIdsOnPage(records),
  }
}
