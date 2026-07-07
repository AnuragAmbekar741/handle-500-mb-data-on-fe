import { memo, useMemo } from "react"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import {
  CHART_TOOLTIP_STYLE,
  SEVERITY_CHART_COLORS,
  SEVERITY_LABELS,
} from "@/components/analytics-charts/helpers/chart-colors"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/cn"
import type { SeverityCounts } from "@/types/analytics/analytics"

type SeverityDonutProps = {
  severity?: SeverityCounts
  isLoading?: boolean
  isError?: boolean
  className?: string
}

const cardClasses =
  "flex min-h-[280px] min-w-0 flex-col gap-[var(--space-md)] rounded-lg border border-hairline bg-canvas p-[var(--space-lg)]"

function formatPercent(value: number, total: number) {
  if (total === 0) return "0%"
  return `${((value / total) * 100).toFixed(1)}%`
}

export const SeverityDonut = memo(function SeverityDonut({
  severity,
  isLoading = false,
  isError = false,
  className,
}: SeverityDonutProps) {
  const total = useMemo(() => {
    if (!severity) return 0
    return severity.critical + severity.high + severity.medium + severity.low
  }, [severity])

  const data = useMemo(() => {
    if (!severity) return []

    return (Object.keys(SEVERITY_LABELS) as Array<keyof SeverityCounts>).map(
      (key) => ({
        name: SEVERITY_LABELS[key],
        key,
        value: severity[key],
        fill: SEVERITY_CHART_COLORS[key],
        percent: formatPercent(severity[key], total),
      })
    )
  }, [severity, total])

  if (isLoading) {
    return (
      <div className={cn(cardClasses, className)}>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="min-h-[220px] flex-1 rounded-md" />
      </div>
    )
  }

  if (isError || !severity) {
    return (
      <div
        className={cn(cardClasses, "border-severity-critical/30 bg-severity-critical/10", className)}
        role="status"
        aria-label="Severity distribution: unable to load"
      >
        <p className="text-body-sm text-ink-muted">Severity Distribution</p>
        <p className="text-caption text-severity-critical flex flex-1 items-center justify-center">
          Unable to load
        </p>
      </div>
    )
  }

  return (
    <div className={cn(cardClasses, className)}>
      <p className="text-body-sm text-ink-muted">Severity Distribution</p>
      <div className="grid min-h-[220px] flex-1 grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2">
        <div className="min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={1}
                startAngle={90}
                endAngle={-270}
                stroke="var(--color-canvas)"
                strokeWidth={2}
              >
                {data.map((entry) => (
                  <Cell key={entry.key} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={CHART_TOOLTIP_STYLE}
                formatter={(value, name) => [
                  Number(value ?? 0).toLocaleString("en-US"),
                  String(name),
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul
          className="flex flex-col justify-center gap-[var(--space-sm)]"
          role="list"
          aria-label="Severity distribution breakdown"
        >
          {data.map((entry) => (
            <li
              key={entry.key}
              className="flex items-start gap-[var(--space-sm)]"
              aria-label={`${entry.name}: ${entry.value.toLocaleString("en-US")} findings, ${entry.percent}`}
            >
              <span
                className="mt-1 size-3 shrink-0 rounded-full"
                style={{ backgroundColor: entry.fill }}
                aria-hidden
              />
              <div className="flex min-w-0 items-center gap-2">
                <p className="text-body-sm text-ink">{entry.name} :</p>
                <p className="text-caption text-ink-subtle tabular-nums">
                  {entry.value.toLocaleString("en-US")} · {entry.percent}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
})
