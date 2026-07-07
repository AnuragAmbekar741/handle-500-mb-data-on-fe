// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from "vitest"

import { prepareElementForExport } from "@/lib/export-pdf/prepare-element-for-export"

describe("prepareElementForExport", () => {
  const roots: HTMLElement[] = []

  afterEach(() => {
    for (const root of roots) {
      root.remove()
    }
    roots.length = 0
  })

  it("hides and restores data-export-hide elements", () => {
    const root = document.createElement("div")
    const hidden = document.createElement("button")
    hidden.setAttribute("data-export-hide", "")
    root.appendChild(hidden)
    document.body.appendChild(root)
    roots.push(root)

    const cleanup = prepareElementForExport(root)
    expect(hidden.style.visibility).toBe("hidden")

    cleanup()
    expect(hidden.style.visibility).toBe("")
  })

  it("inlines var() fills on svg descendants and restores them", () => {
    document.documentElement.style.setProperty("--color-severity-critical", "#e5484d")

    const root = document.createElement("div")
    root.innerHTML = `
      <svg>
        <circle fill="var(--color-severity-critical)" />
      </svg>
    `
    document.body.appendChild(root)
    roots.push(root)

    const circle = root.querySelector("circle")
    expect(circle).not.toBeNull()

    const cleanup = prepareElementForExport(root)
    expect(circle?.getAttribute("fill")).toBe("#e5484d")

    cleanup()
    expect(circle?.getAttribute("fill")).toBe("var(--color-severity-critical)")

    document.documentElement.style.removeProperty("--color-severity-critical")
  })
})
