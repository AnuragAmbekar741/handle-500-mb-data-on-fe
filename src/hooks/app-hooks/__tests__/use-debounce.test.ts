// @vitest-environment happy-dom

import { act, createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DEBOUNCE_MS, useDebounce } from "@/hooks/app-hooks/use-debounce"

function createDebouncedProbe(initial: string) {
  let debounced = initial
  const container = document.createElement("div")
  let root: Root | null = null

  function Probe({ value }: { value: string }) {
    debounced = useDebounce(value)
    return null
  }

  function render(value: string) {
    act(() => {
      if (!root) {
        root = createRoot(container)
      }
      root.render(createElement(Probe, { value }))
    })
  }

  function unmount() {
    act(() => {
      root?.unmount()
      root = null
    })
  }

  render(initial)

  return {
    getDebounced: () => debounced,
    render,
    unmount,
  }
}

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns the initial value immediately", () => {
    const probe = createDebouncedProbe("hello")
    expect(probe.getDebounced()).toBe("hello")
    probe.unmount()
  })

  it("updates after the debounce delay", () => {
    const probe = createDebouncedProbe("a")

    probe.render("b")
    expect(probe.getDebounced()).toBe("a")

    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS)
    })

    expect(probe.getDebounced()).toBe("b")
    probe.unmount()
  })

  it("only emits the last value after rapid changes", () => {
    const probe = createDebouncedProbe("")

    probe.render("a")
    probe.render("ab")
    probe.render("abc")

    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS)
    })

    expect(probe.getDebounced()).toBe("abc")
    probe.unmount()
  })

  it("cancels pending updates on unmount", () => {
    const probe = createDebouncedProbe("start")

    probe.render("next")
    probe.unmount()

    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS)
    })

    expect(probe.getDebounced()).toBe("start")
  })
})
