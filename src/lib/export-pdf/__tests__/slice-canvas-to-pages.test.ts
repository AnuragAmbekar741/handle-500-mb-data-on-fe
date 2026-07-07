import { describe, expect, it } from "vitest"

import { computeCanvasSliceHeights } from "@/lib/export-pdf/slice-canvas-to-pages"

describe("computeCanvasSliceHeights", () => {
  it("returns a single slice when content fits on one page", () => {
    const slices = computeCanvasSliceHeights(800, 400, 515, 762)

    expect(slices).toHaveLength(1)
    expect(slices[0]).toEqual({
      sourceY: 0,
      sourceHeight: 400,
      displayHeightPt: 257.5,
    })
  })

  it("splits tall canvases across multiple pages", () => {
    const slices = computeCanvasSliceHeights(800, 2400, 515, 762)

    expect(slices.length).toBeGreaterThan(1)
    expect(slices[0]?.sourceY).toBe(0)
    expect(slices.at(-1)?.sourceY).toBeGreaterThan(0)

    const totalSourceHeight = slices.reduce(
      (total, slice) => total + slice.sourceHeight,
      0,
    )
    expect(totalSourceHeight).toBe(2400)
  })

  it("returns an empty array for invalid dimensions", () => {
    expect(computeCanvasSliceHeights(0, 100, 515, 762)).toEqual([])
    expect(computeCanvasSliceHeights(100, 0, 515, 762)).toEqual([])
  })
})
