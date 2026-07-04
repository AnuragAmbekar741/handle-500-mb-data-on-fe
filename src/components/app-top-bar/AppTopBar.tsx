import { SidebarTrigger } from "@/components/ui/sidebar"

export function AppTopBar() {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 px-[var(--space-lg)]">
      <SidebarTrigger className="-ml-1" />
    </header>
  )
}
