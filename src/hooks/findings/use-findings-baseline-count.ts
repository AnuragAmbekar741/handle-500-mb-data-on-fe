import { useQuery } from "@tanstack/react-query"

import { getFindingsFilteredCount } from "@/lib/db/findings"
import type {
  AnalysisExclusions,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import { EMPTY_ANALYSIS_EXCLUSIONS } from "@/types/findings-filter"

export function useFindingsBaselineCount(
  filters: FindingsFiltersValue,
  search: string,
  enabled = true
) {
  return useQuery({
    queryKey: ["findings", "baseline-count", filters, search],
    queryFn: () =>
      getFindingsFilteredCount({
        filters,
        search,
        analysisExclusions: EMPTY_ANALYSIS_EXCLUSIONS,
      }),
    enabled,
    staleTime: 0,
  })
}

export function useFindingsFilteredCount(
  filters: FindingsFiltersValue,
  search: string,
  analysisExclusions: AnalysisExclusions,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "findings",
      "filtered-count",
      filters,
      search,
      analysisExclusions,
    ],
    queryFn: () =>
      getFindingsFilteredCount({ filters, search, analysisExclusions }),
    enabled,
    staleTime: 0,
  })
}
