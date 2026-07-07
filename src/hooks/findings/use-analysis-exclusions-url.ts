import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import {
  parseAnalysisExclusionsFromSearchParams,
  parseFindingsFiltersFromSearchParams,
  parseFindingsSearchFromSearchParams,
  serializeFindingsUrlState,
} from "@/lib/findings-filter-url"
import type { AnalysisExclusions } from "@/types/findings-filter"

export function useAnalysisExclusionsUrl(): [
  AnalysisExclusions,
  (next: AnalysisExclusions) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams()
  const analysisExclusions =
    parseAnalysisExclusionsFromSearchParams(searchParams)

  const setAnalysisExclusions = useCallback(
    (next: AnalysisExclusions) => {
      const filters = parseFindingsFiltersFromSearchParams(searchParams)
      const search = parseFindingsSearchFromSearchParams(searchParams)
      setSearchParams(serializeFindingsUrlState(filters, search, next), {
        replace: true,
      })
    },
    [searchParams, setSearchParams]
  )

  return [analysisExclusions, setAnalysisExclusions]
}
