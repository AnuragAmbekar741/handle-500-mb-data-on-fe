export const MAX_COMPARE_CVES = 3
export const MIN_COMPARE_CVES = 2

const CVE_ID_PATTERN = /^CVE-\d{4}-\d+$/

export function isValidCveId(value: string): boolean {
  return CVE_ID_PATTERN.test(value)
}

export function parseCompareCvesParam(value: string | null): string[] {
  if (!value?.trim()) return []

  const seen = new Set<string>()
  const result: string[] = []

  for (const part of value.split(",")) {
    const cve = part.trim()
    if (!isValidCveId(cve) || seen.has(cve)) continue
    seen.add(cve)
    result.push(cve)
    if (result.length >= MAX_COMPARE_CVES) break
  }

  return result
}

export function parseCompareCvesFromSearchParams(
  searchParams: URLSearchParams,
): string[] {
  return parseCompareCvesParam(searchParams.get("cves"))
}

export function serializeCompareCves(cves: string[]): URLSearchParams {
  const params = new URLSearchParams()
  const normalized = parseCompareCvesParam(cves.join(","))

  if (normalized.length > 0) {
    params.set("cves", normalized.join(","))
  }

  return params
}
