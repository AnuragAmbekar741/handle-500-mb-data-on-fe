import { db } from "@/lib/db/schema"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export type FindingsPageParams = {
  page: number
  pageSize: number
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
}: FindingsPageParams): Promise<FindingsPageResult> {
  const offset = (page - 1) * pageSize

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
