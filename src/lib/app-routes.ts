import { BarChart3, GitCompare, ListChecks, Settings, type LucideIcon } from "lucide-react"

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
  { title: "Compare", path: "/compare", icon: GitCompare, section: "main" },
  { title: "Settings", path: "/settings", icon: Settings, section: "footer" },
]

export function getRouteByPathname(pathname: string): AppRoute | undefined {
  return appRoutes.find((route) => pathname === route.path)
}

export function getRoutesBySection(section: AppRouteSection): AppRoute[] {
  return appRoutes.filter((route) => route.section === section)
}

const CVE_DETAIL_PATH_PATTERN = /^\/cve\/([^/]+)$/

export function parseCveDetailPath(pathname: string): string | undefined {
  const match = pathname.match(CVE_DETAIL_PATH_PATTERN)
  return match?.[1]
}
