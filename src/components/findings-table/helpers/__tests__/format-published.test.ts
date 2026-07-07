import { describe, expect, it } from "vitest"

import { formatPublished } from "@/components/findings-table/helpers/format-published"

describe("formatPublished", () => {
  it("formats valid ISO dates", () => {
    const formatted = formatPublished("2024-06-15T12:00:00.000Z")
    expect(formatted).toMatch(/2024/)
    expect(formatted).toMatch(/Jun/)
  })

  it("returns the original string for invalid dates", () => {
    expect(formatPublished("not-a-date")).toBe("not-a-date")
  })
})
