import type { TrendMonth } from "@/types/analytics/analytics"

export type TrendYear = {
  year: string
  total: number
}

export function aggregateTrendByYear(trendByMonth: TrendMonth[]): TrendYear[] {
  if (trendByMonth.length === 0) return []

  const byYear = new Map<string, number>()

  for (const { month, total } of trendByMonth) {
    const year = month.slice(0, 4)
    if (!/^\d{4}$/.test(year)) continue
    byYear.set(year, (byYear.get(year) ?? 0) + total)
  }

  return [...byYear.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, total]) => ({ year, total }))
}
