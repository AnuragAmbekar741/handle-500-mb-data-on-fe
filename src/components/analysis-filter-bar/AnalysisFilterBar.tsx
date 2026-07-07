import {
  analysisToggleGroupClass,
  analysisToggleItemClass,
} from "@/components/analysis-filter-bar/helpers/analysis-toggle-styles"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import { getKpiPercent } from "@/lib/format-kpi-percent"
import { cn } from "@/lib/cn"
import type { AnalysisExclusions } from "@/types/findings-filter"

type AnalysisToggleValue = "manual" | "ai"

type AnalysisFilterBarProps = {
  value: AnalysisExclusions
  onChange: (value: AnalysisExclusions) => void
  disabled?: boolean
  filteredCount?: number
  baselineCount?: number
  isImpactLoading?: boolean
  className?: string
}

function exclusionsToToggleValues(
  exclusions: AnalysisExclusions
): AnalysisToggleValue[] {
  const values: AnalysisToggleValue[] = []

  if (exclusions.excludeManual) {
    values.push("manual")
  }

  if (exclusions.excludeAi) {
    values.push("ai")
  }

  return values
}

function toggleValuesToExclusions(values: string[]): AnalysisExclusions {
  return {
    excludeManual: values.includes("manual"),
    excludeAi: values.includes("ai"),
  }
}

function formatImpactReadout(
  filteredCount: number,
  baselineCount: number
): string {
  const excludedCount = Math.max(0, baselineCount - filteredCount)
  const filteredLabel = filteredCount.toLocaleString("en-US")
  const baselineLabel = baselineCount.toLocaleString("en-US")

  if (baselineCount <= 0 || excludedCount <= 0) {
    return `${filteredLabel} of ${baselineLabel} findings`
  }

  const percent = getKpiPercent(excludedCount, baselineCount)
  const percentLabel = percent.toFixed(1).replace(/\.0$/, "")

  return `${filteredLabel} of ${baselineLabel} findings (−${percentLabel}%)`
}

function getManualToggleAriaLabel(excludeManual: boolean): string {
  return excludeManual
    ? "Analysis, excluding manual no-risk findings"
    : "Analysis, off"
}

function getAiToggleAriaLabel(excludeAi: boolean): string {
  return excludeAi
    ? "AI Analysis, excluding AI no-risk findings"
    : "AI Analysis, off"
}

export function AnalysisFilterBar({
  value,
  onChange,
  disabled = false,
  filteredCount,
  baselineCount,
  isImpactLoading = false,
  className,
}: AnalysisFilterBarProps) {
  const showImpact =
    (value.excludeManual || value.excludeAi) &&
    filteredCount !== undefined &&
    baselineCount !== undefined &&
    !isImpactLoading

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-[var(--space-sm)]",
        className
      )}
    >
      <ToggleGroup
        value={exclusionsToToggleValues(value)}
        onValueChange={(next) => onChange(toggleValuesToExclusions(next))}
        multiple
        spacing={0}
        variant="default"
        size="sm"
        disabled={disabled}
        className={analysisToggleGroupClass}
        aria-label="Analysis exclusions"
      >
        <ToggleGroupItem
          value="manual"
          title="Exclude manual no-risk findings"
          aria-label={getManualToggleAriaLabel(value.excludeManual)}
          className={analysisToggleItemClass}
        >
          Analysis
        </ToggleGroupItem>
        <ToggleGroupItem
          value="ai"
          title="Exclude AI no-risk findings"
          aria-label={getAiToggleAriaLabel(value.excludeAi)}
          className={analysisToggleItemClass}
        >
          AI Analysis
        </ToggleGroupItem>
      </ToggleGroup>
      {showImpact ? (
        <p className="text-caption hidden text-ink-muted sm:block">
          {formatImpactReadout(filteredCount, baselineCount)}
        </p>
      ) : null}
    </div>
  )
}
