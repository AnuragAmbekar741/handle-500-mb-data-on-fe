import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseCompareCvesFromSearchParams,
  serializeCompareCves,
} from "@/lib/compare/compare-url"

export function useCompareCvesUrl(): [string[], (next: string[]) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const cves = parseCompareCvesFromSearchParams(searchParams)

  const setCves = useCallback(
    (next: string[]) => {
      setSearchParams(serializeCompareCves(next), { replace: true })
    },
    [setSearchParams],
  )

  return [cves, setCves]
}
