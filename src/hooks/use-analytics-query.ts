import { useQuery } from "@tanstack/react-query"

import { getAnalytics } from "@/api/analytics"

export function useAnalyticsQuery() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: getAnalytics,
  })
}
