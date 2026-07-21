import { getManifest } from "@/api/vulnerabilities"
import { db, HYDRATION_META_ID, type HydrationMeta } from "@/lib/db/schema"
import type {
  VulnerabilityChunkInfo,
  VulnerabilityManifest,
  VulnerabilityRecord,
} from "@/types/vulnerability/vulnerability"

export const HYDRATION_BATCH_SIZE = 1000
export const CHUNK_001_FILE = "chunk-001.ndjson"
const VULNERABILITIES_BASE_URL = "/data/vulnerabilities/"

export type HydrationProgress = {
  currentChunk: number
  totalChunks: number
  recordsLoaded: number
  chunkFile: string
}

export type HydrationStatus = "idle" | "hydrating" | "ready" | "error"

export type HydrateStartMessage = {
  type: "start"
  chunks: VulnerabilityChunkInfo[]
  baseUrl: string
  startFromChunk?: number
  totalChunks: number
  initialRecordsLoaded: number
}

export type HydrateBatchMessage = {
  type: "batch"
  records: VulnerabilityRecord[]
}

export type HydrateProgressMessage = {
  type: "progress"
  currentChunk: number
  totalChunks: number
  recordsLoaded: number
  chunkFile: string
}

export type HydrateDoneMessage = {
  type: "done"
  totalRecords: number
}

export type HydrateErrorMessage = {
  type: "error"
  message: string
}

export type HydrateWorkerMessage =
  | HydrateBatchMessage
  | HydrateProgressMessage
  | HydrateDoneMessage
  | HydrateErrorMessage

type HydrateDatabaseOptions = {
  seedRecords?: VulnerabilityRecord[]
  onProgress?: (progress: HydrationProgress) => void
  startFromChunk?: number
}

let hydrationPromise: Promise<void> | null = null
let hydrationSucceeded = false
let lastCompletedChunk = 0
let recordsLoaded = 0

export function getHydrationResumeState() {
  return { lastCompletedChunk, recordsLoaded }
}

export function resetHydrationForRetry(): void {
  hydrationPromise = null
}

function resetHydrationProgressState(): void {
  hydrationSucceeded = false
  lastCompletedChunk = 0
  recordsLoaded = 0
}

function getMaxChunkNumber(chunks: VulnerabilityChunkInfo[]): number {
  return chunks.reduce((max, chunk) => {
    const match = chunk.file.match(/chunk-(\d+)\.ndjson/)
    return match ? Math.max(max, Number.parseInt(match[1], 10)) : max
  }, 0)
}

async function isHydrationComplete(
  meta: HydrationMeta,
  manifest: VulnerabilityManifest
): Promise<boolean> {
  if (meta.version !== manifest.version) return false
  if (meta.totalRecords !== manifest.totalRecords) return false
  const count = await db.findings.count()
  return count === meta.totalRecords
}

function markHydrationComplete(
  meta: HydrationMeta,
  manifest: VulnerabilityManifest
): void {
  hydrationSucceeded = true
  recordsLoaded = meta.totalRecords
  lastCompletedChunk = getMaxChunkNumber(manifest.chunks)
}

/** Clears module hydration state — for tests only. */
export function resetHydrationModuleState(): void {
  hydrationPromise = null
  hydrationSucceeded = false
  lastCompletedChunk = 0
  recordsLoaded = 0
}

export function hydrateDatabase(
  options: HydrateDatabaseOptions = {}
): Promise<void> {
  if (hydrationPromise && !options.startFromChunk) {
    return hydrationPromise
  }

  hydrationPromise = (async () => {
    if (hydrationSucceeded && !options.startFromChunk) {
      const manifest = await getManifest()
      const existingMeta = await db.hydrationMeta.get(HYDRATION_META_ID)

      if (existingMeta && (await isHydrationComplete(existingMeta, manifest))) {
        markHydrationComplete(existingMeta, manifest)
        return
      }

      resetHydrationProgressState()
    }

    await runHydration(options)
  })()

  return hydrationPromise
}

