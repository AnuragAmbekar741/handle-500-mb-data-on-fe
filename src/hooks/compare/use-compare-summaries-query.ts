import { useQueries } from "@tanstack/react-query"

import { getCveSummary } from "@/api/cve-summary"
import { MIN_COMPARE_CVES } from "@/lib/compare/compare-url"
import type { CveSummary } from "@/types/vulnerability/vulnerability"

export function useCompareSummariesQuery(cveIds: string[]) {
  const enabled = cveIds.length > 0

  const queries = useQueries({
    queries: cveIds.map((cveId) => ({
      queryKey: ["cve-summary", cveId],
      queryFn: () => getCveSummary(cveId),
      enabled,
      staleTime: Infinity,
    })),
  })

  const isLoading = enabled && queries.some((query) => query.isLoading)
  const isError = enabled && queries.some((query) => query.isError)
  const isReady =
    enabled &&
    cveIds.length >= MIN_COMPARE_CVES &&
    queries.length > 0 &&
    queries.every((query) => query.isSuccess && query.data !== undefined)

  const data: CveSummary[] | undefined = isReady
    ? queries.map((query) => query.data!)
    : undefined

  const chipSummaries = queries.map((query, index) => ({
    cveId: cveIds[index]!,
    summary: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  }))

  return { data, isLoading, isError, isReady, queries, chipSummaries }
}
