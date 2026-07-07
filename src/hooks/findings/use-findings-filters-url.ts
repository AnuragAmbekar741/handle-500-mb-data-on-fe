import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseAnalysisExclusionsFromSearchParams,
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
      const analysisExclusions =
        parseAnalysisExclusionsFromSearchParams(searchParams)
      setSearchParams(
        serializeFindingsUrlState(next, search, analysisExclusions),
        {
          replace: true,
        }
      )
    },
    [searchParams, setSearchParams]
  )

  return [filters, setFilters]
}
