import { useState } from "react"

import { FindingsTable } from "@/components/findings-table/FindingsTable"
import { FindingsTablePagination } from "@/components/findings-table/FindingsTablePagination"
import { Button } from "@/components/ui/button"
import { useHydrationStatus } from "@/hooks/app-hooks/use-hydration-status"
import { useChunkPreviewQuery } from "@/hooks/vul/use-get-vul-chunk"
import { PageLayout } from "@/layout/PageLayout"

const PAGE_SIZE = 50

export default function FindingsPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, refetch } = useChunkPreviewQuery()
  useHydrationStatus(data)

  const totalRecords = data?.length ?? 0
  const pageSlice = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? []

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
          <div className="min-h-0 flex-1">
            <FindingsTable records={pageSlice} isLoading={isLoading} />
          </div>
          <FindingsTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalRecords={totalRecords}
            onPageChange={setPage}
          />
        </div>
      )}
    </PageLayout>
  )
}
