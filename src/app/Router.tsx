import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { AppLayout } from "@/layout/AppLayout"

const AnalyticsPage = lazy(() => import("@/pages/analytics/AnalyticsPage"))
const FindingsPage = lazy(() => import("@/pages/findings/FindingsPage"))
const ComparePage = lazy(() => import("@/pages/compare/ComparePage"))
const CveDetailPage = lazy(() => import("@/pages/cve/CveDetailPage"))
const SettingsPage = lazy(() => import("@/pages/settings/SettingsPage"))

export function Router() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/analytics" replace />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/findings" element={<FindingsPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/cve/:cveId" element={<CveDetailPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
