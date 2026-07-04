import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <span className={cn("text-display-sm text-ink", className)}>
      <span className="group-data-[collapsible=icon]:hidden">KAI</span>
      <span className="hidden group-data-[collapsible=icon]:inline">K</span>
    </span>
  )
}
