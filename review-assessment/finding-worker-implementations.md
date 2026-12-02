# Findings Page — Worker + Hydration (Interview Prep)

How findings data load: seed + Web Worker streaming into IndexedDB.

## The core problem

~236,000 findings. 150 MB across 19 NDJSON chunks. Cannot ship one JSON (huge, freezes UI) or hold in React state (memory death). Solution = stream chunks into **IndexedDB**, parse **off main thread** in **Web Worker**, query page-by-page. Process called **hydration**.

## File map

| File | Role |
|------|------|
| `src/hooks/vul/use-get-vul-chunk.ts` | Seed hook — fetch chunk-001 only |
| `src/hooks/findings/use-hydration-status.ts` | Conductor — triggers hydration, tracks state |
| `src/lib/db/hydrate.ts` | Entry `hydrateDatabase` + `runHydration` + `runWorker` |
| `src/lib/workers/hydrate.worker.ts` | Worker — fetch + parse + batch |
| `src/lib/db/schema.ts` | Dexie schema (findings + hydrationMeta) |
| `src/lib/db/parse-ndjson.ts` | NDJSON → records |

## Two-phase load

| Phase | Who | What |
|-------|-----|------|
| **Seed** | `useChunkPreviewQuery` (main thread) | Fetch **only** chunk-001 (~1k recs, 0.7 MB). `staleTime: Infinity`. No IDB touch. |
| **Stream** | Web Worker | Fetch chunks 002–019 off-thread. |

Seed hook hardcoded to first chunk:
```javascript
const CHUNK_PREVIEW_FILE = "chunk-001.ndjson"   // always this one
```

## Trigger chain (who kicks worker)

Worker lifecycle driven entirely by `useHydrationStatus`. Two functions named `runHydration` — naming collision. Bridge = exported `hydrateDatabase`.

```
useHydrationStatus (hook)
  └─ Effect: seed arrives → runHydration        [#1 hook useCallback]
       └─ hydrateDatabase({ seedRecords, onProgress })   [BRIDGE, exported from hydrate.ts]

hydrate.ts:
       └─ hydrateDatabase                        [exported entry, single-flight guard]
            └─ runHydration(options)             [#2 private, same name]
                 └─ db.findings.bulkPut(seed)    [seed → IDB, BEFORE worker]
                 └─ runWorker(...)
                      └─ new Worker(...) + worker.postMessage(start)   [WORKER KICKS IN]
```

Hook never calls hydrate.ts `runHydration` direct. Calls exported `hydrateDatabase`, which calls its own private `runHydration`.

## When seed written to IDB

Not on fetch. Written at start of `runHydration`, after `clear()`, BEFORE worker spawns:
```javascript
await db.findings.clear()
if (options.seedRecords?.length) {
  await bulkAddInBatches(options.seedRecords)   // seed → IDB here
  lastCompletedChunk = 1
  recordsLoaded = options.seedRecords.length
}
```

## runWorker — spawn thread + send start

```javascript
function runWorker(options: RunWorkerOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("../workers/hydrate.worker.ts", import.meta.url),
      { type: "module" }
    )

    let messageQueue: Promise<void> = Promise.resolve()

    worker.onmessage = (event) => {              // batch / progress / done / error
      messageQueue = messageQueue
        .then(() => handleWorkerMessage(event.data, worker, options, resolve, reject))
        .catch((error) => { worker.terminate(); hydrationPromise = null; reject(error) })
    }

    const startMessage: HydrateStartMessage = {
      type: "start",
      chunks: options.chunks,
      baseUrl: VULNERABILITIES_BASE_URL,
      startFromChunk: options.startFromChunk,
      totalChunks: options.totalChunks,
      initialRecordsLoaded: recordsLoaded,
    }
    worker.postMessage(startMessage)             // tell worker to start
  })
}
```

Worker receives:
```javascript
self.onmessage = (event: MessageEvent<HydrateStartMessage>) => {
  void processChunks(event.data).catch((error) => {
    self.postMessage({ type: "error", message: ... })
  })
}
```

## Why Web Worker at all

`JSON.parse` of 235k lines = heavy + synchronous. On main thread → freeze UI (no scroll/click) for seconds. Worker = separate thread → main stays responsive. Worker does fetch + parse; only small `postMessage` batches cross thread boundary.

## Worker: read whole chunk, send in 1000-batches

Fetch + parse ENTIRE chunk. Then slice into 1000-record batches to main thread.

```javascript
const records = parseNdjson(text)          // parses ENTIRE chunk (e.g. 12,685 recs)
recordsLoaded = postBatches(records, recordsLoaded)
```

```javascript
function postBatches(records, recordsLoaded): number {
  let loaded = recordsLoaded
  for (let index = 0; index < records.length; index += HYDRATION_BATCH_SIZE) {  // 1000
    const batch = records.slice(index, index + HYDRATION_BATCH_SIZE)   // slice of 1000
    loaded += batch.length
    self.postMessage({ type: "batch", records: batch })               // send to main
  }
  return loaded
}
```

12,685-rec chunk → parsed full → posted as 13 batches (12×1000 + 685). Main thread writes each batch via `bulkPut`. Batch (not whole chunk) = smaller postMessage, smaller IDB write, steadier progress, less memory.

## N+1 prefetch pipelining

Kick off fetch of chunk N+1 BEFORE parsing chunk N. Download of N+1 overlaps CPU parse of N.

