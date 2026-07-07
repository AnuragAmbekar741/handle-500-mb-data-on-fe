import { beforeEach, describe, expect, it, vi } from "vitest"

import { getAnalytics } from "@/api/analytics"
import { getCveSummary, getCveSummaryManifest } from "@/api/cve-summary"
import { getChunkRecords, getManifest } from "@/api/vulnerabilities"

const fetchApi = vi.fn()
const fetchText = vi.fn()

vi.mock("@/lib/fetch", () => ({
  fetchApi: (...args: unknown[]) => fetchApi(...args),
  fetchText: (...args: unknown[]) => fetchText(...args),
}))

describe("api/analytics", () => {
  it("fetches analytics json", async () => {
    fetchApi.mockResolvedValue({ inventory: {} })
    await getAnalytics()
    expect(fetchApi).toHaveBeenCalledWith("/data/analytics/analytics.json")
  })
})

describe("api/cve-summary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("fetches cve summary manifest", async () => {
    fetchApi.mockResolvedValue({ summaries: [] })
    await getCveSummaryManifest()
    expect(fetchApi).toHaveBeenCalledWith("/data/cve-summary/manifest.json")
  })

  it("fetches encoded cve summary", async () => {
    fetchApi.mockResolvedValue({ cve: "CVE-2024-0001" })
    await getCveSummary("CVE-2024-0001")
    expect(fetchApi).toHaveBeenCalledWith(
      "/data/cve-summary/CVE-2024-0001.json"
    )
  })

  it("rejects invalid cve summary ids", async () => {
    await expect(getCveSummary("../evil")).rejects.toThrow(/Invalid summary id/)
  })
})

describe("api/vulnerabilities", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("fetches vulnerability manifest", async () => {
    fetchApi.mockResolvedValue({ chunks: [] })
    await getManifest()
    expect(fetchApi).toHaveBeenCalledWith("/data/vulnerabilities/manifest.json")
  })

  it("fetches and parses chunk records", async () => {
    fetchText.mockResolvedValue('{"id":"1"}\n')
    const records = await getChunkRecords("chunk-001.ndjson")
    expect(fetchText).toHaveBeenCalledWith("/data/vulnerabilities/chunk-001.ndjson")
    expect(records).toEqual([{ id: "1" }])
  })
})
