import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseFindingsFiltersFromSearchParams,
  parseFindingsSearchFromSearchParams,
  serializeFindingsUrlState,
} from "@/lib/findings-filter-url"
import type { FindingsFiltersValue } from "@/types/findings-filter"

export function useFindingsFiltersUrl(): [
  FindingsFiltersValue,
  (next: FindingsFiltersValue) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseFindingsFiltersFromSearchParams(searchParams)

  const setFilters = useCallback(
    (next: FindingsFiltersValue) => {
      const search = parseFindingsSearchFromSearchParams(searchParams)
      setSearchParams(serializeFindingsUrlState(next, search), {
        replace: true,
      })
    },
    [searchParams, setSearchParams]
  )

  return [filters, setFilters]
}
