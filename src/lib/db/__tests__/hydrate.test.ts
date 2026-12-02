import "fake-indexeddb/auto"

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { getManifest } from "@/api/vulnerabilities"
import {
  CHUNK_001_FILE,
  hydrateDatabase,
  resetHydrationForRetry,
  resetHydrationModuleState,
  type HydrateStartMessage,
  type HydrateWorkerMessage,
} from "@/lib/db/hydrate"
import { parseNdjson } from "@/lib/db/parse-ndjson"
import { db, HYDRATION_META_ID } from "@/lib/db/schema"
import type {
  VulnerabilityManifest,
  VulnerabilityRecord,
} from "@/types/vulnerability/vulnerability"

vi.mock("@/api/vulnerabilities", () => ({
  getManifest: vi.fn(),
}))

const seedRecord: VulnerabilityRecord = {
  id: "seed-001",
  cve: "CVE-2024-SEED",
  severity: "high",
  cvss: 8.0,
  riskFactors: ["Has fix"],
  published: "2024-01-01T00:00:00.000Z",
  packageName: "seed-pkg",
  packageVersion: "1.0.0",
  packageType: "jar",
  status: "open",
  link: "https://example.com",
  owner: "system",
  groupName: "group-a",
  repoName: "repo-a",
  imageName: "image-a",
  imageVersion: "1.0.0",
  exposed: false,
  criticalScore: 29,
  displayOrder: 0,
}

const chunk002Records: VulnerabilityRecord[] = [
  {
    ...seedRecord,
    id: "chunk2-a",
    cve: "CVE-2024-002A",
  },
  {
    ...seedRecord,
    id: "chunk2-b",
    cve: "CVE-2024-002B",
  },
]

const chunk003Records: VulnerabilityRecord[] = [
  {
    ...seedRecord,
    id: "chunk3-a",
    cve: "CVE-2024-003A",
  },
]

const chunkTexts: Record<string, string> = {
  "chunk-002.ndjson": chunk002Records.map((r) => JSON.stringify(r)).join("\n"),
  "chunk-003.ndjson": chunk003Records.map((r) => JSON.stringify(r)).join("\n"),
}

const testManifest: VulnerabilityManifest = {
  version: 2,
  generatedAt: "2024-01-01T00:00:00.000Z",
  totalRecords: 4,
  chunks: [
    { file: CHUNK_001_FILE, records: 1, bytes: 100 },
    { file: "chunk-002.ndjson", records: 2, bytes: 200 },
    { file: "chunk-003.ndjson", records: 1, bytes: 100 },
  ],
}

let failAtChunkNumber: number | null = null

function getChunkNumber(file: string): number {
  const match = file.match(/chunk-(\d+)\.ndjson/)
  return match ? Number.parseInt(match[1], 10) : 0
}

class MockWorker {
  onmessage: ((event: MessageEvent<HydrateWorkerMessage>) => void) | null = null

  postMessage(start: HydrateStartMessage): void {
    void this.simulate(start)
  }

  terminate(): void {}

  private async simulate(start: HydrateStartMessage): Promise<void> {
    try {
      const { chunks, baseUrl, startFromChunk, initialRecordsLoaded, totalChunks } =
        start
      let startIndex = 0

      if (startFromChunk && startFromChunk > 1) {
        const index = chunks.findIndex(
          (chunk) => getChunkNumber(chunk.file) >= startFromChunk
        )
        startIndex = index === -1 ? 0 : index
      }

      let recordsLoaded = initialRecordsLoaded

      for (let index = startIndex; index < chunks.length; index++) {
        const chunk = chunks[index]
        const chunkNumber = getChunkNumber(chunk.file)

        if (failAtChunkNumber === chunkNumber) {
          this.onmessage?.({
            data: { type: "error", message: "Simulated chunk failure" },
          } as MessageEvent<HydrateWorkerMessage>)
          return
        }

        const response = await fetch(`${baseUrl}${chunk.file}`)
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }

        const text = await response.text()
        const records = parseNdjson(text)

        this.onmessage?.({
          data: { type: "batch", records },
        } as MessageEvent<HydrateWorkerMessage>)

        recordsLoaded += records.length

        this.onmessage?.({
          data: {
            type: "progress",
            currentChunk: chunkNumber,
            totalChunks,
            recordsLoaded,
            chunkFile: chunk.file,
          },
        } as MessageEvent<HydrateWorkerMessage>)
      }

      this.onmessage?.({
        data: { type: "done", totalRecords: recordsLoaded },
      } as MessageEvent<HydrateWorkerMessage>)
    } catch (error) {
      this.onmessage?.({
        data: {
          type: "error",
          message: error instanceof Error ? error.message : "Worker failed",
        },
      } as MessageEvent<HydrateWorkerMessage>)
    }
  }
}

function makeRecords(count: number): VulnerabilityRecord[] {
  return Array.from({ length: count }, (_, index) => ({
    ...seedRecord,
    id: `filled-${index}`,
    cve: `CVE-2024-${String(index).padStart(4, "0")}`,
  }))
}

