import { useQuery } from "@tanstack/react-query"

import { getFindingsPage } from "@/lib/db/findings"
import type { FindingsFiltersValue } from "@/types/findings-filter"

export function useFindingsQuery(
  page: number,
  pageSize: number,
  filters: FindingsFiltersValue,
  enabled = true
) {
  return useQuery({
    queryKey: ["findings", "page", page, pageSize, filters],
    queryFn: () => getFindingsPage({ page, pageSize, filters }),
    enabled,
    staleTime: 0,
  })
}
