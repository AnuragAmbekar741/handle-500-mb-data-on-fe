import { db } from "@/lib/db/schema"

const DEFAULT_LIMIT = 50

export async function searchPackageNames(
  query: string,
  limit = DEFAULT_LIMIT
): Promise<string[]> {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length < 2) {
    return []
  }

  const matches = new Set<string>()

  await db.findings.each((record) => {
    if (matches.size >= limit) {
      return false
    }

    if (record.packageName.toLowerCase().includes(normalizedQuery)) {
      matches.add(record.packageName)
    }

    return undefined
  })

  return [...matches].sort((a, b) => a.localeCompare(b))
}
