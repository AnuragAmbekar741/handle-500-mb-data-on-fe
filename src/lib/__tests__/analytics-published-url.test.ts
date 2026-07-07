import { describe, expect, it } from "vitest"

import {
  parseAnalyticsPublishedFromSearchParams,
  serializeAnalyticsPublishedToSearchParams,
} from "@/lib/analytics-published-url"

describe("analytics-published-url", () => {
  it("parses a valid published year", () => {
    const params = new URLSearchParams("published=2024")
    expect(parseAnalyticsPublishedFromSearchParams(params)).toBe(2024)
  })

  it("returns null for missing or invalid values", () => {
    expect(parseAnalyticsPublishedFromSearchParams(new URLSearchParams())).toBe(
      null
    )
    expect(
      parseAnalyticsPublishedFromSearchParams(
        new URLSearchParams("published=abc")
      )
    ).toBe(null)
  })

  it("serializes published year to search params", () => {
    expect(
      serializeAnalyticsPublishedToSearchParams(2024).toString()
    ).toBe("published=2024")
    expect(
      serializeAnalyticsPublishedToSearchParams(null).toString()
    ).toBe("")
  })
})
