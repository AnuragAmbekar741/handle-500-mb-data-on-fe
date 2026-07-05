import { AnalyticsKpiGrid } from "@/components/analytics-kpi-grid/AnalyticsKpiGrid"
import { Button } from "@/components/ui/button"
import { useAnalyticsQuery } from "@/hooks/use-analytics-query"

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useAnalyticsQuery()

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <AnalyticsKpiGrid
        scope={data?.kpis.allTime}
        variant={data?.kpis.allTime.variants.all}
        isLoading={isLoading}
        isError={isError}
      />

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
  )
}
