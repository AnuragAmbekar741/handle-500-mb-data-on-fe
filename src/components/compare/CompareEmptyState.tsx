import { GitCompare } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MAX_COMPARE_CVES, MIN_COMPARE_CVES } from "@/lib/compare/compare-url"
import { cn } from "@/lib/cn"

type CompareEmptyStateProps = {
  selectedCount: number
  onAddCve: () => void
  className?: string
}

export function CompareEmptyState({
  selectedCount,
  onAddCve,
  className,
}: CompareEmptyStateProps) {
  const needsMore = selectedCount < MIN_COMPARE_CVES

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-[var(--space-md)] rounded-lg border border-dashed border-hairline bg-canvas px-[var(--space-lg)] py-[var(--space-xl)] text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-lg bg-surface-2">
        <GitCompare aria-hidden className="size-5 text-ink-muted" />
      </div>
      <div className="flex max-w-md flex-col gap-[var(--space-xs)]">
        <p className="text-headline text-ink">
          {needsMore
            ? `Select ${MIN_COMPARE_CVES}–${MAX_COMPARE_CVES} CVEs to compare`
            : "Ready to compare"}
        </p>
        <p className="text-body text-ink-muted">
          {selectedCount === 0
            ? "Add CVEs to see side-by-side severity, triage, risk factors, and blast-radius overlap."
            : "Add one more CVE to start the comparison."}
        </p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onAddCve}>
        Add CVE
      </Button>
    </div>
  )
}
