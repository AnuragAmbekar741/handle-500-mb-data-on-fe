# Vulnerability Dashboard

Frontend dashboard for exploring container-security findings (~236k records). React + Vite SPA with build-time data preprocessing and IndexedDB hydration at runtime.

**Live demo:** https://kai-assessment-three.vercel.app

See [docs/implementation.md](docs/implementation.md) for a route-by-route walkthrough of preprocessing, hydration, and data storage.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm

## Raw data

The raw export is **not** committed. Place it at the repo root:

```
data/raw-data.json
```

Create the `data/` folder if it does not exist. `data/` is gitignored — only `public/data/` (preprocessed output) is tracked.

## Quick start

Preprocessed data is committed under [`public/data/`](public/data/), so you can run the app without `data/raw-data.json`:

```bash
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`). The default route redirects to `/analytics`.

**Routes:** `/analytics` · `/findings` · `/compare` · `/cve/:cveId`

## Regenerating data

If you have the raw export, place it at `data/raw-data.json` (repo root; not committed), then run:

# npm run generate:all

| Script                     | Output                                                         |
| -------------------------- | -------------------------------------------------------------- |
| `generate:analytics`       | `public/data/analytics/analytics.json`                         |
| `generate:vulnerabilities` | `public/data/vulnerabilities/chunk-*.ndjson` + `manifest.json` |
| `generate:cve-summary`     | `public/data/cve-summary/{id}.json` + `manifest.json`          |

Scripts validate counts against the full dataset. If `data/raw-data.json` is missing, they exit with an error.

## Scripts

| Command                            | Purpose                                |
| ---------------------------------- | -------------------------------------- |
| `npm run dev`                      | Start Vite dev server                  |
| `npm run build`                    | Typecheck + production build → `dist/` |
| `npm run preview`                  | Serve production build locally         |
| `npm test`                         | Run Vitest unit tests                  |
| `npm run lint`                     | ESLint                                 |
| `npm run format`                   | Prettier (TS/TSX)                      |
| `npm run typecheck`                | `tsc --noEmit`                         |
| `npm run generate:analytics`       | Build analytics aggregates             |
| `npm run generate:vulnerabilities` | Build vulnerability NDJSON chunks      |
| `npm run generate:cve-summary`     | Build per-CVE summary files            |
| `npm run generate:all`             | Run all three generators in sequence   |

Production build:

```bash
npm run build && npm run preview
```

## Project structure

```
vulnerability-dashboard/
├── src/
│   ├── app/           # Bootstrap (main.tsx), Router, global CSS
│   ├── layout/        # App shell (sidebar, toolbar, Outlet)
│   ├── pages/         # Route screens (analytics, findings, compare, cve)
│   ├── components/    # Presentational UI (charts, table, filters, …)
│   ├── hooks/         # TanStack Query + URL-state hooks
│   ├── api/           # Static-file fetch functions
│   ├── lib/           # IndexedDB (Dexie), workers, shared utilities
│   ├── types/         # Shared TypeScript types
│   └── providers/     # Theme + QueryClient providers
├── scripts/           # Node preprocessors (read data/raw-data.json)
├── public/data/       # Preprocessed assets served at /data/*
├── data/              # Raw raw-data.json (local only, gitignored)
└── dist/              # Production build output (gitignored)
```

Build scripts flatten the raw JSON into static files; the browser hydrates vulnerability chunks into IndexedDB via a Web Worker before the Findings table queries locally.
