import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { Router } from "./Router"
import { Toaster } from "@/components/ui/sonner"
import { QueryProvider } from "@/providers/query/QueryProvider"
import { ThemeProvider } from "@/providers/theme/ThemeProvider"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryProvider>
      <ThemeProvider defaultTheme="dark">
        <Router />
        <Toaster />
      </ThemeProvider>
    </QueryProvider>
  </StrictMode>
)
