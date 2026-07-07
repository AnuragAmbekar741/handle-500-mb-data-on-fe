// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useHydrationStatus } from "@/hooks/findings/use-hydration-status"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const hydrateDatabase = vi.fn()

vi.mock("@/lib/db/hydrate", () => ({
  hydrateDatabase: (...args: unknown[]) => hydrateDatabase(...args),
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
  let reloadSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    reloadSpy = vi.spyOn(window.location, "reload").mockImplementation(() => {})
    hydrateDatabase.mockImplementation(async ({ onProgress }) => {
      onProgress?.({
        recordsLoaded: 5,
        currentChunk: 1,
        totalChunks: 1,
        chunkFile: "chunk-001.ndjson",
      })
    })
  })

  afterEach(() => {
    reloadSpy.mockRestore()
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

  it("retry reloads the page", async () => {
    const { result } = renderHook(() => useHydrationStatus([seedRecord]), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.status).toBe("ready")
    })

    result.current.retry()

    expect(reloadSpy).toHaveBeenCalledTimes(1)
  })

  it("auto-reloads when default view is ready with zero records", async () => {
    const { rerender } = renderHook(
      ({ totalRecords, isDefaultView, isFindingsSettled }) =>
        useHydrationStatus([seedRecord], {
          totalRecords,
          isDefaultView,
          isFindingsSettled,
        }),
      {
        wrapper: createWrapper(),
        initialProps: {
          totalRecords: 4,
          isDefaultView: true,
          isFindingsSettled: true,
        },
      }
    )

    await waitFor(() => {
      expect(reloadSpy).not.toHaveBeenCalled()
    })

    rerender({
      totalRecords: 0,
      isDefaultView: true,
      isFindingsSettled: true,
    })

    await waitFor(() => {
      expect(reloadSpy).toHaveBeenCalledTimes(1)
    })
  })

  it("does not auto-reload when filtered view is empty", async () => {
    const { rerender } = renderHook(
      ({ totalRecords, isDefaultView, isFindingsSettled }) =>
        useHydrationStatus([seedRecord], {
          totalRecords,
          isDefaultView,
          isFindingsSettled,
        }),
      {
        wrapper: createWrapper(),
        initialProps: {
          totalRecords: 4,
          isDefaultView: true,
          isFindingsSettled: true,
        },
      }
    )

    await waitFor(() => {
      expect(hydrateDatabase).toHaveBeenCalled()
    })

    rerender({
      totalRecords: 0,
      isDefaultView: false,
      isFindingsSettled: true,
    })

    await waitFor(() => {
      expect(reloadSpy).not.toHaveBeenCalled()
    })
  })

  it("does not auto-reload while findings query is unsettled", async () => {
    const { rerender } = renderHook(
      ({ totalRecords, isDefaultView, isFindingsSettled }) =>
        useHydrationStatus([seedRecord], {
          totalRecords,
          isDefaultView,
          isFindingsSettled,
        }),
      {
        wrapper: createWrapper(),
        initialProps: {
          totalRecords: 4,
          isDefaultView: true,
          isFindingsSettled: true,
        },
      }
    )

    await waitFor(() => {
      expect(hydrateDatabase).toHaveBeenCalled()
    })

    rerender({
      totalRecords: 0,
      isDefaultView: true,
      isFindingsSettled: false,
    })

    await waitFor(() => {
      expect(reloadSpy).not.toHaveBeenCalled()
    })
  })
})
