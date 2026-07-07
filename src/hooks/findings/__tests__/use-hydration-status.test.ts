// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useHydrationStatus } from "@/hooks/findings/use-hydration-status"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const hydrateDatabase = vi.fn()
const resetHydrationForRetry = vi.fn()
const getHydrationResumeState = vi.fn()

vi.mock("@/lib/db/hydrate", () => ({
  hydrateDatabase: (...args: unknown[]) => hydrateDatabase(...args),
  resetHydrationForRetry: (...args: unknown[]) => resetHydrationForRetry(...args),
  getHydrationResumeState: (...args: unknown[]) =>
    getHydrationResumeState(...args),
}))

const seedRecord: VulnerabilityRecord = {
  id: "seed-1",
  cve: "CVE-1",
  severity: "high",
  cvss: 8,
  riskFactors: [],
  published: "2024-01-01T00:00:00.000Z",
  packageName: "pkg",
  packageVersion: "1",
  packageType: "jar",
  status: "open",
  link: "https://example.com",
  owner: "system",
  groupName: "g",
  repoName: "r",
  imageName: "i",
  imageVersion: "1",
  exposed: false,
  criticalScore: 10,
  displayOrder: 0,
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe("useHydrationStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getHydrationResumeState.mockReturnValue({ lastCompletedChunk: 0 })
    hydrateDatabase.mockImplementation(async ({ onProgress }) => {
      onProgress?.({ recordsLoaded: 5, chunkIndex: 1, totalChunks: 1 })
    })
  })

  it("transitions to ready after successful hydration", async () => {
    const { result } = renderHook(() => useHydrationStatus([seedRecord]), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.status).toBe("ready")
    })

    expect(result.current.recordsLoaded).toBe(5)
    expect(hydrateDatabase).toHaveBeenCalled()
  })

  it("sets error status when hydration fails", async () => {
    hydrateDatabase.mockRejectedValue(new Error("hydration failed"))

    const { result } = renderHook(() => useHydrationStatus([seedRecord]), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.status).toBe("error")
    })

    expect(result.current.errorMessage).toBe("hydration failed")
  })

  it("retry resets hydration and resumes", async () => {
    const { result } = renderHook(() => useHydrationStatus([seedRecord]), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.status).toBe("ready")
    })

    result.current.retry()

    expect(resetHydrationForRetry).toHaveBeenCalled()
    expect(hydrateDatabase.mock.calls.length).toBeGreaterThan(1)
  })
})
