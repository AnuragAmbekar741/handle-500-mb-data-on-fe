function parsePublishedYear(value: string | null): number | null {
  if (!value) {
    return null
  }

  const first = value
    .split(",")
    .map((item) => item.trim())
    .find((item) => item.length > 0)

  if (!first) {
    return null
  }

  const year = Number(first)
  if (Number.isNaN(year) || !/^\d{4}$/.test(String(year))) {
    return null
  }

  return year
}

export function parseAnalyticsPublishedFromSearchParams(
  params: URLSearchParams,
): number | null {
  return parsePublishedYear(params.get("published"))
}

export function serializeAnalyticsPublishedToSearchParams(
  year: number | null,
): URLSearchParams {
  const params = new URLSearchParams()

  if (year !== null) {
    params.set("published", String(year))
  }

  return params
}
