import { HYDRATION_BATCH_SIZE } from "@/lib/db/hydrate"
import { parseNdjson } from "@/lib/db/parse-ndjson"
import type {
  HydrateStartMessage,
  HydrateWorkerMessage,
} from "@/lib/db/hydrate"
import type { VulnerabilityChunkInfo } from "@/types/vulnerability/vulnerability"

function getChunkNumber(file: string): number {
  const match = file.match(/chunk-(\d+)\.ndjson/)
  return match ? Number.parseInt(match[1], 10) : 0
}

async function fetchChunkText(baseUrl: string, file: string): Promise<string> {
  const response = await fetch(`${baseUrl}${file}`)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} for ${file}`)
  }

  return response.text()
}

function postBatches(
  records: ReturnType<typeof parseNdjson>,
  recordsLoaded: number
): number {
  let loaded = recordsLoaded

  for (let index = 0; index < records.length; index += HYDRATION_BATCH_SIZE) {
    const batch = records.slice(index, index + HYDRATION_BATCH_SIZE)
    loaded += batch.length
    const message: HydrateWorkerMessage = {
      type: "batch",
      records: batch,
    }
    self.postMessage(message)
  }

  return loaded
}

function getStartIndex(
  chunks: VulnerabilityChunkInfo[],
  startFromChunk?: number
): number {
  if (!startFromChunk || startFromChunk <= 1) {
    return 0
  }

  const index = chunks.findIndex(
    (chunk) => getChunkNumber(chunk.file) >= startFromChunk
  )

  return index === -1 ? 0 : index
}

async function processChunks(message: HydrateStartMessage): Promise<void> {
  const { chunks, baseUrl, startFromChunk, totalChunks, initialRecordsLoaded } =
    message
  const startIndex = getStartIndex(chunks, startFromChunk)
  let recordsLoaded = initialRecordsLoaded
  let nextTextPromise: Promise<string> | null = null

  if (startIndex < chunks.length) {
    nextTextPromise = fetchChunkText(baseUrl, chunks[startIndex].file)
  }

  for (let index = startIndex; index < chunks.length; index++) {
    const chunk = chunks[index]
    const text = await nextTextPromise!
    const chunkNumber = getChunkNumber(chunk.file)

    if (index + 1 < chunks.length) {
      nextTextPromise = fetchChunkText(baseUrl, chunks[index + 1].file)
    } else {
      nextTextPromise = null
    }

    const records = parseNdjson(text)
    recordsLoaded = postBatches(records, recordsLoaded)

    const progressMessage: HydrateWorkerMessage = {
      type: "progress",
      currentChunk: chunkNumber,
      totalChunks,
      recordsLoaded,
      chunkFile: chunk.file,
    }
    self.postMessage(progressMessage)
  }

  const doneMessage: HydrateWorkerMessage = {
    type: "done",
    totalRecords: recordsLoaded,
  }
  self.postMessage(doneMessage)
}

self.onmessage = (event: MessageEvent<HydrateStartMessage>) => {
  void processChunks(event.data).catch((error: unknown) => {
    const message: HydrateWorkerMessage = {
      type: "error",
      message:
        error instanceof Error ? error.message : "Worker hydration failed",
    }
    self.postMessage(message)
  })
}
