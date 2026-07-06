import { useCallback, useState, type RefObject } from "react"
import { toast } from "sonner"

import { exportElementToPdf } from "@/lib/export-pdf/export-element-to-pdf"

export type UseExportPdfOptions = {
  getFilename: () => string
  disabled?: boolean
  onBeforeCapture?: () => Promise<void> | void
}

export function useExportPdf({
  getFilename,
  disabled = false,
  onBeforeCapture,
}: UseExportPdfOptions) {
  const [isExporting, setIsExporting] = useState(false)

  const exportPdf = useCallback(
    async (rootRef: RefObject<HTMLElement | null>) => {
      if (disabled || isExporting) {
        return
      }

      const element = rootRef.current
      if (!element) {
        toast.error("Nothing to export")
        return
      }

      setIsExporting(true)

      try {
        await onBeforeCapture?.()
        await exportElementToPdf(element, { filename: getFilename() })
        toast.success("PDF exported")
      } catch {
        toast.error("Failed to export PDF")
      } finally {
        setIsExporting(false)
      }
    },
    [disabled, getFilename, isExporting, onBeforeCapture],
  )

  return { exportPdf, isExporting }
}
