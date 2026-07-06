import { BarChart3, ListChecks, Settings, type LucideIcon } from "lucide-react"

export type AppRouteSection = "main" | "footer"

export type AppRoute = {
  title: string
  path: string
  icon: LucideIcon
  section: AppRouteSection
}

export const appRoutes: AppRoute[] = [
  { title: "Analytics", path: "/analytics", icon: BarChart3, section: "main" },
  { title: "Findings", path: "/findings", icon: ListChecks, section: "main" },
  { title: "Settings", path: "/settings", icon: Settings, section: "footer" },
]

export function getRouteByPathname(pathname: string): AppRoute | undefined {
  return appRoutes.find((route) => pathname === route.path)
}

export function getRoutesBySection(section: AppRouteSection): AppRoute[] {
  return appRoutes.filter((route) => route.section === section)
}
