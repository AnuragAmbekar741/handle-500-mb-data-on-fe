import { useMemo, useRef, useState } from "react"
import { CompareCvePicker } from "@/components/compare/CompareCvePicker"
import { CompareDescriptions } from "@/components/compare/CompareDescriptions"
import { CompareEmptyState } from "@/components/compare/CompareEmptyState"
import { CompareGrid } from "@/components/compare/CompareGrid"
import { CompareOverlapAnalysis } from "@/components/compare/CompareOverlapAnalysis"
import { CompareRiskFactors } from "@/components/compare/CompareRiskFactors"
import { CompareSection } from "@/components/compare/CompareSection"
import { AppToolbar } from "@/components/app-toolbar/AppToolbar"
import { ExportPdfButton } from "@/components/export-pdf/ExportPdfButton"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCompareCvesUrl } from "@/hooks/compare/use-compare-cves-url"
import { useCompareSummariesQuery } from "@/hooks/compare/use-compare-summaries-query"
import { buildCompareModel } from "@/lib/compare/build-compare-model"
import { MIN_COMPARE_CVES } from "@/lib/compare/compare-url"
import { PageLayout } from "@/layout/PageLayout"

export default function ComparePage() {
  const exportRef = useRef<HTMLDivElement>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [selectedCves, setSelectedCves] = useCompareCvesUrl()
  const { data, isLoading, isError, isReady, queries, chipSummaries } =
    useCompareSummariesQuery(selectedCves)

  const hasEnoughCves = selectedCves.length >= MIN_COMPARE_CVES
  const model = useMemo(
    () => (data ? buildCompareModel(data) : null),
    [data],
  )

  const exportFilename =
    selectedCves.length > 0
      ? `compare-${selectedCves.join("-")}.pdf`
      : "compare.pdf"

  function requestAddCve() {
    setPickerOpen(true)
  }

  return (
    <PageLayout className="overflow-hidden p-0">
      <div className="flex min-h-0 flex-1 flex-col">
        <AppToolbar
          end={
            <ExportPdfButton
              exportRootRef={exportRef}
              filename={exportFilename}
              disabled={!isReady || isLoading || isError || !model}
            />
          }
        >
          <span className="text-caption text-ink-subtle">CVE comparison</span>
        </AppToolbar>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-[var(--space-lg)]">
          <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-[var(--space-lg)]">
            <div>
              <h1 className="text-headline text-ink">Compare vulnerabilities</h1>
              <p className="mt-[var(--space-xs)] text-body-sm text-ink-muted">
                Side-by-side CVE comparison with blast-radius overlap
              </p>
            </div>

            <CompareCvePicker
              selectedCves={selectedCves}
              chipSummaries={chipSummaries}
              onChange={setSelectedCves}
              pickerOpen={pickerOpen}
              onPickerOpenChange={setPickerOpen}
            />

            {!hasEnoughCves ? (
              <CompareEmptyState
                selectedCount={selectedCves.length}
                onAddCve={requestAddCve}
              />
            ) : isLoading ? (
              <CompareLoadingSkeleton columnCount={selectedCves.length} />
            ) : isError ? (
              <CompareLoadError
                selectedCves={selectedCves}
                queries={queries}
                onChange={setSelectedCves}
              />
            ) : model ? (
              <div
                ref={exportRef}
                data-export-root
                className="flex flex-col gap-[var(--space-lg)]"
              >
                <CompareGrid model={model} />
                <div className="grid gap-[var(--space-lg)] lg:grid-cols-2">
                  <CompareRiskFactors model={model} />
                  <CompareOverlapAnalysis model={model} />
                </div>
                <CompareDescriptions model={model} />
                <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)] text-caption text-ink-subtle">
                  <span>
                    Source · National Vulnerability Database · aggregated CVE
                    summaries
                  </span>
                  <span className="text-mono">
                    {selectedCves.length} CVEs compared
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

type CompareLoadErrorProps = {
  selectedCves: string[]
  queries: ReturnType<typeof useCompareSummariesQuery>["queries"]
  onChange: (next: string[]) => void
}

function CompareLoadError({
  selectedCves,
  queries,
  onChange,
}: CompareLoadErrorProps) {
  const failedCves = queries
    .map((query, index) => ({
      cveId: selectedCves[index]!,
      isError: query.isError,
      refetch: query.refetch,
    }))
    .filter((item) => item.isError)

  return (
    <CompareSection className="p-[var(--space-lg)]">
      <p className="text-body-sm text-ink-muted">
        Could not load one or more CVE summaries. Run{" "}
        <code className="text-mono">npm run generate:cve-summary</code> if data
        is missing.
      </p>
      <div className="mt-[var(--space-sm)] flex flex-col gap-[var(--space-sm)]">
        {failedCves.map((item) => (
          <div
            key={item.cveId}
            className="flex flex-wrap items-center gap-[var(--space-sm)]"
          >
            <span className="text-mono text-ink">{item.cveId}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => item.refetch()}
            >
              Retry
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                onChange(selectedCves.filter((cve) => cve !== item.cveId))
              }
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
    </CompareSection>
  )
}

function CompareLoadingSkeleton({ columnCount }: { columnCount: number }) {
  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <Skeleton className="h-72 w-full" />
      <div className="grid gap-[var(--space-lg)] lg:grid-cols-2">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
      <Skeleton
        className="h-40 w-full"
        style={{ maxWidth: `${columnCount * 280}px` }}
      />
    </div>
  )
}
