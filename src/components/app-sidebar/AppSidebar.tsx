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
import { getRoutesBySection } from "@/lib/app-routes"
import { cn } from "@/lib/cn"

const collapsedMenuClass =
  "gap-[var(--space-xs)] group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-[var(--space-xs)]"

const collapsedSectionPaddingClass =
  "group-data-[collapsible=icon]:px-[var(--space-xs)] group-data-[collapsible=icon]:py-[var(--space-sm)]"

export function AppSidebar() {
  const { pathname } = useLocation()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"
  const mainRoutes = getRoutesBySection("main")
  const footerRoutes = getRoutesBySection("footer")

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-14 shrink-0 flex-row items-center gap-0 border-b-0 p-0 px-[var(--space-lg)] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Logo />
      </SidebarHeader>
      <Separator className="bg-hairline" />
      <SidebarContent
        className={cn("p-[var(--space-sm)]", collapsedSectionPaddingClass)}
      >
        <SidebarMenu className={collapsedMenuClass}>
          {mainRoutes.map((route) => (
            <SidebarMenuItem key={route.path}>
              <SidebarMenuButton
                render={<NavLink to={route.path} />}
                isActive={pathname === route.path}
                tooltip={route.title}
                className={cn(isCollapsed && "justify-center")}
              >
                <route.icon />
                {!isCollapsed && <span>{route.title}</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      {footerRoutes.length > 0 && (
        <>
          <Separator className="bg-hairline" />
          <SidebarFooter
            className={cn(
              "gap-0 border-t-0 p-[var(--space-sm)]",
              collapsedSectionPaddingClass
            )}
          >
            <SidebarMenu className={collapsedMenuClass}>
              {footerRoutes.map((route) => (
                <SidebarMenuItem key={route.path}>
                  <SidebarMenuButton
                    render={<NavLink to={route.path} />}
                    isActive={pathname === route.path}
                    tooltip={route.title}
                    className={cn(isCollapsed && "justify-center")}
                  >
                    <route.icon />
                    {!isCollapsed && <span>{route.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarFooter>
        </>
      )}
      <SidebarRail />
    </Sidebar>
  )
}
