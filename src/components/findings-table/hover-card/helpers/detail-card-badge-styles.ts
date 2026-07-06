import type { CSSProperties } from "react"

import { getRiskFactorColor } from "@/components/analytics-charts/helpers/chart-colors"

export const NEUTRAL_BADGE_CLASS =
  "border-hairline bg-surface-3 text-ink-muted"

export const MONO_BADGE_CLASS =
  "border-hairline bg-surface-3 text-mono text-ink"

export const SUCCESS_BADGE_CLASS =
  "border-semantic-success/30 bg-semantic-success/10 text-semantic-success"

export function upstreamStatusBadgeClass(status: string): string {
  const normalized = status.toLowerCase()
  if (normalized.includes("fixed")) {
    return SUCCESS_BADGE_CLASS
  }
  return NEUTRAL_BADGE_CLASS
}

export function getRiskFactorBadgeStyle(factor: string): CSSProperties {
  const color = getRiskFactorColor(factor)
  return {
    borderColor: `color-mix(in oklch, ${color} 30%, transparent)`,
    backgroundColor: `color-mix(in oklch, ${color} 10%, transparent)`,
    color,
  }
}
