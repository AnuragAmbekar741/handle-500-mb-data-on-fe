import { Download, Loader2 } from "lucide-react"
import { useCallback, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { useExportPdf } from "@/hooks/export-pdf/use-export-pdf"
import { cn } from "@/lib/cn"

type ExportPdfButtonProps = {
  exportRootRef: RefObject<HTMLElement | null>
  filename: string
  disabled?: boolean
  className?: string
  onBeforeCapture?: () => Promise<void> | void
}

export function ExportPdfButton({
  exportRootRef,
  filename,
  disabled = false,
  className,
  onBeforeCapture,
}: ExportPdfButtonProps) {
  const getFilename = useCallback(() => filename, [filename])
  const { exportPdf, isExporting } = useExportPdf({
    getFilename,
    disabled,
    onBeforeCapture,
  })

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn(
        "h-[34px] w-fit gap-[var(--space-xs)] border-hairline bg-surface-2 px-[13px] text-[13px] font-medium",
        className,
      )}
      data-export-hide
      disabled={disabled || isExporting}
      onClick={() => exportPdf(exportRootRef)}
    >
      {isExporting ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        <Download aria-hidden className="size-4" />
      )}
      Export PDF
    </Button>
  )
}
