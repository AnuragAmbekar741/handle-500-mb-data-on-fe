import { memo, useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  CHART_AXIS_TICK_STYLE,
  CHART_TOOLTIP_STYLE,
  getRiskFactorColor,
} from "@/components/analytics-charts/helpers/chart-colors"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"
import type { RiskFactorCount } from "@/types/analytics/analytics"

type RiskFactorBarProps = {
  riskFactors?: RiskFactorCount[]
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-h-[480px] min-w-0 flex-col gap-[var(--space-md)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

export const RiskFactorBar = memo(function RiskFactorBar({
  riskFactors,
  isLoading = false,
  isError = false,
  className,
}: RiskFactorBarProps) {
  const data = useMemo(
    () =>
      (riskFactors ?? []).map((item) => ({
        factor: item.factor,
        count: item.count,
        fill: getRiskFactorColor(item.factor),
      })),
    [riskFactors],
  )

  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-36" />
        <Skeleton className="min-h-[400px] flex-1 rounded-md" />
      </div>
    )
  }

  if (isError || !riskFactors) {
    return (
      <div
        className={cn(cardClasses, "border-severity-critical/30 bg-severity-critical/10", className)}
        role="status"
        aria-label="Risk factor frequency: unable to load"
      >
        <p className="text-body-sm text-ink-muted">Risk Factor Frequency</p>
        <p className="flex flex-1 items-center justify-center text-caption text-severity-critical">
          Unable to load
        </p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <p className="text-body-sm text-ink-muted">Risk Factor Frequency</p>
      <div className="min-h-[400px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
          >
            <CartesianGrid
              stroke="var(--color-hairline)"
              horizontal={false}
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={{ stroke: "var(--color-hairline)" }}
              tickLine={false}
              tickFormatter={(value: number) => value.toLocaleString("en-US")}
            />
            <YAxis
              type="category"
              dataKey="factor"
              width={148}
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              formatter={(value) => [
                Number(value ?? 0).toLocaleString("en-US"),
                "Findings",
              ]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={20}>
              {data.map((entry) => (
                <Cell key={entry.factor} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})