```javascript
let nextTextPromise = fetchChunkText(baseUrl, chunks[startIndex].file)  // fetch N

for (let index = startIndex; index < chunks.length; index++) {
  const text = await nextTextPromise                    // (1) wait chunk N download

  if (index + 1 < chunks.length) {
    nextTextPromise = fetchChunkText(chunks[index + 1].file)  // (2) START N+1 NOW
  } else {
    nextTextPromise = null
  }

  const records = parseNdjson(text)                     // (3) parse N (while N+1 downloads)
  recordsLoaded = postBatches(records, recordsLoaded)   // (4) batch + post N
  self.postMessage({ type: "progress", ... })
}
```

Serial (bad):
```
fetch N → parse N → fetch N+1 → parse N+1 → ...
[net]     [cpu]     [net]        [cpu]           net idle during parse, cpu idle during fetch
```

Pipelined (good):
```
fetch N → parse N
           fetch N+1 → parse N+1
                        fetch N+2 → ...
```

Network + CPU run parallel, not take turns → faster hydration.

## Message protocol (typed, discriminated union)

Main → Worker: one `start`. Worker → Main: 4 types.

| Type | Meaning | Main action (`handleWorkerMessage`) |
|------|---------|-----|
| `batch` | 1000 parsed recs | `db.findings.bulkPut(batch)` |
| `progress` | chunk done, N loaded | update recordsLoaded, persist meta, `onProgress` |
| `done` | all chunks finished | write `hydrationMeta`, `worker.terminate()`, resolve |
| `error` | threw | terminate, reject |

Key: worker only fetch + parse — never touches IDB. Main thread writes to Dexie. Writes serialized via `messageQueue` promise chain (no overlap/race).

## IndexedDB via Dexie (schema.ts)

- Tables: `findings` (key `id`) + `hydrationMeta` (single row `"current"`).
- Indexes: `severity, cve, published, criticalScore, displayOrder, *riskFactors (multi-entry), [severity+hiveStatus] (compound)`.

## State detection: empty / seeded / partial

`isHydrationComplete()` needs ALL 3:
```javascript
meta.version === manifest.version
meta.totalRecords === manifest.totalRecords
db.findings.count() === meta.totalRecords
```
- Complete → skip everything.
- No meta → empty → clear + full hydrate.
- Mismatch → stale/partial → reset + re-hydrate.

## useHydrationStatus — conductor

- **State machine:** `idle → hydrating → ready | error`.
- **Latest ref (`seedRef`):** `runHydration` reads freshest seed WITHOUT depending on it → stable callback → no duplicate hydration. Value `seedRecords` triggers effect, ref does NOT.
- **Leading-edge throttle (`scheduleFindingsInvalidation`):** worker fires progress dozens/sec. Coalesce into ≤1 findings refetch per 750ms → table fills smooth, no jank. Ref = "refresh already pending?" flag.
- **Cleanup effect:** cancel pending timeout on unmount → no fire on unmounted component.
- **Self-heal effect:** ready + default view + settled + seed present but 0 rows → `window.location.reload()`. Defensive guard for race.
- **retry** = `window.location.reload()`.

Throttle code:
```javascript
const scheduleFindingsInvalidation = useCallback(() => {
  if (invalidateTimeoutRef.current) return          // already scheduled → skip
  invalidateTimeoutRef.current = setTimeout(() => {
    invalidateTimeoutRef.current = null             // window closed → allow next
    void queryClient.invalidateQueries({ queryKey: ["findings"] })
  }, FINDINGS_INVALIDATE_MS)                          // 750ms
}, [queryClient])
```

## Reload behavior + resume fix

**Before:** `lastCompletedChunk` in module memory only (wiped on reload). `hydrationMeta` written only on `done`. Reload mid-load → `clear()` + re-download ALL chunks. (Explains 140 MB → 40 MB: clear + fast regrow, caught mid-refill. NOT resume.)

Real chunk sizes: chunk-001 = 0.7 MB (1k recs); chunks 002+ = ~8.4 MB each (~12-13k recs); 19 chunks = 150 MB.

Falsifiable test: DevTools Network on reload. All chunks re-requested = full restart (confirmed by code). Only later chunks = resume.

**Fix applied (4 changes):**
1. `schema.ts` — add `lastCompletedChunk: number` to `HydrationMeta`.
2. `hydrate.ts` progress branch — persist meta per chunk (core fix — completed chunk → IDB not just memory).
3. `hydrate.ts` runHydration — read persisted pointer, resume from next chunk, skip `clear()`.
4. `hydrate.ts` — `bulkAdd` → `bulkPut` (idempotent, survive mid-chunk crash).

Plus `manifestMaxChunk` plumbing for done-branch meta. New resume test added. 182 tests pass, typecheck clean. Backward compatible (old meta w/o field → `undefined > 1 === false` → full re-hydrate).

## Patterns to name-drop

Web Worker offloading · progressive hydration (seed + stream) · N+1 prefetch pipelining · producer–consumer + serialized writes · client-side DB / offline cache · idempotent + resumable job · content-addressed versioning (manifest version) · state machine · latest-ref · leading-edge throttle · effect cleanup · typed message protocol (discriminated union).

## 30-sec summary

Mount FindingsPage → seed hook fetch chunk-001 → useHydrationStatus fires → hydrateDatabase → runHydration writes seed to IDB → runWorker spawns worker → worker fetch+parse whole chunk, N+1 prefetch overlap, post 1000-batches → main thread bulkPut to Dexie → throttled invalidation refresh table /750ms → done → meta written, worker terminated, status ready, filters enabled.
