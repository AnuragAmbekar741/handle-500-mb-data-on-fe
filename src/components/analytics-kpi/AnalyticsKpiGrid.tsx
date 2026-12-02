import type { KpiScope, VariantMetrics } from "@/types/analytics/analytics"

import { KpiCard } from "@/components/analytics-kpi/KpiCard"
import { cn } from "@/lib/cn"

type KpiDefinition = {
  id: string
  title: string
  getValue: (scope: KpiScope, variant: VariantMetrics) => number
}

const kpiDefinitions: KpiDefinition[] = [
  {
    id: "total-findings",
    title: "Total Findings",
    getValue: (_scope, variant) => variant.totalFindings,
  },
  {
    id: "unique-cves",
    title: "Unique CVEs",
    getValue: (_scope, variant) => variant.uniqueCves,
  },
  {
    id: "critical-high",
    title: "Critical + High",
    getValue: (_scope, variant) => variant.criticalHighFindings,
  },
  {
    id: "active-after-analysis",
    title: "Active After Analysis",
    getValue: (scope) => scope.shared.activeFindings,
  },
  {
    id: "triaged",
    title: "Triaged",
    getValue: (scope) =>
      scope.shared.manualNoRiskFindings + scope.shared.aiNoRiskFindings,
  },
]

type AnalyticsKpiGridProps = {
  scope?: KpiScope
  variant?: VariantMetrics
  isLoading?: boolean
  isError?: boolean
  className?: string
}

export function AnalyticsKpiGrid({
  scope,
  variant,
  isLoading = false,
  isError = false,
  className,
}: AnalyticsKpiGridProps) {
  const showLoading = !isError && (isLoading || !scope || !variant)

  return (
    <div
      className={cn(
        "grid gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-5",
        className
      )}
    >
      {kpiDefinitions.map((definition) => (
        <KpiCard
          key={definition.id}
          title={definition.title}
          value={
            showLoading || isError || !scope || !variant
              ? 0
              : definition.getValue(scope, variant)
          }
          isLoading={showLoading}
          isError={isError}
        />
      ))}
    </div>
  )
}
