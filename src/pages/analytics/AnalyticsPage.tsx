import { AnalyticsKpiGrid } from "@/components/analytics-kpi-grid/AnalyticsKpiGrid"
import { Button } from "@/components/ui/button"
import { useAnalyticsQuery } from "@/hooks/use-analytics-query"

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useAnalyticsQuery()

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <h1 className="text-display-md text-ink">Analytics</h1>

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
      ) : (
        <AnalyticsKpiGrid
          scope={data?.kpis.allTime}
          variant={data?.kpis.allTime.variants.all}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
