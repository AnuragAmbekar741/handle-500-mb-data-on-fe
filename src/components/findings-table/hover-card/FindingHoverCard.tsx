import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { cn } from "@/lib/cn"

type FindingHoverCardProps = {
  trigger: React.ReactNode
  children: React.ReactNode
  triggerClassName?: string
  contentClassName?: string
}

export function FindingHoverCard({
  trigger,
  children,
  triggerClassName,
  contentClassName,
}: FindingHoverCardProps) {
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={200}
        closeDelay={100}
        render={
          <span
            className={cn(
              "block cursor-default truncate outline-none focus-visible:ring-2 focus-visible:ring-primary",
              triggerClassName
            )}
          />
        }
      >
        {trigger}
      </HoverCardTrigger>
      <HoverCardContent
        side="bottom"
        align="start"
        className={cn("max-w-[320px]", contentClassName)}
      >
        {children}
      </HoverCardContent>
    </HoverCard>
  )
}
