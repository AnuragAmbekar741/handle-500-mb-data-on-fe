import { memo, useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  CHART_AXIS_TICK_STYLE,
  CHART_TOOLTIP_STYLE,
  TRIAGE_CHART_COLORS,
  TRIAGE_LABELS,
} from "@/components/analytics-charts/helpers/chart-colors"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"
import type { TriageBreakdown } from "@/types/analytics/analytics"

type TriageComparisonProps = {
  triage?: TriageBreakdown
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-h-[280px] min-w-0 flex-col gap-[var(--space-md)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

export const TriageComparison = memo(function TriageComparison({
  triage,
  isLoading = false,
  isError = false,
  className,
}: TriageComparisonProps) {
  const data = useMemo(() => {
    if (!triage) return []

    return (Object.keys(TRIAGE_LABELS) as Array<keyof TriageBreakdown>).map(
      (key) => ({
        key,
        label: TRIAGE_LABELS[key],
        count: triage[key],
        fill: TRIAGE_CHART_COLORS[key],
      }),
    )
  }, [triage])

  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-36" />
        <Skeleton className="min-h-[220px] flex-1 rounded-md" />
      </div>
    )
  }

  if (isError || !triage) {
    return (
      <div
        className={cn(cardClasses, "border-severity-critical/30 bg-severity-critical/10", className)}
        role="status"
        aria-label="Triage breakdown: unable to load"
      >
        <p className="text-body-sm text-ink-muted">Triage Breakdown</p>
        <p className="flex flex-1 items-center justify-center text-caption text-severity-critical">
          Unable to load
        </p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <p className="text-body-sm text-ink-muted">Triage Breakdown</p>
      <div className="min-h-[220px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              stroke="var(--color-hairline)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={{ stroke: "var(--color-hairline)" }}
              tickLine={false}
            />
            <YAxis
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(value: number) => value.toLocaleString("en-US")}
            />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              formatter={(value) => [
                Number(value ?? 0).toLocaleString("en-US"),
                "Findings",
              ]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={72}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.fill} />
              ))}
              <LabelList
                dataKey="count"
                position="top"
                fill="var(--color-ink-subtle)"
                fontSize={12}
                formatter={(label) =>
                  Number(label ?? 0).toLocaleString("en-US")
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})
