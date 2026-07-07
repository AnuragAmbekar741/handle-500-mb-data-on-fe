import {
  parseAnalysisExclusionsFromSearchParams,
  parseFindingsFiltersFromSearchParams,
  parseFindingsSearchFromSearchParams,
  serializeFindingsUrlState,
} from "@/lib/findings-filter-url"
import type {
  AnalysisExclusions,
  FindingsFiltersValue,
} from "@/types/findings-filter"

type FindingsUrlPatch = {
  filters?: FindingsFiltersValue
  search?: string
  analysisExclusions?: AnalysisExclusions
}

export function buildFindingsUrlParams(
  current: URLSearchParams,
  patch: FindingsUrlPatch
): URLSearchParams {
  const filters =
    patch.filters ?? parseFindingsFiltersFromSearchParams(current)
  const search = patch.search ?? parseFindingsSearchFromSearchParams(current)
  const analysisExclusions =
    patch.analysisExclusions ??
    parseAnalysisExclusionsFromSearchParams(current)

  return serializeFindingsUrlState(filters, search, analysisExclusions)
}
