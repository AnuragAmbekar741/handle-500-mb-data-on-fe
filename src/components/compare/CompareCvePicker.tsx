import { Plus, Search, X } from "lucide-react"
import { useMemo, useState } from "react"

import { getSeverityColor } from "@/components/findings-table/hover-card/helpers/detail-card-badge-styles"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useDebounce } from "@/hooks/app/use-debounce"
import { useCveSummaryManifestQuery } from "@/hooks/cve/use-cve-summary-manifest-query"
import { MAX_COMPARE_CVES } from "@/lib/compare/compare-url"
import { cn } from "@/lib/cn"
import type { CveSummary, Severity } from "@/types/vulnerability/vulnerability"

type CompareCveChip = {
  cveId: string
  severity?: Severity
}

type CompareCvePickerProps = {
  selectedCves: string[]
  chipSummaries: {
    cveId: string
    summary?: CveSummary
  }[]
  onChange: (next: string[]) => void
  pickerOpen?: boolean
  onPickerOpenChange?: (open: boolean) => void
  className?: string
}

export function CompareCvePicker({
  selectedCves,
  chipSummaries,
  onChange,
  pickerOpen,
  onPickerOpenChange,
  className,
}: CompareCvePickerProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = pickerOpen ?? internalOpen
  const setOpen = onPickerOpenChange ?? setInternalOpen
  const [inputValue, setInputValue] = useState("")
  const debouncedQuery = useDebounce(inputValue)
  const { data: manifest, isLoading: isManifestLoading } =
    useCveSummaryManifestQuery()

  const chips: CompareCveChip[] = selectedCves.map((cveId) => {
    const summary = chipSummaries.find((chip) => chip.cveId === cveId)?.summary
    return { cveId, severity: summary?.maxSeverity }
  })

  const availableCves = useMemo(() => {
    const selected = new Set(selectedCves)
    const allCves = manifest?.files.map((file) => file.cve) ?? []
    const query = debouncedQuery.trim().toLowerCase()

    return allCves
      .filter((cve) => !selected.has(cve))
      .filter((cve) => (query ? cve.toLowerCase().includes(query) : true))
      .slice(0, 50)
  }, [debouncedQuery, manifest, selectedCves])

  const canAddMore = selectedCves.length < MAX_COMPARE_CVES

  function handleAdd(cveId: string) {
    if (!canAddMore) return
    onChange([...selectedCves, cveId])
    setInputValue("")
    if (selectedCves.length + 1 >= MAX_COMPARE_CVES) {
      setOpen(false)
    }
  }

  function handleRemove(cveId: string) {
    onChange(selectedCves.filter((cve) => cve !== cveId))
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-[var(--space-md)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
        <span className="text-eyebrow uppercase text-ink-subtle">
          Comparing
        </span>
        {chips.map((chip) => (
          <span
            key={chip.cveId}
            className="text-mono inline-flex h-8 items-center gap-[var(--space-xs)] rounded-full border border-hairline bg-surface-2 px-[11px] text-ink"
          >
            {chip.severity ? (
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: getSeverityColor(chip.severity) }}
              />
            ) : null}
            {chip.cveId}
            <button
              type="button"
              aria-label={`Remove ${chip.cveId}`}
              className="text-ink-subtle hover:text-ink"
              onClick={() => handleRemove(chip.cveId)}
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </span>
        ))}
        {canAddMore ? (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-button h-8 gap-[var(--space-xs)] rounded-full px-[11px]"
                />
              }
            >
              <Plus aria-hidden className="size-3.5" />
              Add CVE
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-[min(360px,calc(100vw-2rem))] gap-[var(--space-sm)] p-[var(--space-sm)]"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-[10px] size-3.5 -translate-y-1/2 text-ink-subtle" />
                <Input
                  type="search"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder="Search CVE IDs"
                  aria-label="Search CVE IDs"
                  className="text-body-sm h-8 border-hairline bg-canvas pl-8 shadow-none"
                  autoFocus
                />
              </div>
              <div className="max-h-56 overflow-y-auto">
                {isManifestLoading ? (
                  <p className="text-caption px-[var(--space-xs)] py-2 text-ink-subtle">
                    Loading CVE list…
                  </p>
                ) : availableCves.length === 0 ? (
                  <p className="text-caption px-[var(--space-xs)] py-2 text-ink-subtle">
                    No CVEs found
                  </p>
                ) : (
                  <ul className="flex flex-col gap-0.5">
                    {availableCves.map((cveId) => (
                      <li key={cveId}>
                        <button
                          type="button"
                          className="text-mono flex w-full rounded-md px-[var(--space-xs)] py-1.5 text-left text-ink hover:bg-surface-2"
                          onClick={() => handleAdd(cveId)}
                        >
                          {cveId}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </PopoverContent>
          </Popover>
        ) : null}
      </div>
      <span className="text-caption text-ink-subtle">
        {selectedCves.length} of {MAX_COMPARE_CVES} selected
      </span>
    </div>
  )
}
