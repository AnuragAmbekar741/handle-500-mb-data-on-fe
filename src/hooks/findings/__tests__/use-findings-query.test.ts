// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useFindingsQuery } from "@/hooks/findings/use-findings-query"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const getFindingsSortedIds = vi.fn()
const getFindingsPage = vi.fn()
const isDefaultFindingsView = vi.fn()

vi.mock("@/lib/db/findings", () => ({
  getFindingsSortedIds: (...args: unknown[]) => getFindingsSortedIds(...args),
  getFindingsPage: (...args: unknown[]) => getFindingsPage(...args),
  isDefaultFindingsView: (...args: unknown[]) => isDefaultFindingsView(...args),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe("useFindingsQuery", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getFindingsPage.mockResolvedValue({
      records: [],
      totalRecords: 0,
      criticalRecordIds: [],
    })
    getFindingsSortedIds.mockResolvedValue(["id-1", "id-2"])
  })

  it("loads default view without sortedIds query", async () => {
    isDefaultFindingsView.mockReturnValue(true)

    const { result } = renderHook(
      () => useFindingsQuery(1, 10, EMPTY_FINDINGS_FILTERS, ""),
      { wrapper: createWrapper() }
    )

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(getFindingsSortedIds).not.toHaveBeenCalled()
    expect(getFindingsPage).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      filters: EMPTY_FINDINGS_FILTERS,
      search: "",
      analysisExclusions: { excludeManual: false, excludeAi: false },
      sortedIds: undefined,
    })
  })

  it("waits for sortedIds before loading filtered page", async () => {
    isDefaultFindingsView.mockReturnValue(false)

    const { result } = renderHook(
      () =>
        useFindingsQuery(1, 10, {
          ...EMPTY_FINDINGS_FILTERS,
          severity: ["high"],
        }, ""),
      { wrapper: createWrapper() }
    )

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(getFindingsSortedIds).toHaveBeenCalled()
    expect(getFindingsPage).toHaveBeenCalledWith(
      expect.objectContaining({ sortedIds: ["id-1", "id-2"] })
    )
  })

  it("surfaces sortedIds query errors", async () => {
    isDefaultFindingsView.mockReturnValue(false)
    getFindingsSortedIds.mockRejectedValue(new Error("sorted ids failed"))

    const { result } = renderHook(
      () =>
        useFindingsQuery(1, 10, {
          ...EMPTY_FINDINGS_FILTERS,
          severity: ["high"],
        }, ""),
      { wrapper: createWrapper() }
    )

    await waitFor(() => {
      expect(result.current.error).toBeInstanceOf(Error)
    })
  })
})
