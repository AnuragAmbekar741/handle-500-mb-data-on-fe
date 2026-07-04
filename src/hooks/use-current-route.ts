import { useLocation } from "react-router-dom"

import { getRouteByPathname } from "@/lib/app-routes"

export function useCurrentRoute() {
  const { pathname } = useLocation()
  return getRouteByPathname(pathname)
}
