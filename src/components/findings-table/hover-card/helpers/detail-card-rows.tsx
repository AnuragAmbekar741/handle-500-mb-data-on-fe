import type { CSSProperties } from "react"

import { Badge } from "@/components/ui/badge"
import { NEUTRAL_BADGE_CLASS } from "@/components/findings-table/hover-card/helpers/detail-card-badge-styles"
import { cn } from "@/lib/cn"

type DetailCardShellProps = {
  children: React.ReactNode
  className?: string
}

export function DetailCardShell({ children, className }: DetailCardShellProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-(--space-sm) p-(--space-md) whitespace-normal",
        className
      )}
    >
      {children}
    </div>
  )
}

type DetailCardEyebrowProps = {
  children: React.ReactNode
}

export function DetailCardEyebrow({ children }: DetailCardEyebrowProps) {
  return <span className="text-eyebrow text-ink-subtle">{children}</span>
}

type DetailCardBadgeProps = {
  children: React.ReactNode
  className?: string
  style?: CSSProperties
}

export function DetailCardBadge({
  children,
  className,
  style,
}: DetailCardBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("max-w-full whitespace-normal", className)}
      style={style}
    >
      {children}
    </Badge>
  )
}

type DetailCardHeroBadgeProps = {
  children: React.ReactNode
  className?: string
}

export function DetailCardHeroBadge({
  children,
  className,
}: DetailCardHeroBadgeProps) {
  return (
    <DetailCardBadge
      className={cn("text-mono text-sm", className)}
    >
      {children}
    </DetailCardBadge>
  )
}

type DetailCardBadgeGroupProps = {
  children: React.ReactNode
}

export function DetailCardBadgeGroup({ children }: DetailCardBadgeGroupProps) {
  return <div className="flex flex-wrap gap-(--space-xs)">{children}</div>
}

type DetailCardMonoBlockProps = {
  children: React.ReactNode
}

export function DetailCardMonoBlock({ children }: DetailCardMonoBlockProps) {
  return (
    <div className="text-mono text-body-sm rounded-md border border-hairline bg-surface-3 p-(--space-sm) break-all text-ink-muted">
      {children}
    </div>
  )
}

type DetailCardBadgeListProps = {
  label: string
  items: string[]
  badgeClassName?: string
  getBadgeClassName?: (item: string) => string
  getBadgeStyle?: (item: string) => CSSProperties
}

export function DetailCardBadgeList({
  label,
  items,
  badgeClassName = NEUTRAL_BADGE_CLASS,
  getBadgeClassName,
  getBadgeStyle,
}: DetailCardBadgeListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-(--space-xs)">
        <DetailCardEyebrow>{label}</DetailCardEyebrow>
        <DetailCardBadge className={badgeClassName}>—</DetailCardBadge>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-(--space-xs)">
      <DetailCardEyebrow>{label}</DetailCardEyebrow>
      <DetailCardBadgeGroup>
        {items.map((item) => (
          <DetailCardBadge
            key={item}
            className={
              getBadgeStyle
                ? undefined
                : (getBadgeClassName?.(item) ?? badgeClassName)
            }
            style={getBadgeStyle?.(item)}
          >
            {item}
          </DetailCardBadge>
        ))}
      </DetailCardBadgeGroup>
    </div>
  )
}
