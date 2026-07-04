import { BarChart3, Settings, ShieldAlert } from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"

import { Logo } from "@/components/logo/Logo"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

const mainNavItems = [
  { title: "Analytics", to: "/analytics", icon: BarChart3 },
  { title: "CVE", to: "/cve", icon: ShieldAlert },
] as const

const collapsedMenuClass =
  "gap-[var(--space-xs)] group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-[var(--space-xs)]"

const collapsedSectionPaddingClass =
  "group-data-[collapsible=icon]:px-[var(--space-xs)] group-data-[collapsible=icon]:py-[var(--space-sm)]"

export function AppSidebar() {
  const { pathname } = useLocation()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-16 shrink-0 flex-row items-center gap-0 border-b-0 p-0 px-[var(--space-lg)] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Logo />
      </SidebarHeader>
      <Separator className="bg-hairline" />
      <SidebarContent
        className={cn("p-[var(--space-sm)]", collapsedSectionPaddingClass)}
      >
        <SidebarMenu className={collapsedMenuClass}>
          {mainNavItems.map((item) => (
            <SidebarMenuItem key={item.to}>
              <SidebarMenuButton
                render={<NavLink to={item.to} />}
                isActive={pathname === item.to}
                tooltip={item.title}
                className={cn(isCollapsed && "justify-center")}
              >
                <item.icon />
                {!isCollapsed && <span>{item.title}</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator className="bg-hairline" />
      <SidebarFooter
        className={cn(
          "gap-0 border-t-0 p-[var(--space-sm)]",
          collapsedSectionPaddingClass
        )}
      >
        <SidebarMenu className={collapsedMenuClass}>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<NavLink to="/settings" />}
              isActive={pathname === "/settings"}
              tooltip="Settings"
              className={cn(isCollapsed && "justify-center")}
            >
              <Settings />
              {!isCollapsed && <span>Settings</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
