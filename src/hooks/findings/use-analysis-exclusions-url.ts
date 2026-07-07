import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import { buildFindingsUrlParams } from "@/hooks/findings/helpers/update-findings-url-params"
import { parseAnalysisExclusionsFromSearchParams } from "@/lib/findings-filter-url"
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
      setSearchParams(
        buildFindingsUrlParams(searchParams, { analysisExclusions: next }),
        { replace: true }
      )
    },
    [searchParams, setSearchParams]
  )

  return [analysisExclusions, setAnalysisExclusions]
}
