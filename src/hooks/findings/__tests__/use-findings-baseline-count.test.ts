// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { createElement, type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useFindingsBaselineCount } from "@/hooks/findings/use-findings-baseline-count"
import { EMPTY_FINDINGS_FILTERS } from "@/types/findings-filter"

const getFindingsFilteredCount = vi.fn()

vi.mock("@/lib/db/findings", () => ({
  getFindingsFilteredCount: (...args: unknown[]) =>
    getFindingsFilteredCount(...args),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe("useFindingsBaselineCount", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getFindingsFilteredCount.mockResolvedValue(42)
  })

  it("queries filtered count without analysis exclusions", async () => {
    const { result } = renderHook(
      () => useFindingsBaselineCount(EMPTY_FINDINGS_FILTERS, "openssl"),
      { wrapper: createWrapper() }
    )

    await waitFor(() => {
      expect(result.current.data).toBe(42)
    })

    expect(getFindingsFilteredCount).toHaveBeenCalledWith({
      filters: EMPTY_FINDINGS_FILTERS,
      search: "openssl",
      analysisExclusions: { excludeManual: false, excludeAi: false },
    })
  })
})
