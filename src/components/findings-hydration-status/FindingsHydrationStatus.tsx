import { CircleCheck, Loader2, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { HydrationStatus } from "@/lib/db/hydrate"

type FindingsHydrationStatusProps = {
  status: HydrationStatus
  recordsLoaded: number
  errorMessage: string | null
  onRetry: () => void
}

export function FindingsHydrationStatus({
  status,
  recordsLoaded,
  errorMessage,
  onRetry,
}: FindingsHydrationStatusProps) {
  if (status === "error") {
    return (
      <div className="flex items-center gap-[var(--space-sm)]">
        <TriangleAlert
          className="size-3.5 shrink-0 text-ink-subtle"
          aria-hidden
        />
        <span className="text-caption text-ink-muted">
          {errorMessage ?? "Hydration failed"}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </div>
    )
  }

  if (status === "ready") {
    return (
      <div className="flex items-center gap-[var(--space-xs)]">
        <CircleCheck
          className="size-3.5 shrink-0 text-semantic-success"
          aria-hidden
        />
        <span className="text-caption text-ink-muted">
          Findings loaded successfully
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-[var(--space-xs)]">
      <Loader2
        className="size-3.5 shrink-0 animate-spin text-ink-subtle"
        aria-hidden
      />
      <div className="flex flex-col">
        <span className="text-caption text-ink-muted">
          Your findings are loading
        </span>
        {recordsLoaded > 0 ? (
          <span className="text-caption text-ink-subtle">
            {recordsLoaded.toLocaleString()} records
          </span>
        ) : null}
      </div>
    </div>
  )
}
