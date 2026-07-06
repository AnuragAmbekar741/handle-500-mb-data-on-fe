export const PUBLISHED_YEAR_START = 2025
export const PUBLISHED_YEAR_END = 2015

export function getPublishedYearOptions(): number[] {
  const years: number[] = []
  for (let year = PUBLISHED_YEAR_START; year >= PUBLISHED_YEAR_END; year--) {
    years.push(year)
  }
  return years
}
