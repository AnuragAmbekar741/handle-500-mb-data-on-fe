import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseFindingsFiltersFromSearchParams,
  parseFindingsSearchFromSearchParams,
  serializeFindingsUrlState,
} from "@/lib/findings-filter-url"

export function useFindingsSearchUrl(): [string, (next: string) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = parseFindingsSearchFromSearchParams(searchParams)
  const filters = parseFindingsFiltersFromSearchParams(searchParams)

  const setSearch = useCallback(
    (next: string) => {
      setSearchParams(serializeFindingsUrlState(filters, next), {
        replace: true,
      })
    },
    [filters, setSearchParams]
  )

  return [search, setSearch]
}
