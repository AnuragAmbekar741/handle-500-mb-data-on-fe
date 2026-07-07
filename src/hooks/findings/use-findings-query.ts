import { useQuery } from "@tanstack/react-query"

import {
  getFindingsPage,
  getFindingsSortedIds,
  isDefaultFindingsView,
} from "@/lib/db/findings"
import type {
  AnalysisExclusions,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import { EMPTY_ANALYSIS_EXCLUSIONS } from "@/types/findings-filter"

export function useFindingsQuery(
  page: number,
  pageSize: number,
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions = EMPTY_ANALYSIS_EXCLUSIONS,
  enabled = true
) {
  const isDefaultView = isDefaultFindingsView({
    filters,
    search,
    analysisExclusions,
  })

  const sortedIdsQuery = useQuery({
    queryKey: ["findings", "sortedIds", filters, search, analysisExclusions],
    queryFn: () =>
      getFindingsSortedIds({ filters, search, analysisExclusions }),
    enabled: enabled && !isDefaultView,
    staleTime: Infinity,
  })

  const pageQuery = useQuery({
    queryKey: [
      "findings",
      "page",
      page,
      pageSize,
      filters,
      search,
      analysisExclusions,
      isDefaultView ? "default" : sortedIdsQuery.data,
    ],
    queryFn: () =>
      getFindingsPage({
        page,
        pageSize,
        filters,
        search,
        analysisExclusions,
        sortedIds: sortedIdsQuery.data,
      }),
    enabled: enabled && (isDefaultView || sortedIdsQuery.isSuccess),
    staleTime: 0,
  })

  return {
    data: pageQuery.data,
    isLoading: sortedIdsQuery.isLoading || pageQuery.isLoading,
    isFetching: sortedIdsQuery.isFetching || pageQuery.isFetching,
    error: sortedIdsQuery.error ?? pageQuery.error,
  }
}