async function runHydration(options: HydrateDatabaseOptions): Promise<void> {
  const manifest = await getManifest()
  const existingMeta = await db.hydrationMeta.get(HYDRATION_META_ID)

  if (!options.startFromChunk && existingMeta) {
    if (await isHydrationComplete(existingMeta, manifest)) {
      markHydrationComplete(existingMeta, manifest)
      return
    }

    // Incomplete prior run. If the persisted progress is for the same data
    // version and the rows are still present, resume from where it stopped
    // instead of clearing and re-downloading every chunk. Otherwise reset.
    if (
      lastCompletedChunk === 0 &&
      existingMeta.version === manifest.version &&
      existingMeta.lastCompletedChunk > 1 &&
      (await db.findings.count()) > 0
    ) {
      lastCompletedChunk = existingMeta.lastCompletedChunk
      recordsLoaded = await db.findings.count()
    } else {
      resetHydrationProgressState()
    }
  }

  const isResume = (options.startFromChunk ?? 0) > 0 || lastCompletedChunk > 0

  if (!isResume) {
    await db.findings.clear()
    lastCompletedChunk = 0
    recordsLoaded = 0

    if (options.seedRecords?.length) {
      await bulkAddInBatches(options.seedRecords)
      lastCompletedChunk = 1
      recordsLoaded = options.seedRecords.length
    }
  } else if (
    !options.startFromChunk &&
    options.seedRecords?.length &&
    lastCompletedChunk < 1
  ) {
    await bulkAddInBatches(options.seedRecords)
    lastCompletedChunk = 1
    recordsLoaded = options.seedRecords.length
  }

  const workerChunks = manifest.chunks.filter(
    (chunk) => chunk.file !== CHUNK_001_FILE
  )

  const workerStartChunk =
    options.startFromChunk ??
    (lastCompletedChunk > 1 ? lastCompletedChunk + 1 : undefined)

  await runWorker({
    chunks: workerChunks,
    totalChunks: manifest.chunks.length,
    manifestVersion: manifest.version,
    manifestTotalRecords: manifest.totalRecords,
    manifestMaxChunk: getMaxChunkNumber(manifest.chunks),
    startFromChunk: workerStartChunk,
    onProgress: options.onProgress,
  })

  hydrationSucceeded = true
  recordsLoaded = manifest.totalRecords
  lastCompletedChunk = getMaxChunkNumber(manifest.chunks)
}

async function bulkAddInBatches(records: VulnerabilityRecord[]): Promise<void> {
  for (let index = 0; index < records.length; index += HYDRATION_BATCH_SIZE) {
    const batch = records.slice(index, index + HYDRATION_BATCH_SIZE)
    // bulkPut (upsert) instead of bulkAdd so re-adding a chunk after an
    // interrupted resume is idempotent and never throws on duplicate ids.
    await db.findings.bulkPut(batch)
  }
}

type RunWorkerOptions = {
  chunks: VulnerabilityChunkInfo[]
  totalChunks: number
  manifestVersion: number
  manifestTotalRecords: number
  manifestMaxChunk: number
  startFromChunk?: number
  onProgress?: (progress: HydrationProgress) => void
}

function runWorker(options: RunWorkerOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("../workers/hydrate.worker.ts", import.meta.url),
      { type: "module" }
    )

    let messageQueue: Promise<void> = Promise.resolve()

    worker.onmessage = (event: MessageEvent<HydrateWorkerMessage>) => {
      messageQueue = messageQueue
        .then(() =>
          handleWorkerMessage(event.data, worker, options, resolve, reject)
        )
        .catch((error: unknown) => {
          worker.terminate()
          hydrationPromise = null
          reject(error instanceof Error ? error : new Error("Hydration failed"))
        })
    }

    worker.onerror = (event) => {
      worker.terminate()
      hydrationPromise = null
      reject(new Error(event.message || "Worker failed"))
    }

    const startMessage: HydrateStartMessage = {
      type: "start",
      chunks: options.chunks,
      baseUrl: VULNERABILITIES_BASE_URL,
      startFromChunk: options.startFromChunk,
      totalChunks: options.totalChunks,
      initialRecordsLoaded: recordsLoaded,
    }

    worker.postMessage(startMessage)
  })
}

async function handleWorkerMessage(
  message: HydrateWorkerMessage,
  worker: Worker,
  options: RunWorkerOptions,
  resolve: () => void,
  reject: (error: Error) => void
): Promise<void> {
  try {
    if (message.type === "batch") {
      await bulkAddInBatches(message.records)
      return
    }

    if (message.type === "progress") {
      lastCompletedChunk = message.currentChunk
      recordsLoaded = message.recordsLoaded

      await db.hydrationMeta.put({
        // ← NEW: durable write per chunk
        id: HYDRATION_META_ID,
        version: options.manifestVersion,
        hydratedAt: new Date().toISOString(),
        totalRecords: options.manifestTotalRecords,
        lastCompletedChunk: message.currentChunk,
      })

      options.onProgress?.({
        currentChunk: message.currentChunk,
        totalChunks: message.totalChunks,
        recordsLoaded: message.recordsLoaded,
        chunkFile: message.chunkFile,
      })
      return
    }

    if (message.type === "done") {
      const meta: HydrationMeta = {
        id: HYDRATION_META_ID,
        version: options.manifestVersion,
        hydratedAt: new Date().toISOString(),
        totalRecords: options.manifestTotalRecords,
        lastCompletedChunk: options.manifestMaxChunk,
      }

      await db.hydrationMeta.put(meta)
      worker.terminate()
      resolve()
      return
    }

    if (message.type === "error") {
      worker.terminate()
      hydrationPromise = null
      reject(new Error(message.message))
    }
  } catch (error) {
    worker.terminate()
    hydrationPromise = null
    reject(error instanceof Error ? error : new Error("Hydration failed"))
  }
}
