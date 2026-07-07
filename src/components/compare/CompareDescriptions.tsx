import {
  CompareSection,
  CompareSectionHeader,
} from "@/components/compare/CompareSection"
import type { CompareModel } from "@/lib/compare/build-compare-model"
import { cn } from "@/lib/cn"

type CompareDescriptionsProps = {
  model: CompareModel
  className?: string
}

export function CompareDescriptions({
  model,
  className,
}: CompareDescriptionsProps) {
  const columnCount = model.columns.length

  return (
    <CompareSection className={className}>
      <CompareSectionHeader title="Descriptions" />
      <div
        className="grid gap-[var(--space-lg)] px-[var(--space-lg)] py-[var(--space-md)]"
        style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
      >
        {model.columns.map((column) => (
          <div key={column.summary.cve} className="min-w-0">
            <p className="text-mono mb-[var(--space-xs)] text-ink-subtle">
              {column.summary.cve}
            </p>
            <p className="text-body-sm max-w-prose text-ink-muted">
              {column.summary.description || "—"}
            </p>
          </div>
        ))}
      </div>
    </CompareSection>
  )
}
