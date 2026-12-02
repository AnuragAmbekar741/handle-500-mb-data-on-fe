import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import {
  FULL_DATASET_TOTALS,
  flattenVulnerabilityRecords,
  validateFindingStats,
  validateImageMetadata,
  type RawData,
} from "./lib/flatten-vulnerabilities"
import { writeVulnerabilityChunks } from "./lib/write-vulnerability-chunks"

const MANIFEST_VERSION = 1

const root = dirname(fileURLToPath(import.meta.url))
const inputPath = join(root, "../data/raw-data.json")
const outputDir = join(root, "../public/data/vulnerabilities")
const manifestPath = join(outputDir, "manifest.json")

if (!existsSync(inputPath)) {
  console.error(`Missing input file: ${inputPath}`)
  process.exit(1)
}

const rawData = JSON.parse(readFileSync(inputPath, "utf8")) as RawData

validateImageMetadata(rawData)

const records = flattenVulnerabilityRecords(rawData)
const { manifest, stats } = writeVulnerabilityChunks(
  records,
  outputDir,
  MANIFEST_VERSION,
)

validateFindingStats(stats, FULL_DATASET_TOTALS)

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))

const totalBytes = manifest.chunks.reduce((sum, chunk) => sum + chunk.bytes, 0)

console.log(`Wrote ${manifest.chunks.length} chunks to ${outputDir}`)
console.log(`Wrote ${manifestPath}`)
console.log("Total records:", manifest.totalRecords)
console.log("Total bytes:", totalBytes)
console.log("Chunks:", manifest.chunks)
