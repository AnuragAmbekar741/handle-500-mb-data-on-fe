import { AnalyticsKpiGrid } from "@/components/analytics-kpi/AnalyticsKpiGrid"
import { RiskFactorBar } from "@/components/analytics-charts/RiskFactorBar"
import { SeverityDonut } from "@/components/analytics-charts/SeverityDonut"
import { TrendLineChart } from "@/components/analytics-charts/TrendLineChart"
import { TriageComparison } from "@/components/analytics-charts/TriageComparison"
import { Button } from "@/components/ui/button"
import { useAnalyticsQuery } from "@/hooks/analytics/use-analytics-query"
import { PageLayout } from "@/layout/PageLayout"

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useAnalyticsQuery()
  const charts = data?.charts

  return (
    <PageLayout>
      <div className="flex flex-col gap-[var(--space-lg)]">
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
    </PageLayout>
  )
}
