import type { KpiScope, VariantMetrics } from "@/types/analytics/analytics"

import { analyticsKpiDefinitions } from "@/components/analytics-kpi-grid/helpers/analytics-kpi-definitions"
import { KpiCard } from "@/components/analytics-kpi-grid/KpiCard"
import { cn } from "@/lib/cn"
import { formatKpiPercent } from "@/lib/format-kpi-percent"

type AnalyticsKpiGridProps = {
  scope?: KpiScope
  variant?: VariantMetrics
  isLoading?: boolean
  className?: string
}

export function AnalyticsKpiGrid({
  scope,
  variant,
  isLoading = false,
  className,
}: AnalyticsKpiGridProps) {
  const showLoading = isLoading || !scope || !variant

  return (
    <div
      className={cn(
        "grid gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-5",
        className,
      )}
    >
      {analyticsKpiDefinitions.map((definition) => {
        const value =
          showLoading || !scope || !variant
            ? 0
            : definition.getValue(scope, variant)

        const subtitle =
          showLoading || !scope || !variant
            ? undefined
            : (definition.baselineLabel ??
              formatKpiPercent(
                value,
                variant.totalFindings,
                definition.percentStyle,
              ))

        return (
          <KpiCard
            key={definition.id}
            title={definition.title}
            value={value}
            description={definition.description}
            subtitle={subtitle}
            tone={definition.tone}
            isLoading={showLoading}
          />
        )
      })}
    </div>
  )
}
