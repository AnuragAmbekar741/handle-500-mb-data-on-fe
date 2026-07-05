import { memo, useMemo } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { aggregateTrendByYear } from "@/components/analytics-charts/helpers/aggregate-trend-by-year"
import {
  CHART_AXIS_TICK_STYLE,
  CHART_TOOLTIP_STYLE,
  TREND_LINE_COLOR,
} from "@/components/analytics-charts/helpers/chart-colors"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"
import type { TrendMonth } from "@/types/analytics/analytics"

type TrendLineChartProps = {
  trendByMonth?: TrendMonth[]
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-h-[320px] min-w-0 flex-col gap-[var(--space-md)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

export const TrendLineChart = memo(function TrendLineChart({
  trendByMonth,
  isLoading = false,
  isError = false,
  className,
}: TrendLineChartProps) {
  const yearlyTrend = useMemo(
    () => aggregateTrendByYear(trendByMonth ?? []),
    [trendByMonth]
  )

  const data = useMemo(() => yearlyTrend, [yearlyTrend])

  // const yearRangeCaption = useMemo(() => {
  //   if (yearlyTrend.length === 0) return undefined
  //   const first = yearlyTrend[0].year
  //   const last = yearlyTrend.at(-1)!.year
  //   return first === last ? first : `${first}–${last}`
  // }, [yearlyTrend])

  const peakSummary = useMemo(() => {
    if (data.length === 0) return undefined

    const peak = data.reduce((max, point) =>
      point.total > max.total ? point : max
    )
    return `Findings by publish year. Peak ${peak.year} with ${peak.total.toLocaleString("en-US")} findings.`
  }, [data])

  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="min-h-[240px] flex-1 rounded-md" />
      </div>
    )
  }

  if (isError || !trendByMonth) {
    return (
      <div
        className={cn(cardClasses, "border-error/40 bg-error-soft", className)}
        role="status"
        aria-label="Vulnerability trend: unable to load"
      >
        <p className="text-body-sm text-mute">Vulnerability Trend</p>
        <p className="text-caption text-error flex flex-1 items-center justify-center">
          Unable to load
        </p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <div className="flex items-center gap-2 gap-[var(--space-xxs)]">
        <p className="text-body-sm text-mute">Vulnerability Trend</p>
        {/* <p className="text-caption text-ink-subtle">
          By publish year{yearRangeCaption ? ` · ${yearRangeCaption}` : ""}
        </p> */}
      </div>
      <div className="min-h-[240px] flex-1" role="img" aria-label={peakSummary}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              stroke="var(--color-hairline)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={{ stroke: "var(--color-hairline)" }}
              tickLine={false}
              interval={0}
              minTickGap={8}
            />
            <YAxis
              tick={CHART_AXIS_TICK_STYLE}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(value: number) => value.toLocaleString("en-US")}
            />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              labelFormatter={(label) => String(label)}
              formatter={(value) => [
                Number(value ?? 0).toLocaleString("en-US"),
                "Findings",
              ]}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke={TREND_LINE_COLOR}
              strokeWidth={2}
              dot={{ r: 3, fill: TREND_LINE_COLOR }}
              activeDot={{ r: 4, fill: TREND_LINE_COLOR }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})
