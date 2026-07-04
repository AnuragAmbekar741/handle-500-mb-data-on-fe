import { Outlet } from "react-router-dom"

import { AppSidebar } from "@/components/app-sidebar/AppSidebar"
import { AppTopBar } from "@/components/app-top-bar/AppTopBar"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export function AppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <AppTopBar />
          <Separator className="bg-hairline" />
          <div className="flex flex-1 flex-col p-[var(--space-lg)]">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
