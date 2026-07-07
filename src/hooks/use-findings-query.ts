import { useQuery } from "@tanstack/react-query"

import { getFindingsPage } from "@/lib/db/findings"
import type { FindingsFiltersValue } from "@/types/findings-filter"

export function useFindingsQuery(
  page: number,
  pageSize: number,
  filters: FindingsFiltersValue,
  search: string,
  enabled = true
) {
  return useQuery({
    queryKey: ["findings", "page", page, pageSize, filters, search],
    queryFn: () => getFindingsPage({ page, pageSize, filters, search }),
    enabled,
    staleTime: 0,
  })
}
