import { aggregateTrendByYear } from "@/components/analytics-charts/helpers/aggregate-trend-by-year"
import type { TrendMonth } from "@/types/analytics/analytics"

export type TrendPoint = {
  label: string
  total: number
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

export function buildFilteredTrend(
  trendByMonth: TrendMonth[],
  publishedYear: number | null,
): TrendPoint[] {
  if (publishedYear === null) {
    return aggregateTrendByYear(trendByMonth).map(({ year, total }) => ({
      label: year,
      total,
    }))
  }

  const totalsByMonth = new Map(
    trendByMonth.map(({ month, total }) => [month, total]),
  )

  return MONTH_LABELS.map((label, index) => {
    const month = `${publishedYear}-${String(index + 1).padStart(2, "0")}`
    return {
      label,
      total: totalsByMonth.get(month) ?? 0,
    }
  })
}
