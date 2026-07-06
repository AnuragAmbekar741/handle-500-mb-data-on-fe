import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import {
  getHydrationResumeState,
  hydrateDatabase,
  HYDRATION_TOAST_ID,
  resetHydrationForRetry,
  type HydrationStatus,
} from "@/lib/db/hydrate"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

function formatProgressMessage(
  currentChunk: number,
  totalChunks: number,
  recordsLoaded: number
): string {
  return `Loading findings… chunk ${currentChunk} of ${totalChunks} (${recordsLoaded.toLocaleString()} records)`
}

export function useHydrationStatus(
  seedRecords: VulnerabilityRecord[] | undefined
) {
  const [status, setStatus] = useState<HydrationStatus>("idle")
  const seedRef = useRef(seedRecords)
  seedRef.current = seedRecords

  const runHydration = useCallback(async (startFromChunk?: number) => {
    setStatus("hydrating")

    try {
      const skipSeed = (startFromChunk ?? 0) > 1

      await hydrateDatabase({
        seedRecords: skipSeed ? undefined : seedRef.current,
        startFromChunk,
        onProgress: (progress) => {
          toast.loading(
            formatProgressMessage(
              progress.currentChunk,
              progress.totalChunks,
              progress.recordsLoaded
            ),
            { id: HYDRATION_TOAST_ID }
          )
        },
      })

      setStatus("ready")
      toast.success("Findings loaded", { id: HYDRATION_TOAST_ID })
    } catch (error) {
      setStatus("error")
      const message =
        error instanceof Error ? error.message : "Hydration failed"

      toast.error(message, {
        id: HYDRATION_TOAST_ID,
        action: {
          label: "Retry",
          onClick: () => {
            resetHydrationForRetry()
            const { lastCompletedChunk } = getHydrationResumeState()
            const resumeFrom =
              lastCompletedChunk > 0 ? lastCompletedChunk + 1 : undefined
            void runHydration(resumeFrom)
          },
        },
      })
    }
  }, [])

  const retry = useCallback(() => {
    resetHydrationForRetry()
    const { lastCompletedChunk } = getHydrationResumeState()
    const resumeFrom =
      lastCompletedChunk > 0 ? lastCompletedChunk + 1 : undefined
    void runHydration(resumeFrom)
  }, [runHydration])

  useEffect(() => {
    if (!seedRecords?.length) {
      return
    }

    void runHydration()
  }, [seedRecords, runHydration])

  return { status, retry }
}
