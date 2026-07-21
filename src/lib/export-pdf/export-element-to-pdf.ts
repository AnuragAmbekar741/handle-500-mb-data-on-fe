import { toCanvas } from "html-to-image"
import { jsPDF } from "jspdf"

import { prepareElementForExport } from "@/lib/export-pdf/prepare-element-for-export"
import { computeCanvasSliceHeights } from "@/lib/export-pdf/slice-canvas-to-pages"

const A4_WIDTH_PT = 595.28
const A4_HEIGHT_PT = 841.89

export type ExportElementToPdfOptions = {
  filename: string
  format?: "a4"
  marginPt?: number
}

function getCanvasBackgroundColor(): string {
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--canvas")
      .trim() || "#010102"
  )
}

export async function exportElementToPdf(
  element: HTMLElement,
  options: ExportElementToPdfOptions
): Promise<void> {
  await document.fonts.ready

  const marginPt = options.marginPt ?? 40
  const backgroundColor = getCanvasBackgroundColor()
  const cleanup = prepareElementForExport(element)

  try {
    const canvas = await toCanvas(element, {
      pixelRatio: 2,
      backgroundColor,
    })

    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" })
    const contentWidthPt = A4_WIDTH_PT - marginPt * 2
    const contentHeightPt = A4_HEIGHT_PT - marginPt * 2
    const slices = computeCanvasSliceHeights(
      canvas.width,
      canvas.height,
      contentWidthPt,
      contentHeightPt
    )

    if (slices.length === 0) {
      throw new Error("Export produced an empty canvas")
    }

    const sliceContext = canvas.getContext("2d")
    if (!sliceContext) {
      throw new Error("Could not read export canvas")
    }

    for (let index = 0; index < slices.length; index++) {
      const slice = slices[index]!
      if (index > 0) {
        pdf.addPage()
      }

      const sliceCanvas = document.createElement("canvas")
      sliceCanvas.width = canvas.width
      sliceCanvas.height = slice.sourceHeight

      const context = sliceCanvas.getContext("2d")
      if (!context) {
        throw new Error("Could not create export slice canvas")
      }

      context.drawImage(
        canvas,
        0,
        slice.sourceY,
        canvas.width,
        slice.sourceHeight,
        0,
        0,
        canvas.width,
        slice.sourceHeight
      )

      pdf.addImage(
        sliceCanvas.toDataURL("image/png"),
        "PNG",
        marginPt,
        marginPt,
        contentWidthPt,
        slice.displayHeightPt
      )
    }

    pdf.save(options.filename)
  } finally {
    cleanup()
  }
}
