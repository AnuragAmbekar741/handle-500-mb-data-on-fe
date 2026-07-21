import { useState } from "react"

import { AnalysisFilterBar } from "@/components/analysis-filter-bar/AnalysisFilterBar"
import { Filter } from "@/components/filter/Filter"
import { isFiltersEmpty } from "@/components/filter/helpers/filter-count"
import { AppToolbar } from "@/components/app-toolbar/AppToolbar"
import { FindingsHydrationStatus } from "@/components/findings-hydration-status/FindingsHydrationStatus"
import { FindingsSearch } from "@/components/findings-search/FindingsSearch"
import { FindingsTable } from "@/components/findings-table/FindingsTable"
import { FindingsTablePagination } from "@/components/findings-table/FindingsTablePagination"
import { Button } from "@/components/ui/button"
import { useAnalysisExclusionsUrl } from "@/hooks/findings/use-analysis-exclusions-url"
import { useFindingsBaselineCount } from "@/hooks/findings/use-findings-baseline-count"
import { useFindingsFiltersUrl } from "@/hooks/findings/use-findings-filters-url"
import { useFindingsQuery } from "@/hooks/findings/use-findings-query"
import { useFindingsSearchUrl } from "@/hooks/findings/use-findings-search-url"
import { useHydrationStatus } from "@/hooks/findings/use-hydration-status"
import { useChunkPreviewQuery } from "@/hooks/vul/use-get-vul-chunk"
import { isDefaultFindingsView } from "@/lib/db/findings"
import { hasActiveAnalysisExclusions } from "@/lib/db/helpers/matches-findings-filters"
import { hasActiveSearchQuery } from "@/lib/db/helpers/matches-text-search"
import { PageLayout } from "@/layout/PageLayout"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const PAGE_SIZE = 50

export default function FindingsPage() {
  const [page, setPage] = useState(1) //1
  const [filters, setFilters] = useFindingsFiltersUrl()
  const [search, setSearch] = useFindingsSearchUrl()
  const [analysisExclusions, setAnalysisExclusions] = useAnalysisExclusionsUrl()
  const {
    data: seedRecords,
    isLoading: isSeedLoading,
    isError,
    refetch,
  } = useChunkPreviewQuery()

  const findingsEnabled = !isSeedLoading && !isError
  const {
    data,
    isLoading: isFindingsLoading,
    isFetching: isFindingsFetching,
  } = useFindingsQuery(
    page,
    PAGE_SIZE,
    filters,
    search,
    analysisExclusions,
    findingsEnabled
  )

  const records = data?.records ?? []
  const totalRecords = data?.totalRecords ?? 0
  const criticalRecordIds = data?.criticalRecordIds ?? []
  const isDefaultView = isDefaultFindingsView({
    filters,
    search,
    analysisExclusions,
  })
  const isFindingsSettled =
    findingsEnabled && !isFindingsLoading && !isFindingsFetching

  const {
    status: hydrationStatus,
    retry,
    recordsLoaded,
    errorMessage,
  } = useHydrationStatus(seedRecords, {
    totalRecords,
    isDefaultView,
    isFindingsSettled,
  })

  const { data: baselineCount, isLoading: isBaselineCountLoading } =
    useFindingsBaselineCount(
      filters,
      search,
      findingsEnabled && hasActiveAnalysisExclusions(analysisExclusions)
    )

  const isHydrating =
    hydrationStatus === "idle" || hydrationStatus === "hydrating"
  const hasActiveFilters = !isFiltersEmpty(filters)
  const hasActiveSearch = hasActiveSearchQuery(search)
  const isWaitingForFirstPage =
    records.length === 0 &&
    (isHydrating ||
      (findingsEnabled && (isFindingsLoading || isFindingsFetching)))
  const showTableLoading = isSeedLoading || isWaitingForFirstPage
  const showEmpty =
    !showTableLoading && hydrationStatus === "ready" && totalRecords === 0

  function handleFiltersChange(next: typeof filters) {
    setFilters(next)
    setPage(1)
  }

  function handleSearchChange(next: string) {
    setSearch(next)
    setPage(1)
  }

  function handleAnalysisExclusionsChange(next: typeof analysisExclusions) {
    setAnalysisExclusions(next)
    setPage(1)
  }

  function handleClearFilters() {
    setFilters(EMPTY_FINDINGS_FILTERS)
    setPage(1)
  }

  return (
    <PageLayout className="overflow-hidden p-0">
      {isError ? (
        <div className="flex flex-col gap-[var(--space-sm)] p-[var(--space-lg)]">
          <p className="text-body text-ink-muted">
            Could not load findings. Please try again.
          </p>
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-canvas">
          <div className="flex min-h-0 flex-1 flex-col">
            <AppToolbar
              end={
                <FindingsHydrationStatus
                  status={hydrationStatus}
                  recordsLoaded={recordsLoaded}
                  errorMessage={errorMessage}
                  onRetry={retry}
                />
              }
            >
              <Filter
                value={filters}
                onChange={handleFiltersChange}
                disabled={isHydrating}
              />
              <FindingsSearch
                value={search}
                onChange={handleSearchChange}
                disabled={isHydrating}
              />
              <AnalysisFilterBar
                value={analysisExclusions}
                onChange={handleAnalysisExclusionsChange}
                disabled={isHydrating}
                filteredCount={totalRecords}
                baselineCount={baselineCount}
                isImpactLoading={isBaselineCountLoading || showTableLoading}
              />
            </AppToolbar>
            <FindingsTable
              className="min-h-0 flex-1"
              records={records}
              criticalRecordIds={criticalRecordIds}
              isLoading={showTableLoading}
              isEmpty={showEmpty}
              emptyMessage={
                hasActiveSearch
                  ? "No findings match your search"
                  : hasActiveFilters
                    ? "No findings match your filters"
                    : undefined
              }
              emptyDescription={
                hasActiveSearch || hasActiveFilters ? "" : undefined
              }
              emptyAction={
                hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearFilters}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          </div>
          <FindingsTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalRecords={totalRecords}
            isLoading={showTableLoading}
            onPageChange={setPage}
          />
        </div>
      )}
    </PageLayout>
  )
}
