import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export function parseNdjson(text: string): VulnerabilityRecord[] {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as VulnerabilityRecord)
}
