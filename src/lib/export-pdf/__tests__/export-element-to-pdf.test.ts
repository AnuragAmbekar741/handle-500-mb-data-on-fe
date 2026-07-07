// @vitest-environment happy-dom

import { beforeEach, describe, expect, it, vi } from "vitest"

import { exportElementToPdf } from "@/lib/export-pdf/export-element-to-pdf"

const addImage = vi.fn()
const addPage = vi.fn()
const save = vi.fn()

vi.mock("jspdf", () => ({
  jsPDF: vi.fn(function JsPDF() {
    return {
      addImage,
      addPage,
      save,
    }
  }),
}))

const toCanvas = vi.fn()

vi.mock("html-to-image", () => ({
  toCanvas: (...args: unknown[]) => toCanvas(...args),
}))

vi.mock("@/lib/export-pdf/prepare-element-for-export", () => ({
  prepareElementForExport: () => () => {},
}))

describe("exportElementToPdf", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { ready: Promise.resolve() },
    })

    const context = {
      drawImage: vi.fn(),
    }

    const canvas = {
      width: 800,
      height: 1200,
      getContext: vi.fn(() => context),
      toDataURL: vi.fn(() => "data:image/png;base64,abc"),
    }

    toCanvas.mockResolvedValue(canvas)

    const originalCreateElement = document.createElement.bind(document)
    vi.spyOn(document, "createElement").mockImplementation((tagName) => {
      if (tagName === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: vi.fn(() => context),
          toDataURL: vi.fn(() => "data:image/png;base64,slice"),
        } as unknown as HTMLCanvasElement
      }

      return originalCreateElement(tagName)
    })

    document.documentElement.style.setProperty("--canvas", "#010102")
  })

  it("renders canvas slices into a PDF and saves it", async () => {
    const element = document.createElement("div")

    await exportElementToPdf(element, { filename: "report.pdf" })

    expect(toCanvas).toHaveBeenCalled()
    expect(addImage).toHaveBeenCalled()
    expect(save).toHaveBeenCalledWith("report.pdf")
  })
})
