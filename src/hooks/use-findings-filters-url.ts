import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseFindingsFiltersFromSearchParams,
  serializeFindingsFiltersToSearchParams,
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
      setSearchParams(serializeFindingsFiltersToSearchParams(next), {
        replace: true,
      })
    },
    [setSearchParams]
  )

  return [filters, setFilters]
}
