import { useQueryClient } from "@tanstack/react-query"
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

function formatProgressMessage(recordsLoaded: number): string {
  return `Loading findings  (${recordsLoaded.toLocaleString()} records)`
}

const FINDINGS_INVALIDATE_MS = 750

export function useHydrationStatus(
  seedRecords: VulnerabilityRecord[] | undefined
) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<HydrationStatus>("idle")
  const seedRef = useRef(seedRecords)
  const runHydrationRef = useRef<
    (startFromChunk?: number) => Promise<void>
  >(async () => {})
  const invalidateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  useEffect(() => {
    seedRef.current = seedRecords
  }, [seedRecords])

  const scheduleFindingsInvalidation = useCallback(() => {
    if (invalidateTimeoutRef.current) {
      return
    }

    invalidateTimeoutRef.current = setTimeout(() => {
      invalidateTimeoutRef.current = null
      void queryClient.invalidateQueries({ queryKey: ["findings"] })
    }, FINDINGS_INVALIDATE_MS)
  }, [queryClient])

  useEffect(() => {
    return () => {
      if (invalidateTimeoutRef.current) {
        clearTimeout(invalidateTimeoutRef.current)
      }
    }
  }, [])

  const resumeHydration = useCallback(() => {
    resetHydrationForRetry()
    const { lastCompletedChunk } = getHydrationResumeState()
    const resumeFrom =
      lastCompletedChunk > 0 ? lastCompletedChunk + 1 : undefined
    void runHydrationRef.current(resumeFrom)
  }, [])

  const runHydration = useCallback(
    async (startFromChunk?: number) => {
      setStatus("hydrating")

      try {
        const skipSeed = (startFromChunk ?? 0) > 1

        await hydrateDatabase({
          seedRecords: skipSeed ? undefined : seedRef.current,
          startFromChunk,
          onProgress: (progress) => {
            toast.loading(formatProgressMessage(progress.recordsLoaded), {
              id: HYDRATION_TOAST_ID,
            })
            scheduleFindingsInvalidation()
          },
        })

        void queryClient.invalidateQueries({ queryKey: ["findings"] })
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
            onClick: resumeHydration,
          },
        })
      }
    },
    [queryClient, resumeHydration, scheduleFindingsInvalidation]
  )

  useEffect(() => {
    runHydrationRef.current = runHydration
  }, [runHydration])

  const retry = useCallback(() => {
    resumeHydration()
  }, [resumeHydration])

  useEffect(() => {
    if (!seedRecords?.length) {
      return
    }

    void runHydration()
  }, [seedRecords, runHydration])

  return { status, retry }
}
