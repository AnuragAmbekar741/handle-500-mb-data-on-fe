export function formatCompactNumber(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? "-" : ""

  if (abs < 1_000) {
    return `${sign}${abs.toLocaleString("en-US")}`
  }

  if (abs < 1_000_000) {
    const thousands = abs / 1_000
    const formatted =
      thousands >= 100
        ? Math.round(thousands).toString()
        : thousands.toFixed(1).replace(/\.0$/, "")
    return `${sign}${formatted}K`
  }

  const millions = abs / 1_000_000
  const formatted =
    millions >= 100
      ? Math.round(millions).toString()
      : millions.toFixed(1).replace(/\.0$/, "")
  return `${sign}${formatted}M`
}
