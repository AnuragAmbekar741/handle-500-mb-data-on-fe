import { useQuery } from "@tanstack/react-query"

import { searchPackageNames } from "@/lib/db/helpers/search-package-names"

export function usePackageNameSearch(query: string) {
  const normalizedQuery = query.trim()

  return useQuery({
    queryKey: ["findings", "filter-options", "packageName", normalizedQuery],
    queryFn: () => searchPackageNames(normalizedQuery),
    enabled: normalizedQuery.length >= 2,
    staleTime: 30_000,
  })
}
