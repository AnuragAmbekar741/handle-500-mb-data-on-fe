import {
  createWriteStream,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type { VulnerabilityManifest } from "../src/types/vulnerability/vulnerability"
import {
  FULL_DATASET_TOTALS,
  collectFindingStats,
  flattenVulnerabilityRecords,
  validateFindingStats,
  validateImageMetadata,
  type KaiData,
} from "./lib/flatten-vulnerabilities"

const MANIFEST_VERSION = 1
const TARGET_CHUNK_BYTES = 8 * 1024 * 1024

const root = dirname(fileURLToPath(import.meta.url))
const inputPath = join(root, "../data/kai-data.json")
const outputDir = join(root, "../public/data/vulnerabilities")
const manifestPath = join(outputDir, "manifest.json")

function padChunkIndex(index: number): string {
  return String(index).padStart(3, "0")
}

function writeChunkFiles(
  data: KaiData,
): { manifest: VulnerabilityManifest; stats: ReturnType<typeof collectFindingStats> } {
  rmSync(outputDir, { recursive: true, force: true })
  mkdirSync(outputDir, { recursive: true })

  const records = flattenVulnerabilityRecords(data)

  const stats = collectFindingStats(records)
  const chunks: VulnerabilityManifest["chunks"] = []

  let chunkIndex = 1
  let chunkFile = `chunk-${padChunkIndex(chunkIndex)}.ndjson`
  let chunkPath = join(outputDir, chunkFile)
  let stream = createWriteStream(chunkPath, { encoding: "utf8" })
  let chunkBytes = 0
  let chunkRecords = 0

  const rotateChunk = () => {
    stream.end()
    chunks.push({
      file: chunkFile,
      records: chunkRecords,
      bytes: chunkBytes,
    })

    chunkIndex += 1
    chunkFile = `chunk-${padChunkIndex(chunkIndex)}.ndjson`
    chunkPath = join(outputDir, chunkFile)
    stream = createWriteStream(chunkPath, { encoding: "utf8" })
    chunkBytes = 0
    chunkRecords = 0
  }

  for (const record of records) {
    const line = `${JSON.stringify(record)}\n`
    const lineBytes = Buffer.byteLength(line, "utf8")

    if (chunkRecords > 0 && chunkBytes + lineBytes > TARGET_CHUNK_BYTES) {
      rotateChunk()
    }

    stream.write(line)
    chunkBytes += lineBytes
    chunkRecords += 1
  }

  stream.end()

  if (chunkRecords > 0) {
    chunks.push({
      file: chunkFile,
      records: chunkRecords,
      bytes: chunkBytes,
    })
  }

  const manifest: VulnerabilityManifest = {
    version: MANIFEST_VERSION,
    generatedAt: new Date().toISOString(),
    totalRecords: stats.totalRecords,
    chunks,
  }

  return { manifest, stats }
}

const kaiData = JSON.parse(readFileSync(inputPath, "utf8")) as KaiData

validateImageMetadata(kaiData)

const { manifest, stats } = writeChunkFiles(kaiData)

validateFindingStats(stats, FULL_DATASET_TOTALS)

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))

const totalBytes = manifest.chunks.reduce((sum, chunk) => sum + chunk.bytes, 0)

console.log(`Wrote ${manifest.chunks.length} chunks to ${outputDir}`)
console.log(`Wrote ${manifestPath}`)
console.log("Total records:", manifest.totalRecords)
console.log("Total bytes:", totalBytes)
console.log("Chunks:", manifest.chunks)
