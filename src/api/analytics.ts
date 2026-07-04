import type { AnalyticsResponse } from "@/types/analytics/analytics"
import { fetcher } from "@/lib/fetcher"

export function getAnalytics(): Promise<AnalyticsResponse> {
  return fetcher("/data/analytics/analytics.json")
}
