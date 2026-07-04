import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { Router } from "./Router.tsx"
import { ThemeProvider } from "@/providers/theme/ThemeProvider"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <Router />
    </ThemeProvider>
  </StrictMode>
)
