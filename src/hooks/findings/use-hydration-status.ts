import { useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useRef, useState } from "react"

import { hydrateDatabase, type HydrationStatus } from "@/lib/db/hydrate"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const FINDINGS_INVALIDATE_MS = 750

type UseHydrationStatusOptions = {
  totalRecords?: number
  isDefaultView?: boolean
  isFindingsSettled?: boolean
}

export function useHydrationStatus(
  seedRecords: VulnerabilityRecord[] | undefined,
  options?: UseHydrationStatusOptions
) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<HydrationStatus>("idle")
  const [recordsLoaded, setRecordsLoaded] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const seedRef = useRef(seedRecords)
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

  const runHydration = useCallback(async () => {
    setStatus("hydrating")
    setErrorMessage(null)

    try {
      await hydrateDatabase({
        seedRecords: seedRef.current,
        onProgress: (progress) => {
          setRecordsLoaded(progress.recordsLoaded)
          scheduleFindingsInvalidation()
        },
      })

      void queryClient.invalidateQueries({ queryKey: ["findings"] })
      setStatus("ready")
    } catch (error) {
      setStatus("error")
      setErrorMessage(
        error instanceof Error ? error.message : "Hydration failed"
      )
    }
  }, [queryClient, scheduleFindingsInvalidation])

  const retry = useCallback(() => {
    window.location.reload()
  }, [])

  useEffect(() => {
    if (!seedRecords?.length) {
      return
    }

    void runHydration()
  }, [seedRecords, runHydration])

  useEffect(() => {
    if (status !== "ready") {
      return
    }
    if (!options?.isDefaultView) {
      return
    }
    if (options?.totalRecords !== 0) {
      return
    }
    if (!options?.isFindingsSettled) {
      return
    }
    if (!seedRecords?.length) {
      return
    }

    window.location.reload()
  }, [
    status,
    options?.totalRecords,
    options?.isDefaultView,
    options?.isFindingsSettled,
    seedRecords,
  ])

  return { status, retry, recordsLoaded, errorMessage }
}
