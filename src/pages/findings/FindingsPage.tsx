import { useState } from "react"

import { FindingsTable } from "@/components/findings-table/FindingsTable"
import { FindingsTablePagination } from "@/components/findings-table/FindingsTablePagination"
import { Button } from "@/components/ui/button"
import { useHydrationStatus } from "@/hooks/app-hooks/use-hydration-status"
import { useFindingsQuery } from "@/hooks/use-findings-query"
import { useChunkPreviewQuery } from "@/hooks/vul/use-get-vul-chunk"
import { Filter } from "@/components/filter/Filter"
import { PageLayout } from "@/layout/PageLayout"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const PAGE_SIZE = 50

export default function FindingsPage() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(EMPTY_FINDINGS_FILTERS)
  const {
    data: seedRecords,
    isLoading: isSeedLoading,
    isError,
    refetch,
  } = useChunkPreviewQuery()
  const { status: hydrationStatus } = useHydrationStatus(seedRecords)

  const findingsEnabled = !isSeedLoading && !isError
  const { data, isLoading: isFindingsLoading } = useFindingsQuery(
    page,
    PAGE_SIZE,
    findingsEnabled
  )

  const records = data?.records ?? []
  const totalRecords = data?.totalRecords ?? 0
  const isHydrating =
    hydrationStatus === "idle" || hydrationStatus === "hydrating"
  const showTableLoading =
    isSeedLoading ||
    (findingsEnabled && isFindingsLoading && records.length === 0) ||
    (isHydrating && records.length === 0)
  const showEmpty =
    !showTableLoading && hydrationStatus === "ready" && totalRecords === 0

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
            <div className="flex items-center justify-start border-b border-border px-3 py-2">
              <Filter value={filters} onChange={setFilters} />
            </div>
            <FindingsTable
              className="min-h-0 flex-1"
              records={records}
              isLoading={showTableLoading}
              isEmpty={showEmpty}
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
