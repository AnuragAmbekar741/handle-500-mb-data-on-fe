import { useRef } from "react"
import { useParams } from "react-router-dom"

import { CveDetailAffectedImages } from "@/components/cve-detail/CveDetailAffectedImages"
import { CveDetailDescription } from "@/components/cve-detail/CveDetailDescription"
import { CveDetailHeader } from "@/components/cve-detail/CveDetailHeader"
import { CveDetailMetrics } from "@/components/cve-detail/CveDetailMetrics"
import { CveDetailRiskFactors } from "@/components/cve-detail/CveDetailRiskFactors"
import { CveDetailTriage } from "@/components/cve-detail/CveDetailTriage"
import { AppToolbar } from "@/components/app-toolbar/AppToolbar"
import { ExportPdfButton } from "@/components/export-pdf/ExportPdfButton"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCveSummaryQuery } from "@/hooks/cve/use-cve-summary-query"
import { isValidSummaryId } from "@/lib/cve-summary-id"
import { PageLayout } from "@/layout/PageLayout"

export default function CveDetailPage() {
  const exportRef = useRef<HTMLDivElement>(null)
  const { cveId } = useParams<{ cveId: string }>()
  const { data, isLoading, isError, refetch } = useCveSummaryQuery(cveId)

  if (!cveId || !isValidSummaryId(cveId)) {
    return (
      <PageLayout>
        <p className="text-body text-ink-muted">Invalid CVE identifier.</p>
      </PageLayout>
    )
  }

  if (isError) {
    return (
      <PageLayout>
        <div className="mx-auto flex max-w-[1080px] flex-col gap-[var(--space-sm)]">
          <p className="text-body text-ink-muted">
            Could not load CVE summary for {cveId}. Run{" "}
            <code className="text-mono">npm run generate:cve-summary</code> if
            data is missing, then try again.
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
      </PageLayout>
    )
  }

  if (isLoading || !data) {
    return (
      <PageLayout>
        <div className="mx-auto flex max-w-[1080px] flex-col gap-[var(--space-md)]">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-12 w-96" />
          <Skeleton className="h-24 w-full" />
          <div className="grid gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid gap-[var(--space-md)] lg:grid-cols-[1.35fr_1fr]">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout className="overflow-hidden p-0">
      <div className="flex min-h-0 flex-1 flex-col">
        <AppToolbar>
          <ExportPdfButton
            exportRootRef={exportRef}
            filename={`${cveId}.pdf`}
            disabled={isLoading || isError || !data}
          />
        </AppToolbar>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-[var(--space-lg)]">
          <div
            ref={exportRef}
            data-export-root
            className="mx-auto flex w-full max-w-[1080px] flex-col gap-[var(--space-md)]"
          >
            <CveDetailHeader summary={data} />
            <CveDetailDescription description={data.description} />
            <CveDetailMetrics summary={data} />
            <div className="grid gap-[var(--space-md)] lg:grid-cols-[1.35fr_1fr]">
              <CveDetailRiskFactors riskFactors={data.riskFactors} />
              <CveDetailTriage
                breakdown={data.hiveStatusBreakdown}
                findingCount={data.findingCount}
              />
            </div>
            <CveDetailAffectedImages
              summary={data}
              images={data.affectedImages}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
