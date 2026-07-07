import { Check } from "lucide-react"

import { getRiskFactorColor } from "@/components/analytics-charts/helpers/chart-colors"
import {
  CompareSection,
  CompareSectionHeader,
} from "@/components/compare/CompareSection"
import type { CompareModel } from "@/lib/compare/build-compare-model"
import { cn } from "@/lib/cn"

type CompareRiskFactorsProps = {
  model: CompareModel
  className?: string
}

function matrixCellClass(columnIndex: number, isLastRow: boolean) {
  return cn(
    "border-b border-hairline",
    columnIndex > 0 && "border-l border-hairline",
    isLastRow && "border-b-0",
  )
}

export function CompareRiskFactors({ model, className }: CompareRiskFactorsProps) {
  const { columns, riskMatrix } = model
  const lastRowIndex = riskMatrix.length - 1

  return (
    <CompareSection className={className}>
      <CompareSectionHeader
        title="Risk factors"
        subtitle="Shared factors appear across all columns"
      />

      {riskMatrix.length === 0 ? (
        <p className="px-[var(--space-lg)] py-[var(--space-md)] text-body-sm text-ink-muted">
          No risk factors recorded
        </p>
      ) : (
        <div
          className="grid"
          style={{
            gridTemplateColumns: `1fr repeat(${columns.length}, 34px)`,
          }}
        >
          <div
            className={cn(
              matrixCellClass(0, false),
              "px-[var(--space-lg)] py-[var(--space-sm)]",
            )}
          />
          {columns.map((column, columnIndex) => (
            <div
              key={column.columnLabel}
              className={cn(
                matrixCellClass(columnIndex + 1, false),
                "text-mono flex items-center justify-center py-[var(--space-sm)] text-caption text-ink-subtle",
              )}
            >
              {column.columnLabel}
            </div>
          ))}

          {riskMatrix.map((row, rowIndex) => {
            const isLastRow = rowIndex === lastRowIndex

            return (
              <div key={row.factor} className="contents">
                <div
                  className={cn(
                    matrixCellClass(0, isLastRow),
                    "flex items-center gap-[var(--space-xs)] px-[var(--space-lg)] py-[var(--space-sm)] text-body-sm text-ink-muted",
                  )}
                >
                  {row.isShared ? (
                    <span
                      aria-hidden
                      className="size-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: getRiskFactorColor(row.factor),
                      }}
                    />
                  ) : null}
                  {row.factor}
                </div>
                {row.presence.map((present, columnIndex) => (
                  <div
                    key={`${row.factor}-${columnIndex}`}
                    className={cn(
                      matrixCellClass(columnIndex + 1, isLastRow),
                      "flex items-center justify-center text-semantic-success",
                    )}
                  >
                    {present ? (
                      <Check aria-hidden className="size-3.5" />
                    ) : (
                      <span className="text-caption text-ink-subtle">—</span>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </CompareSection>
  )
}
