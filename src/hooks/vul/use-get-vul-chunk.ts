import { useQuery } from "@tanstack/react-query"

import { getChunkRecords } from "@/api/vulnerabilities"

const CHUNK_PREVIEW_FILE = "chunk-001.ndjson"

export function useChunkPreviewQuery() {
  return useQuery({
    queryKey: ["vulnerabilities", "chunk-preview", CHUNK_PREVIEW_FILE],
    queryFn: () => getChunkRecords(CHUNK_PREVIEW_FILE),
    staleTime: Infinity,
  })
}
