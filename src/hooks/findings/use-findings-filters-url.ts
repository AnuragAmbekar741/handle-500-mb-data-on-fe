import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import { buildFindingsUrlParams } from "@/hooks/findings/helpers/update-findings-url-params"
import { parseFindingsFiltersFromSearchParams } from "@/lib/findings-filter-url"
import type { FindingsFiltersValue } from "@/types/findings-filter"

export function useFindingsFiltersUrl(): [
  FindingsFiltersValue,
  (next: FindingsFiltersValue) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseFindingsFiltersFromSearchParams(searchParams)

  const setFilters = useCallback(
    (next: FindingsFiltersValue) => {
      setSearchParams(buildFindingsUrlParams(searchParams, { filters: next }), {
        replace: true,
      })
    },
    [searchParams, setSearchParams]
  )

  return [filters, setFilters]
}
