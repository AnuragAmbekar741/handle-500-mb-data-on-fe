import Dexie, { type EntityTable } from "dexie"

import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

export const HYDRATION_META_ID = "current" as const

export type HydrationMeta = {
  id: typeof HYDRATION_META_ID
  version: number
  hydratedAt: string
  totalRecords: number
  lastCompletedChunk: number
}

class VulnerabilityDatabase extends Dexie {
  findings!: EntityTable<VulnerabilityRecord, "id">
  hydrationMeta!: EntityTable<HydrationMeta, "id">

  constructor() {
    super("vulnerability-findings")
    this.version(1).stores({
      findings:
        "id, severity, hiveStatus, cve, packageName, packageType, owner, published, cvss, *riskFactors, [severity+hiveStatus]",
      hydrationMeta: "id",
    })
    this.version(2).stores({
      findings:
        "id, severity, hiveStatus, cve, packageName, packageType, owner, published, cvss, criticalScore, displayOrder, *riskFactors, [severity+hiveStatus]",
      hydrationMeta: "id",
    })
  }
}

export const db = new VulnerabilityDatabase()
