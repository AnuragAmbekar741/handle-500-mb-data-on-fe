import { useRef } from "react"

import { AnalyticsKpiGrid } from "@/components/analytics-kpi/AnalyticsKpiGrid"
import { RiskFactorBar } from "@/components/analytics-charts/RiskFactorBar"
import { SeverityDonut } from "@/components/analytics-charts/SeverityDonut"
import { TrendLineChart } from "@/components/analytics-charts/TrendLineChart"
import { TriageComparison } from "@/components/analytics-charts/TriageComparison"
import { ExportPdfButton } from "@/components/export-pdf/ExportPdfButton"
import { Button } from "@/components/ui/button"
import { useAnalyticsQuery } from "@/hooks/analytics/use-analytics-query"
import { waitForNextPaint } from "@/lib/export-pdf/wait-for-next-paint"
import { PageLayout } from "@/layout/PageLayout"

export default function AnalyticsPage() {
  const exportRef = useRef<HTMLDivElement>(null)
  const { data, isLoading, isError, refetch } = useAnalyticsQuery()
  const charts = data?.charts
  const exportDisabled = isLoading || isError || !data
  const exportFilename = `analytics-report-${new Date().toISOString().slice(0, 10)}.pdf`

  return (
    <PageLayout>
      <div className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex justify-end">
          <ExportPdfButton
            exportRootRef={exportRef}
            filename={exportFilename}
            disabled={exportDisabled}
            onBeforeCapture={waitForNextPaint}
          />
        </div>

        <div
          ref={exportRef}
          data-export-root
          className="flex flex-col gap-[var(--space-lg)]"
        >
          <AnalyticsKpiGrid
            scope={data?.kpis.allTime}
            variant={data?.kpis.allTime.variants.all}
            isLoading={isLoading}
            isError={isError}
          />

          <div className="grid gap-[var(--space-md)] lg:grid-cols-2">
            <SeverityDonut
              severity={charts?.severity}
              isLoading={isLoading}
              isError={isError}
            />
            <TriageComparison
              triage={charts?.triage}
              isLoading={isLoading}
              isError={isError}
            />
            <TrendLineChart
              className="lg:col-span-2"
              trendByMonth={charts?.trendByMonth}
              isLoading={isLoading}
              isError={isError}
            />
            <RiskFactorBar
              className="lg:col-span-2"
              riskFactors={charts?.riskFactors}
              isLoading={isLoading}
              isError={isError}
            />
          </div>

          {isError ? (
            <div className="flex flex-col gap-[var(--space-sm)]">
              <p className="text-body-md text-body">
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
    </PageLayout>
  )
}
