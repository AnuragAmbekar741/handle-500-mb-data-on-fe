import type { CSSProperties } from "react"
import { ExternalLink } from "lucide-react"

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

type DetailCardTitleProps = {
  children: React.ReactNode
  mono?: boolean
}

export function DetailCardTitle({ children, mono }: DetailCardTitleProps) {
  return (
    <p className={cn("text-body font-medium text-ink", mono && "text-mono")}>
      {children}
    </p>
  )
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

type DetailCardLinkBadgeProps = {
  href: string
  children: React.ReactNode
  className?: string
}

export function DetailCardLinkBadge({
  href,
  children,
  className,
}: DetailCardLinkBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-mono max-w-full cursor-pointer text-sm whitespace-normal",
        className
      )}
      render={
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${children} on NVD`}
        />
      }
    >
      {children}
      <ExternalLink aria-hidden className="size-3 shrink-0" />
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

type DetailCardSectionProps = {
  children: React.ReactNode
}

export function DetailCardSection({ children }: DetailCardSectionProps) {
  return <div className="flex flex-col gap-[2px]">{children}</div>
}

// Legacy exports kept for backward compatibility
type DetailCardHeroProps = {
  label: string
  title: string
  subtitle?: string
  monoTitle?: boolean
  monoSubtitle?: boolean
}

export function DetailCardHero({
  label,
  title,
  subtitle,
  monoTitle,
  monoSubtitle,
}: DetailCardHeroProps) {
  return (
    <DetailCardSection>
      <DetailCardEyebrow>{label}</DetailCardEyebrow>
      <DetailCardTitle mono={monoTitle}>{title}</DetailCardTitle>
      {subtitle ? (
        <p
          className={cn(
            "text-caption text-ink-muted",
            monoSubtitle && "text-mono"
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </DetailCardSection>
  )
}

export function DetailCardDivider() {
  return <div className="border-t border-hairline" />
}

type DetailCardFieldProps = {
  label: string
  value: React.ReactNode
  valueClassName?: string
}

export function DetailCardField({
  label,
  value,
  valueClassName,
}: DetailCardFieldProps) {
  return (
    <div className="flex items-start justify-between gap-(--space-sm)">
      <DetailCardEyebrow>{label}</DetailCardEyebrow>
      <span
        className={cn(
          "text-body-sm min-w-0 text-right text-ink",
          valueClassName
        )}
      >
        {value}
      </span>
    </div>
  )
}

type DetailCardProps = {
  title?: string
  children: React.ReactNode
  className?: string
}

export function DetailCard({ title, children, className }: DetailCardProps) {
  return (
    <DetailCardShell className={className}>
      {title ? (
        <DetailCardSection>
          <DetailCardEyebrow>CVE</DetailCardEyebrow>
          <DetailCardTitle mono>{title}</DetailCardTitle>
        </DetailCardSection>
      ) : null}
      {children}
    </DetailCardShell>
  )
}

export function DetailCardRow(props: DetailCardFieldProps) {
  return <DetailCardField {...props} />
}

export function DetailCardList(props: DetailCardBadgeListProps) {
  return <DetailCardBadgeList {...props} />
}
