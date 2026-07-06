import { parseNdjson } from "@/lib/db/parse-ndjson"
import { fetchApi, fetchText } from "@/lib/fetch"
import type {
  VulnerabilityManifest,
  VulnerabilityRecord,
} from "@/types/vulnerability/vulnerability"

export function getManifest(): Promise<VulnerabilityManifest> {
  return fetchApi("/data/vulnerabilities/manifest.json")
}

export async function getChunkRecords(
  file: string
): Promise<VulnerabilityRecord[]> {
  const text = await fetchText(`/data/vulnerabilities/${file}`)
  return parseNdjson(text)
}
