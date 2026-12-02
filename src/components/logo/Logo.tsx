import { cn } from "@/lib/cn"

type LogoProps = {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <span className={cn("text-card-title text-primary", className)}>
      <span className="group-data-[collapsible=icon]:hidden">HIVE</span>
      <span className="hidden group-data-[collapsible=icon]:inline">H</span>
    </span>
  )
}
