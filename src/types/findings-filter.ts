import type { Owner, Severity } from "@/types/vulnerability/vulnerability"

export type FilterCategoryId =
  | "severity"
  | "kaiStatus"
  | "riskFactors"
  | "fixStatus"
  | "owner"
  | "packageType"

export type KaiStatusFilter = "manual-norisk" | "ai-norisk" | "untriaged"

export type FixStatusFilter = "open" | "fixed"

export type FindingsFiltersValue = {
  severity: Severity[]
  kaiStatus: KaiStatusFilter[]
  riskFactors: string[]
  fixStatus: FixStatusFilter[]
  owner: Owner[]
  packageType: string[]
}

export const EMPTY_FINDINGS_FILTERS: FindingsFiltersValue = {
  severity: [],
  kaiStatus: [],
  riskFactors: [],
  fixStatus: [],
  owner: [],
  packageType: [],
}
