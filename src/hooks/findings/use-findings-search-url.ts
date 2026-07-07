import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseAnalysisExclusionsFromSearchParams,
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
      const analysisExclusions =
        parseAnalysisExclusionsFromSearchParams(searchParams)
      setSearchParams(
        serializeFindingsUrlState(filters, next, analysisExclusions),
        {
          replace: true,
        }
      )
    },
    [filters, searchParams, setSearchParams]
  )

  return [search, setSearch]
}