describe("hydrateDatabase", () => {
  beforeAll(async () => {
    vi.stubGlobal("Worker", MockWorker)
    await db.open()
  })

  beforeEach(async () => {
    resetHydrationModuleState()
    failAtChunkNumber = null
    await db.findings.clear()
    await db.hydrationMeta.clear()
    vi.mocked(getManifest).mockReset()

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input)
        const file = url.split("/").pop() ?? ""

        if (chunkTexts[file]) {
          return Promise.resolve({
            ok: true,
            text: () => Promise.resolve(chunkTexts[file]),
          })
        }

        return Promise.resolve({
          ok: false,
          status: 404,
          text: () => Promise.resolve(""),
        })
      })
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.stubGlobal("Worker", MockWorker)
  })

  it("skips hydration when manifest version matches hydrationMeta and findings count matches", async () => {
    const totalRecords = 10

    await db.findings.bulkAdd(makeRecords(totalRecords))
    await db.hydrationMeta.put({
      id: HYDRATION_META_ID,
      version: 1,
      hydratedAt: "2024-01-01T00:00:00.000Z",
      totalRecords,
      lastCompletedChunk: 0,
    })

    vi.mocked(getManifest).mockResolvedValue({
      ...testManifest,
      version: 1,
      totalRecords,
    })

    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(totalRecords)
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
  })

  it("re-hydrates when version matches but findings are empty", async () => {
    await db.hydrationMeta.put({
      id: HYDRATION_META_ID,
      version: 2,
      hydratedAt: "2024-01-01T00:00:00.000Z",
      totalRecords: testManifest.totalRecords,
      lastCompletedChunk: 0,
    })

    vi.mocked(getManifest).mockResolvedValue(testManifest)

    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(4)
    expect(vi.mocked(fetch)).toHaveBeenCalled()
  })

  it("re-hydrates when findings count is partial", async () => {
    await db.findings.bulkAdd(makeRecords(3))
    await db.hydrationMeta.put({
      id: HYDRATION_META_ID,
      version: 2,
      hydratedAt: "2024-01-01T00:00:00.000Z",
      totalRecords: 10,
      lastCompletedChunk: 0,
    })

    vi.mocked(getManifest).mockResolvedValue({
      ...testManifest,
      totalRecords: 10,
    })

    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(4)
    expect(vi.mocked(fetch)).toHaveBeenCalled()
  })

  it("re-hydrates when module cache is warm but findings were cleared", async () => {
    vi.mocked(getManifest).mockResolvedValue(testManifest)

    await hydrateDatabase({ seedRecords: [seedRecord] })
    expect(await db.findings.count()).toBe(4)

    await db.findings.clear()
    resetHydrationForRetry()

    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(4)
    expect(vi.mocked(fetch)).toHaveBeenCalled()
  })

  it("seeds chunk-001 and hydrates worker chunks into IndexedDB", async () => {
    vi.mocked(getManifest).mockResolvedValue(testManifest)

    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(4)
    const meta = await db.hydrationMeta.get(HYDRATION_META_ID)
    expect(meta).toEqual(
      expect.objectContaining({
        id: HYDRATION_META_ID,
        version: 2,
        totalRecords: 4,
      })
    )
  })

  it("resumes from failed chunk without re-seeding chunk-001", async () => {
    vi.mocked(getManifest).mockResolvedValue(testManifest)
    failAtChunkNumber = 3

    await expect(
      hydrateDatabase({ seedRecords: [seedRecord] })
    ).rejects.toThrow("Simulated chunk failure")

    expect(await db.findings.count()).toBe(3)

    failAtChunkNumber = null
    resetHydrationForRetry()

    await hydrateDatabase({
      seedRecords: [seedRecord],
      startFromChunk: 3,
    })

    expect(await db.findings.count()).toBe(4)
    const meta = await db.hydrationMeta.get(HYDRATION_META_ID)
    expect(meta?.version).toBe(2)
  })

  it("resumes from persisted chunk across a reload without clearing or re-fetching earlier chunks", async () => {
    vi.mocked(getManifest).mockResolvedValue(testManifest)

    // Phase 1: partial hydration that fails on chunk 3 (seed + chunk-002 land).
    failAtChunkNumber = 3
    await expect(
      hydrateDatabase({ seedRecords: [seedRecord] })
    ).rejects.toThrow("Simulated chunk failure")
    expect(await db.findings.count()).toBe(3)

    // Progress for chunk-002 was persisted durably to IndexedDB.
    const partialMeta = await db.hydrationMeta.get(HYDRATION_META_ID)
    expect(partialMeta?.lastCompletedChunk).toBe(2)

    // Phase 2: simulate a page reload — module memory is wiped, the DB survives.
    resetHydrationModuleState()
    failAtChunkNumber = null
    vi.mocked(fetch).mockClear()

    // Fresh load with no startFromChunk — should resume from persisted meta.
    await hydrateDatabase({ seedRecords: [seedRecord] })

    expect(await db.findings.count()).toBe(4)

    // Only chunk-003 was fetched on resume; chunk-002 was NOT re-downloaded.
    const fetchedFiles = vi
      .mocked(fetch)
      .mock.calls.map((call) => String(call[0]).split("/").pop())
    expect(fetchedFiles).toContain("chunk-003.ndjson")
    expect(fetchedFiles).not.toContain("chunk-002.ndjson")
  })
})
