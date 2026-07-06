import { useState } from "react"

import { CveTable } from "@/components/cve-table/CveTable"
import { CveTablePagination } from "@/components/cve-table/CveTablePagination"
import { Button } from "@/components/ui/button"
import { useChunkPreviewQuery } from "@/hooks/vul/use-get-vul-chunk"
import { PageLayout } from "@/layout/PageLayout"

const PAGE_SIZE = 50

export default function CvePage() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, refetch } = useChunkPreviewQuery()

  const totalRecords = data?.length ?? 0
  const pageSlice = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? []

  return (
    <PageLayout className="overflow-hidden p-0">
      {isError ? (
        <div className="flex flex-col gap-[var(--space-sm)] p-[var(--space-lg)]">
          <p className="text-body text-ink-muted">
            Could not load vulnerability data. Please try again.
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
          <div className="min-h-0 flex-1 overflow-auto">
            <CveTable records={pageSlice} isLoading={isLoading} />
          </div>
          <CveTablePagination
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
