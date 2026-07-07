import { Box, Globe, LayoutGrid } from "lucide-react"

import {
  CompareSection,
  CompareSectionHeader,
} from "@/components/compare/CompareSection"
import type { CompareModel } from "@/lib/compare/build-compare-model"
import { cn } from "@/lib/cn"

type CompareOverlapAnalysisProps = {
  model: CompareModel
  className?: string
}

export function CompareOverlapAnalysis({
  model,
  className,
}: CompareOverlapAnalysisProps) {
  const { overlap } = model
  const cveCount = model.columns.length
  const hasContent =
    overlap.commonPackages.length > 0 ||
    overlap.pairImageOverlaps.length > 0 ||
    overlap.isolated !== null

  return (
    <CompareSection className={className}>
      <CompareSectionHeader
        title={
          <span className="inline-flex items-center gap-[var(--space-xs)]">
            Overlap analysis
            <span className="text-eyebrow rounded-full bg-primary/15 px-[var(--space-xs)] py-0.5 uppercase text-primary">
              BLAST RADIUS
            </span>
          </span>
        }
        subtitle="Where these CVEs hit the same environment"
      />

      {!hasContent ? (
        <p className="px-[var(--space-lg)] py-[var(--space-md)] text-body-sm text-ink-muted">
          No shared packages or images across the selected CVEs.
        </p>
      ) : (
        <div className="flex flex-col gap-[var(--space-md)] px-[var(--space-lg)] py-[var(--space-md)]">
          {overlap.commonPackages.length > 0 ? (
            <OverlapRow
              icon={<Box aria-hidden className="size-[15px] text-primary" />}
            >
              <p className="text-body-sm text-ink">
                <span className="text-mono">{overlap.commonPackages[0]}</span>
                {overlap.commonPackages.length === 1 ? (
                  <>
                    {" "}
                    affects{" "}
                    <span className="font-medium">all {cveCount} CVEs</span>
                  </>
                ) : (
                  <>
                    {" "}
                    and {overlap.commonPackages.length - 1} more affect{" "}
                    <span className="font-medium">all {cveCount} CVEs</span>
                  </>
                )}
              </p>
              <p className="text-caption text-ink-subtle">
                The common package driving every finding in this set
              </p>
            </OverlapRow>
          ) : null}

          {overlap.pairImageOverlaps.map((pair, pairIndex) => (
            <OverlapRow
              key={`${pair.cves[0]}-${pair.cves[1]}`}
              icon={
                <LayoutGrid
                  aria-hidden
                  className="size-[15px] text-severity-high"
                />
              }
              showDivider={
                overlap.commonPackages.length > 0 || pairIndex > 0
              }
            >
              <p className="text-body-sm text-ink">
                <span className="font-medium">{pair.count} images</span> hit by
                both <span className="text-mono">{pair.cves[0]}</span> &{" "}
                <span className="text-mono">{pair.cves[1]}</span>
              </p>
              <div className="text-caption flex flex-wrap gap-[var(--space-xs)] text-ink-subtle">
                {pair.images.map((image, index) => (
                  <span
                    key={image}
                    className="inline-flex items-center gap-[var(--space-xs)]"
                  >
                    {index > 0 ? (
                      <span className="text-ink-subtle">·</span>
                    ) : null}
                    <span className="text-mono text-ink">{image}</span>
                  </span>
                ))}
              </div>
            </OverlapRow>
          ))}

          {overlap.isolated ? (
            <OverlapRow
              icon={
                <Globe aria-hidden className="size-[15px] text-ink-subtle" />
              }
              showDivider
            >
              <p className="text-body-sm text-ink">
                <span className="text-mono">{overlap.isolated.cve}</span> shares{" "}
                <span className="font-medium">no images</span> with the others
              </p>
              <p className="text-caption text-ink-subtle">
                Isolated to{" "}
                <span className="text-mono">{overlap.isolated.repoLabel}</span>{" "}
                — different blast radius
              </p>
            </OverlapRow>
          ) : null}
        </div>
      )}
    </CompareSection>
  )
}

type OverlapRowProps = {
  icon: React.ReactNode
  children: React.ReactNode
  showDivider?: boolean
}

function OverlapRow({ icon, children, showDivider = false }: OverlapRowProps) {
  return (
    <>
      {showDivider ? <div className="h-px bg-hairline" /> : null}
      <div className="flex items-start gap-[var(--space-sm)]">
        <div className="flex size-[30px] shrink-0 items-center justify-center rounded-md bg-surface-3">
          {icon}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  )
}
