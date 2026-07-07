import type { Owner, Severity } from "@/types/vulnerability/vulnerability"

export type FilterCategoryId =
  | "severity"
  | "kaiStatus"
  | "riskFactors"
  | "fixStatus"
  | "owner"
  | "packageType"
  | "packageName"
  | "published"

export type KaiStatusFilter = "manual-norisk" | "ai-norisk" | "untriaged"

export type FixStatusFilter = "open" | "fixed"

export type ArrayFilterCategoryId = FilterCategoryId

export type FindingsFiltersValue = {
  severity: Severity[]
  kaiStatus: KaiStatusFilter[]
  riskFactors: string[]
  fixStatus: FixStatusFilter[]
  owner: Owner[]
  packageType: string[]
  packageName: string[]
  published: number[]
}

export const EMPTY_FINDINGS_FILTERS: FindingsFiltersValue = {
  severity: [],
  kaiStatus: [],
  riskFactors: [],
  fixStatus: [],
  owner: [],
  packageType: [],
  packageName: [],
  published: [],
}

export type AnalysisExclusions = {
  excludeManual: boolean
  excludeAi: boolean
}

export const EMPTY_ANALYSIS_EXCLUSIONS: AnalysisExclusions = {
  excludeManual: false,
  excludeAi: false,
}
