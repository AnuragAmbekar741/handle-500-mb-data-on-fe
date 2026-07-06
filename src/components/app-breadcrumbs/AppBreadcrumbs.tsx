import { ListChecks } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useCurrentRoute } from "@/hooks/app-hooks/use-current-route"
import { parseCveDetailPath } from "@/lib/app-routes"

export function AppBreadcrumbs() {
  const route = useCurrentRoute()
  const { pathname } = useLocation()
  const cveId = parseCveDetailPath(pathname)

  if (cveId) {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link to="/findings" />}
              className="text-body flex items-center gap-[var(--space-xs)]"
            >
              <ListChecks className="size-4" />
              Findings
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-body font-mono text-ink">
              {cveId}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
  }

  if (!route) {
    return null
  }

  const Icon = route.icon

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage className="text-body flex items-center gap-[var(--space-xs)] text-ink">
            <Icon className="size-4" />
            {route.title}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
