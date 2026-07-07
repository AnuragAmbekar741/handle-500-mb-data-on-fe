import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseAnalyticsPublishedFromSearchParams,
  serializeAnalyticsPublishedToSearchParams,
} from "@/lib/analytics-published-url"

export function useAnalyticsPublishedUrl(): [
  number | null,
  (next: number | null) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams()
  const publishedYear = parseAnalyticsPublishedFromSearchParams(searchParams)

  const setPublishedYear = useCallback(
    (next: number | null) => {
      setSearchParams(serializeAnalyticsPublishedToSearchParams(next), {
        replace: true,
      })
    },
    [setSearchParams],
  )

  return [publishedYear, setPublishedYear]
}
