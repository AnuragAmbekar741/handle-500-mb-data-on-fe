# Implementation guide

How data flows through each route — preprocessing, runtime reads, and storage decisions.

## Overview

- This is a frontend-only SPA. The raw `data/raw-data.json` export never ships to the browser.
- Build scripts turn that file into static assets under `public/data/`.
- **Findings** hydrates NDJSON chunks into IndexedDB for local querying. **Analytics**, **CVE detail**, and **Compare** read precomputed JSON files directly.
- Regenerate everything with `npm run generate:all` when the source data changes.

---

## Analytics (`/analytics`)

### Preprocessing

Run with `npm run generate:analytics`. One pass over the nested export — no per-finding files stored.

- Produces a single `public/data/analytics/analytics.json` with everything the dashboard needs pre-counted.
- KPIs for all-time and per published year: total findings, unique CVEs, critical/high counts.
- Chart data baked in: severity breakdown, top risk factors, monthly trend (gaps filled), triage counts.
- Four **analysis variants** for KPI math — same idea as the Findings exclusion toggles:
  - **all** — every finding
  - **afterManualAnalysis** — drop manual no-risk
  - **afterAiAnalysis** — drop AI no-risk
  - **afterBoth** — drop both (active findings only)

### Runtime

- Fetches the JSON once via TanStack Query.
- The published-year filter picks a precomputed slice client-side — no extra network calls.
- **No IndexedDB, no indexes.** Aggregating 236k rows in the browser would be too slow, so we pay the cost once at build time instead.

---

## Findings (`/findings`)

### Preprocessing

Run with `npm run generate:vulnerabilities`.

- Flattens the nested tree (group → repo → image → vulnerability) into one flat record per finding.
- Each record gets a stable `id` from a hashed composite key. Duplicates get a `#n` suffix.
- **`manifest.json`** is the hydration contract:
  - **version** — bust cache when the data shape changes
  - **totalRecords** — sanity check against the IndexedDB row count
  - **chunks** — ordered list of `{ file, records, bytes }` so the app knows what to fetch and in what order

### Critical score

Computed at build time and stored on every record.

**Formula:** `criticalScore = severityPoints + (cvss × 3) + riskFactorBonuses + exposureBonus`

**Severity points**

- critical = 40
- high = 30
- medium = 15
- low = 5

**Risk-factor bonuses** (added when the factor is present on the record)

- Exploit exists - in the wild — +15
- Exploit exists - POC — +10
- Remote execution — +10
- Attack vector: network — +8
- Package in use — +6
- Has fix — +5
- Recent vulnerability — +5

**Exposure** — +8 when the container image is exposed

**Not scored** — these risk factors can be filtered on but do not add points: High severity, Attack complexity: low, Remote code execution, Privilege escalation, Network exposure, Dependency chain

**Threshold** — score ≥ 80 marks a row as "most critical" in the table

### Sorting at preprocess time

- All records are sorted critical-first before chunking.
- **displayOrder** is assigned globally (0 to N−1) so the default table view needs no runtime sort.
- **criticalScore** is written onto each record so IndexedDB can index it.

### Why NDJSON instead of one big JSON

- Line-delimited — parse and insert in batches without loading 200 MB+ into a single array.
- Chunk files (~8 MB each) map cleanly to progressive hydration.
- The first chunk is capped at 1,000 rows for a fast preview while the rest loads.
- Append-friendly format that streams well inside a Web Worker.
- Smaller memory spikes than `JSON.parse` on a monolith.

### Hydration flow

- **chunk-001.ndjson** is fetched on the main thread first — the table shows ~1,000 rows immediately.
- A Web Worker fetches chunks 2–19, prefetching the next chunk while inserting the current one.
- The worker parses NDJSON and posts batches of 1,000 records; the main thread bulk-inserts them into Dexie.
- A progress bar tracks chunk and record count. Findings queries refresh periodically as new data lands.

### Failure and retry

- A worker or fetch failure sets hydration status to **error** with a message.
- Retry is a full page reload — simplest way to reset the worker and any in-flight state.
- On revisit, if `hydrationMeta` matches the manifest version and total record count, and the IndexedDB count matches, hydration is skipped entirely.

### IndexedDB storage

- Database name: **vulnerability-findings** (Dexie).
- **findings** table — one row per record, indexed on severity, hiveStatus, cve, packageName, packageType, owner, published, cvss, criticalScore, displayOrder, riskFactors (multi-entry), and a compound severity+hiveStatus index.
- **Default view** (no filters or search): paginate with `orderBy("displayOrder")` — uses the preprocess sort, very fast.
- **Filtered view**: pick the best single index (packageName beats severity beats owner, and so on), apply remaining filters in memory, then re-sort the filtered set by criticalScore and published date.
- **criticalScore** powers both the default critical-first order and the "most critical" row highlight (threshold 80).

---

## CVE detail (`/cve/:cveId`)

### Preprocessing

Run with `npm run generate:cve-summary`.

- Groups all flat findings by CVE id (~2,700 unique CVEs).
- One small JSON per CVE: max severity and CVSS, finding count, unique images and repos, risk factors, triage breakdown, description, link, and affected images list.
- **`manifest.json`** holds cveCount, generatedAt, version, and a files list mapping each CVE id to its filename — used by the compare picker and for validation.

### Runtime

- The route param is validated, then a single file is fetched: `/data/cve-summary/{cveId}.json`.
- TanStack Query with infinite stale time — summaries do not change until you regenerate.
- No IndexedDB; entirely static-file driven.
- A fetch error shows a retry button and a hint to run `generate:cve-summary`.

---

## Compare (`/compare`)

### Data source

- Uses the same per-CVE summary files as the detail page — no separate preprocess step.

### Runtime flow

- Selected CVE ids live in the URL (2–3 CVEs).
- TanStack Query fetches one summary per CVE in parallel.
- A compare model is built for the UI:
  - Side-by-side columns (A / B / C) with severity, counts, and triage stats.
  - Risk-factor matrix showing which factors each CVE shares.
  - Overlap analysis: packages common to all, pairwise shared images, and whether one CVE is isolated (no image overlap with the others).
- The CVE picker reads `cve-summary/manifest.json` for the searchable list.
- PDF export of the comparison report.
