import { describe, expect, it } from "vitest"

import {
  MAX_COMPARE_CVES,
  parseCompareCvesFromSearchParams,
  parseCompareCvesParam,
  serializeCompareCves,
} from "@/lib/compare/compare-url"

describe("compare-url", () => {
  it("parses comma-separated CVE ids preserving order", () => {
    expect(
      parseCompareCvesParam("CVE-2024-22262,CVE-2024-22243,CVE-2023-20860"),
    ).toEqual(["CVE-2024-22262", "CVE-2024-22243", "CVE-2023-20860"])
  })

  it("dedupes and caps at max compare count", () => {
    expect(
      parseCompareCvesParam(
        "CVE-2024-22262, CVE-2024-22262, CVE-2024-22243, CVE-2023-20860, CVE-2020-1234",
      ),
    ).toEqual(["CVE-2024-22262", "CVE-2024-22243", "CVE-2023-20860"])
    expect(MAX_COMPARE_CVES).toBe(3)
  })

  it("skips invalid CVE ids", () => {
    expect(
      parseCompareCvesParam("CVE-2024-22262,not-a-cve,CVE-2024-22243"),
    ).toEqual(["CVE-2024-22262", "CVE-2024-22243"])
  })

  it("serializes selected CVEs to search params", () => {
    const params = serializeCompareCves([
      "CVE-2024-22262",
      "CVE-2024-22243",
    ])
    expect(params.get("cves")).toBe("CVE-2024-22262,CVE-2024-22243")
  })

  it("returns empty params when no valid CVEs", () => {
    const params = serializeCompareCves([])
    expect(params.toString()).toBe("")
  })

  it("round-trips through URLSearchParams", () => {
    const input = ["CVE-2024-22262", "CVE-2024-22243"]
    const params = serializeCompareCves(input)
    expect(parseCompareCvesFromSearchParams(params)).toEqual(input)
  })
})
