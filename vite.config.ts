/// <reference types="vitest/config" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    include: [
      "scripts/__tests__/**/*.test.ts",
      "src/lib/**/__tests__/**/*.test.ts",
      "src/components/**/__tests__/**/*.test.ts",
      "src/hooks/**/__tests__/**/*.test.ts",
      "src/api/**/__tests__/**/*.test.ts",
    ],
  },
})
