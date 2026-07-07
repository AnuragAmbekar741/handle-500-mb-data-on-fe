import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"

import { buildFindingsUrlParams } from "@/hooks/findings/helpers/update-findings-url-params"
import { parseFindingsSearchFromSearchParams } from "@/lib/findings-filter-url"

export function useFindingsSearchUrl(): [string, (next: string) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = parseFindingsSearchFromSearchParams(searchParams)

  const setSearch = useCallback(
    (next: string) => {
      setSearchParams(buildFindingsUrlParams(searchParams, { search: next }), {
        replace: true,
      })
    },
    [searchParams, setSearchParams]
  )

  return [search, setSearch]
}
