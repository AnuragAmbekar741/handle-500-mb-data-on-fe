import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/cn"

type FindingsTablePaginationProps = {
  page: number
  pageSize: number
  totalRecords: number
  isLoading?: boolean
  onPageChange: (page: number) => void
  className?: string
}

export function FindingsTablePagination({
  page,
  pageSize,
  totalRecords,
  isLoading = false,
  onPageChange,
  className,
}: FindingsTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const start = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalRecords)
  const summary = isLoading
    ? "Loading findings…"
    : totalRecords === 0
      ? "No findings"
      : `Showing ${start.toLocaleString()}–${end.toLocaleString()} of ${totalRecords.toLocaleString()} findings`

  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-between gap-[var(--space-sm)] border-t border-hairline bg-canvas px-[var(--space-md)] py-3.5",
        className
      )}
    >
      <p className="text-caption text-ink-muted">{summary}</p>
      <div className="flex shrink-0 items-center gap-[var(--space-xs)]">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
          Previous
        </Button>
        <span className="text-caption text-ink-muted">
          Page {page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
