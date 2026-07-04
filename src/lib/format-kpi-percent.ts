export type KpiPercentStyle = "of-total" | "excluded" | "none"

export function getKpiPercent(value: number, total: number): number {
  if (total <= 0) return 0
  return (value / total) * 100
}

function formatPercentValue(percent: number): string {
  return percent.toFixed(1).replace(/\.0$/, "")
}

export function formatKpiPercent(
  value: number,
  total: number,
  style: KpiPercentStyle,
): string | undefined {
  if (style === "none") return undefined

  const formatted = formatPercentValue(getKpiPercent(value, total))

  if (style === "excluded") {
    return `${formatted}% excluded`
  }

  return `${formatted}% of total`
}
