import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom"

const AnalyticsPage = lazy(() => import("@/pages/analytics/AnalyticsPage"))
const CvePage = lazy(() => import("@/pages/cve/CvePage"))

export function Router() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Navigate to="/analytics" replace />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/cve" element={<CvePage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
