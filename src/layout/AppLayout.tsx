import { Outlet } from "react-router-dom"

import { AppSidebar } from "@/components/app-sidebar/AppSidebar"
import { AppTopBar } from "@/components/app-top-bar/AppTopBar"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { PageLayout } from "@/layout/PageLayout"

export function AppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="h-svh min-h-0 overflow-hidden">
          <AppTopBar />
          <Separator className="shrink-0 bg-hairline" />
          <PageLayout>
            <Outlet />
          </PageLayout>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
