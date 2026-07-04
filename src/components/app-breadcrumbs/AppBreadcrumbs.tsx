import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { useCurrentRoute } from "@/hooks/app-hooks/use-current-route"

export function AppBreadcrumbs() {
  const route = useCurrentRoute()

  if (!route) {
    return null
  }

  const Icon = route.icon

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage className="text-body-md flex items-center gap-[var(--space-xs)] text-ink">
            <Icon className="size-4" />
            {route.title}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
