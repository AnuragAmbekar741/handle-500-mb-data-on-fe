import { useQuery } from "@tanstack/react-query"

import { getFindingsPage } from "@/lib/db/findings"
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
  return useQuery({
    queryKey: [
      "findings",
      "page",
      page,
      pageSize,
      filters,
      search,
      analysisExclusions,
    ],
    queryFn: () =>
      getFindingsPage({
        page,
        pageSize,
        filters,
        search,
        analysisExclusions,
      }),
    enabled,
    staleTime: 0,
  })
}
