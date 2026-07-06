import type { AnalyticsResponse } from "@/types/analytics/analytics"
import { fetchApi } from "@/lib/fetch"

export function getAnalytics(): Promise<AnalyticsResponse> {
  return fetchApi("/data/analytics/analytics.json")
}
