import { useState } from "react"

import { Filter } from "@/components/filter/Filter"
import { isFiltersEmpty } from "@/components/filter/helpers/filter-count"
import { FindingsHydrationStatus } from "@/components/findings-hydration-status/FindingsHydrationStatus"
import { FindingsSearch } from "@/components/findings-search/FindingsSearch"
import { FindingsTable } from "@/components/findings-table/FindingsTable"
import { FindingsTablePagination } from "@/components/findings-table/FindingsTablePagination"
import { Button } from "@/components/ui/button"
import { useHydrationStatus } from "@/hooks/app-hooks/use-hydration-status"
import { useFindingsFiltersUrl } from "@/hooks/use-findings-filters-url"
import { useFindingsQuery } from "@/hooks/use-findings-query"
import { useFindingsSearchUrl } from "@/hooks/use-findings-search-url"
import { useChunkPreviewQuery } from "@/hooks/vul/use-get-vul-chunk"
import { hasActiveSearchQuery } from "@/lib/db/helpers/matches-text-search"
import { PageLayout } from "@/layout/PageLayout"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const PAGE_SIZE = 50

export default function FindingsPage() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useFindingsFiltersUrl()
  const [search, setSearch] = useFindingsSearchUrl()
  const {
    data: seedRecords,
    isLoading: isSeedLoading,
    isError,
    refetch,
  } = useChunkPreviewQuery()
  const {
    status: hydrationStatus,
    retry,
    recordsLoaded,
    errorMessage,
  } = useHydrationStatus(seedRecords)

  const findingsEnabled = !isSeedLoading && !isError
  const { data, isLoading: isFindingsLoading } = useFindingsQuery(
    page,
    PAGE_SIZE,
    filters,
    search,
    findingsEnabled
  )

  const records = data?.records ?? []
  const totalRecords = data?.totalRecords ?? 0
  const isHydrating =
    hydrationStatus === "idle" || hydrationStatus === "hydrating"
  const hasActiveFilters = !isFiltersEmpty(filters)
  const hasActiveSearch = hasActiveSearchQuery(search)
  const showTableLoading =
    isSeedLoading ||
    (findingsEnabled && isFindingsLoading && records.length === 0)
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
            <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
              <div className="flex items-center gap-[var(--space-sm)]">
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
              </div>
              <FindingsHydrationStatus
                status={hydrationStatus}
                recordsLoaded={recordsLoaded}
                errorMessage={errorMessage}
                onRetry={retry}
              />
            </div>
            <FindingsTable
              className="min-h-0 flex-1"
              records={records}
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
