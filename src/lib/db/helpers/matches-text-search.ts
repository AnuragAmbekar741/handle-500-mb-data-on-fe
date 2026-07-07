import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export const MIN_SEARCH_LENGTH = 2

export function hasActiveSearchQuery(query: string): boolean {
  return query.trim().length >= MIN_SEARCH_LENGTH
}

export function matchesTextSearch(
  record: VulnerabilityRecord,
  query: string
): boolean {
  if (!hasActiveSearchQuery(query)) {
    return true
  }

  const normalizedQuery = query.trim().toLowerCase()

  return (
    record.cve.toLowerCase().includes(normalizedQuery) ||
    record.packageName.toLowerCase().includes(normalizedQuery) ||
    record.imageName.toLowerCase().includes(normalizedQuery)
  )
}
