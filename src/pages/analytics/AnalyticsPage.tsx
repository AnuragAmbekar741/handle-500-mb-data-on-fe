import { useMemo, useRef } from "react"

import { AppToolbar } from "@/components/app-toolbar/AppToolbar"
import { AnalyticsPublishedFilter } from "@/components/analytics-published-filter/AnalyticsPublishedFilter"
import { AnalyticsKpiGrid } from "@/components/analytics-kpi/AnalyticsKpiGrid"
import { RiskFactorBar } from "@/components/analytics-charts/RiskFactorBar"
import { SeverityDonut } from "@/components/analytics-charts/SeverityDonut"
import { TrendLineChart } from "@/components/analytics-charts/TrendLineChart"
import { TriageByYearChart } from "@/components/analytics-charts/TriageByYearChart"
import { TriageComparison } from "@/components/analytics-charts/TriageComparison"
import { ExportPdfButton } from "@/components/export-pdf/ExportPdfButton"
import { Button } from "@/components/ui/button"
import { useAnalyticsPublishedUrl } from "@/hooks/analytics/use-analytics-published-url"
import { useAnalyticsQuery } from "@/hooks/analytics/use-analytics-query"
import { selectAnalyticsSlice } from "@/lib/analytics/select-analytics-slice"
import { waitForNextPaint } from "@/lib/export-pdf/wait-for-next-paint"
import { PageLayout } from "@/layout/PageLayout"

export default function AnalyticsPage() {
  const exportRef = useRef<HTMLDivElement>(null)
  const [publishedYear, setPublishedYear] = useAnalyticsPublishedUrl()
  const { data, isLoading, isError, refetch } = useAnalyticsQuery()
  const slice = useMemo(
    () => (data ? selectAnalyticsSlice(data, publishedYear) : undefined),
    [data, publishedYear],
  )
  const exportDisabled = isLoading || isError || !data
  const exportFilename = `analytics-report-${new Date().toISOString().slice(0, 10)}.pdf`

  return (
    <PageLayout className="overflow-hidden p-0">
      <div className="flex min-h-0 flex-1 flex-col">
        <AppToolbar>
          <AnalyticsPublishedFilter
            value={publishedYear}
            onChange={setPublishedYear}
            disabled={isLoading || isError}
          />
          <ExportPdfButton
            exportRootRef={exportRef}
            filename={exportFilename}
            disabled={exportDisabled}
            onBeforeCapture={waitForNextPaint}
          />
        </AppToolbar>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-[var(--space-lg)]">
          <div
            ref={exportRef}
            data-export-root
            className="flex flex-col gap-[var(--space-lg)]"
          >
            <AnalyticsKpiGrid
              scope={slice?.scope}
              variant={slice?.variant}
              isLoading={isLoading}
              isError={isError}
            />

            <div className="grid gap-[var(--space-md)] lg:grid-cols-2">
              <SeverityDonut
                severity={slice?.severity}
                isLoading={isLoading}
                isError={isError}
              />
              <TriageComparison
                triage={slice?.triage}
                isLoading={isLoading}
                isError={isError}
              />
              <TriageByYearChart
                className="lg:col-span-2"
                byYear={data?.kpis.byYear}
                isLoading={isLoading}
                isError={isError}
              />
              <TrendLineChart
                className="lg:col-span-2"
                trendByMonth={data?.charts.trendByMonth}
                publishedYear={publishedYear}
                isLoading={isLoading}
                isError={isError}
              />
              <RiskFactorBar
                className="lg:col-span-2"
                riskFactors={slice?.riskFactors}
                isLoading={isLoading}
                isError={isError}
              />
            </div>

            {isError ? (
              <div className="flex flex-col gap-[var(--space-sm)]">
                <p className="text-body text-ink-muted">
                  Could not load analytics data. Please try again.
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
            ) : null}
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
