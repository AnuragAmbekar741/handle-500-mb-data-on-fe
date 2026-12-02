import { memo, useMemo, useState } from "react"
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
import type { TooltipContentProps } from "recharts"

import { buildTriageByYear } from "@/components/analytics-charts/helpers/build-triage-by-year"
import {
  CHART_AXIS_TICK_STYLE,
  CHART_TOOLTIP_STYLE,
  TRIAGE_CHART_COLORS,
  TRIAGE_LABELS,
} from "@/components/analytics-charts/helpers/chart-colors"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"
import { formatCompactNumber } from "@/lib/format-compact-number"
import type { AnalyticsResponse } from "@/types/analytics/analytics"

type TriageByYearChartProps = {
  byYear?: AnalyticsResponse["kpis"]["byYear"]
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-h-[320px] min-w-0 flex-col gap-[var(--space-md)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

const SERIES_KEYS = ["manualNorisk", "aiNorisk"] as const

function TriageByYearTooltip({
  active,
  payload,
  label,
}: TooltipContentProps<number, string>) {
  if (!active || !payload?.length) {
    return null
  }

  const rows = SERIES_KEYS.map((key) => ({
    key,
    label: TRIAGE_LABELS[key],
    color: TRIAGE_CHART_COLORS[key],
    value: Number(
      payload.find((entry) => entry.dataKey === key)?.value ?? 0,
    ),
  }))

  return (
    <div
      style={CHART_TOOLTIP_STYLE}
      className="flex flex-col gap-[var(--space-xs)] px-[var(--space-sm)] py-[var(--space-xs)]"
    >
      <p className="text-body-sm font-semibold text-ink">{label}</p>
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex items-center justify-between gap-[var(--space-md)]"
        >
          <span className="text-caption inline-flex items-center gap-[var(--space-xs)] text-ink-muted">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: row.color }}
            />
            {row.label}
          </span>
          <span className="text-caption font-mono tabular-nums text-ink">
            {formatCompactNumber(row.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

function getBarOpacity(
  activeIndex: number | null,
  index: number,
): number {
  if (activeIndex === null) {
    return 1
  }

  return activeIndex === index ? 1 : 0.35
}

export const TriageByYearChart = memo(function TriageByYearChart({
  byYear,
  isLoading = false,
  isError = false,
  className,
}: TriageByYearChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const data = useMemo(() => buildTriageByYear(byYear ?? {}), [byYear])

  const chartSummary = useMemo(() => {
    if (data.length === 0) return undefined

    const peakManual = data.reduce((max, point) =>
      point.manualNorisk > max.manualNorisk ? point : max,
    )

    return `Manual vs AI no-risk findings by published year. Peak manual no-risk in ${peakManual.year} with ${formatCompactNumber(peakManual.manualNorisk)} findings.`
  }, [data])

  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-3 w-full max-w-md" />
        <Skeleton className="min-h-[240px] flex-1 rounded-md" />
      </div>
    )
  }

  if (isError || !byYear) {
    return (
      <div
        className={cn(cardClasses, "border-severity-critical/30 bg-severity-critical/10", className)}
        role="status"
        aria-label="Manual vs AI no-risk by year: unable to load"
      >
        <p className="text-body-sm text-ink-muted">Manual vs AI no-risk findings by year</p>
        <p className="text-caption text-severity-critical flex flex-1 items-center justify-center">
          Unable to load
        </p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <div>
        <p className="text-body-sm font-medium text-ink">
          Manual vs AI no-risk findings by year
        </p>
        <p className="text-caption mt-[var(--space-xxs)] text-ink-subtle">
          How much vulnerability noise was removed by manual analysis versus AI
          analysis, grouped by published year.
        </p>
      </div>

      <div className="min-h-[240px] flex-1" role="img" aria-label={chartSummary}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            barCategoryGap="20%"
            barGap={4}
            onMouseMove={(state) => {
              const index = state?.activeTooltipIndex
              setActiveIndex(typeof index === "number" ? index : null)
            }}
            onMouseLeave={() => setActiveIndex(null)}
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
              tickFormatter={(value: number) => formatCompactNumber(value)}
            />
            <Tooltip
              content={
                TriageByYearTooltip as React.ComponentProps<
                  typeof Tooltip
                >["content"]
              }
              cursor={{ fill: "transparent" }}
            />
            {SERIES_KEYS.map((key) => (
              <Bar
                key={key}
                dataKey={key}
                name={TRIAGE_LABELS[key]}
                fill={TRIAGE_CHART_COLORS[key]}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`${entry.year}-${key}`}
                    fill={TRIAGE_CHART_COLORS[key]}
                    opacity={getBarOpacity(activeIndex, index)}
                  />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-[var(--space-md)]">
        {SERIES_KEYS.map((key) => (
          <span
            key={key}
            className="text-caption inline-flex items-center gap-[var(--space-xs)] text-ink-subtle"
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: TRIAGE_CHART_COLORS[key] }}
            />
            {TRIAGE_LABELS[key]}
          </span>
        ))}
      </div>

      <p className="text-caption text-ink-subtle">
        This compares triage outcomes, not agreement, because each finding has
        one hiveStatus value.
      </p>
    </div>
  )
})
