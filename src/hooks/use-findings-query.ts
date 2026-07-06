import { useQuery } from "@tanstack/react-query"

import { getFindingsPage } from "@/lib/db/findings"

export function useFindingsQuery(
  page: number,
  pageSize: number,
  enabled = true
) {
  return useQuery({
    queryKey: ["findings", "page", page, pageSize],
    queryFn: () => getFindingsPage({ page, pageSize }),
    enabled,
    staleTime: 0,
    placeholderData: (previousData) => previousData,
  })
}
