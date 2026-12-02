import { Check, X } from "lucide-react"

import {
  CompareSection,
} from "@/components/compare/CompareSection"
import {
  CVSS_RING_CIRCUMFERENCE,
  cvssRingDashOffset,
  getSeverityColor,
} from "@/components/findings-table/hover-card/helpers/detail-card-badge-styles"
import { SEVERITY_CONFIG } from "@/components/findings-table/helpers/severity-styles"
import { Badge } from "@/components/ui/badge"
import type { CompareModel } from "@/lib/compare/build-compare-model"
import { cn } from "@/lib/cn"

type CompareGridProps = {
  model: CompareModel
  className?: string
}

function gridCellClass(columnIndex: number, isLastRow: boolean) {
  return cn(
    "border-b border-hairline px-[var(--space-lg)] py-[var(--space-md)]",
    columnIndex > 0 && "border-l border-hairline",
    isLastRow && "border-b-0",
  )
}

function headerCellClass(columnIndex: number) {
  return cn(
    "border-b border-hairline bg-surface-2 px-[var(--space-lg)] py-[var(--space-lg)]",
    columnIndex > 0 && "border-l border-hairline",
  )
}

function CvssRing({
  cvss,
  severityColor,
}: {
  cvss: number
  severityColor: string
}) {
  return (
    <div className="relative size-11 shrink-0">
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth="4"
        />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke={severityColor}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CVSS_RING_CIRCUMFERENCE}
          strokeDashoffset={cvssRingDashOffset(cvss)}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <div className="text-mono absolute inset-0 flex items-center justify-center text-ink">
        {cvss.toFixed(1)}
      </div>
    </div>
  )
}

type MetricCellProps = {
  value: React.ReactNode
  isMost?: boolean
  muted?: boolean
}

function MetricCell({ value, isMost, muted }: MetricCellProps) {
  return (
    <>
      <span
        className={cn(
          "text-mono tabular-nums",
          isMost ? "text-severity-high" : muted ? "text-ink-subtle" : "text-ink",
        )}
      >
        {value}
      </span>
      {isMost ? (
        <span className="text-caption ml-[var(--space-xs)] text-severity-high">
          most
        </span>
      ) : null}
    </>
  )
}

export function CompareGrid({ model, className }: CompareGridProps) {
  const columnCount = model.columns.length
  const gridTemplate = `minmax(140px, 1.1fr) repeat(${columnCount}, minmax(0, 1fr))`

  const attributeRows = [
    {
      label: "Findings",
      render: (index: number) => (
        <MetricCell
          value={model.columns[index]!.summary.findingCount}
          isMost={model.columns[index]!.isMostFindings}
        />
      ),
    },
    {
      label: "Affected images",
      render: (index: number) => (
        <MetricCell value={model.columns[index]!.summary.uniqueImages} />
      ),
    },
    {
      label: "Repositories",
      render: (index: number) => (
        <MetricCell value={model.columns[index]!.summary.uniqueRepos} />
      ),
    },
    {
      label: "Fix available",
      render: (index: number) => {
        const hasFix = model.columns[index]!.summary.hasFix
        return (
          <span
            className={cn(
              "text-body-sm inline-flex items-center gap-[var(--space-xs)]",
              hasFix ? "text-semantic-success" : "text-severity-high",
            )}
          >
            {hasFix ? (
              <Check aria-hidden className="size-3.5" />
            ) : (
              <X aria-hidden className="size-3.5" />
            )}
            {hasFix ? "Yes" : "No fix"}
          </span>
        )
      },
    },
    {
      label: "Untriaged",
      render: (index: number) => (
        <MetricCell
          value={model.columns[index]!.summary.hiveStatusBreakdown.untriaged}
          isMost={model.columns[index]!.isMostUntriaged}
        />
      ),
    },
    {
      label: "AI — no risk",
      render: (index: number) => (
        <MetricCell
          value={model.columns[index]!.summary.hiveStatusBreakdown.aiNorisk}
          muted
        />
      ),
    },
    {
      label: "Manual — no risk",
      render: (index: number) => (
        <MetricCell
          value={model.columns[index]!.summary.hiveStatusBreakdown.manualNorisk}
          muted
        />
      ),
    },
  ]

  const lastRowIndex = attributeRows.length - 1

  return (
    <CompareSection className={className}>
      <div className="grid" style={{ gridTemplateColumns: gridTemplate }}>
        <div className={headerCellClass(0)}>
          <span className="text-eyebrow uppercase text-ink-subtle">
            Attribute
          </span>
        </div>
        {model.columns.map((column, columnIndex) => {
          const { label, badgeClass } =
            SEVERITY_CONFIG[column.summary.maxSeverity]
          const severityColor = getSeverityColor(column.summary.maxSeverity)

          return (
            <div
              key={column.summary.cve}
              className={headerCellClass(columnIndex + 1)}
            >
              <div className="flex items-start justify-between gap-[var(--space-sm)]">
                <div className="min-w-0">
                  <a
                    href={column.summary.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-mono text-ink no-underline hover:underline"
                  >
                    {column.summary.cve}
                  </a>
                  <div className="mt-[var(--space-xs)]">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-caption gap-[var(--space-xs)]",
                        badgeClass,
                      )}
                    >
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: severityColor }}
                      />
                      {label}
                    </Badge>
                  </div>
                </div>
                <CvssRing
                  cvss={column.summary.maxCvss}
                  severityColor={severityColor}
                />
              </div>
            </div>
          )
        })}

        {attributeRows.map((row, rowIndex) => {
          const isLastRow = rowIndex === lastRowIndex

          return (
            <div key={row.label} className="contents">
              <div
                className={cn(
                  gridCellClass(0, isLastRow),
                  "flex items-center text-body-sm text-ink-muted",
                )}
              >
                {row.label}
              </div>
              {model.columns.map((column, columnIndex) => {
                const isMost =
                  row.label === "Findings"
                    ? column.isMostFindings
                    : row.label === "Untriaged"
                      ? column.isMostUntriaged
                      : false

                return (
                  <div
                    key={`${column.summary.cve}-${row.label}`}
                    className={cn(
                      gridCellClass(columnIndex + 1, isLastRow),
                      isMost && "bg-severity-high/10",
                    )}
                  >
                    {row.render(columnIndex)}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </CompareSection>
  )
}
