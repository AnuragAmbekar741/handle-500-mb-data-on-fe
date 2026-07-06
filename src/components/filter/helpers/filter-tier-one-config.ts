import {
  KAI_STATUS_LABELS,
  SEVERITY_CONFIG,
  UNTRIAGED_KAI_STATUS_LABEL,
} from "@/components/findings-table/helpers/severity-styles"
import type {
  FilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import type { Severity } from "@/types/vulnerability/vulnerability"

export type FilterOption<T extends string = string> = {
  value: T
  label: string
}

export type FilterCategoryConfig = {
  id: FilterCategoryId
  label: string
  options: FilterOption<FindingsFiltersValue[FilterCategoryId][number]>[]
}

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

const MOCK_RISK_FACTORS = [
  "Has fix",
  "High severity",
  "Attack vector: network",
  "Attack complexity: low",
  "Remote code execution",
  "Privilege escalation",
  "Network exposure",
  "Dependency chain",
] as const

const MOCK_PACKAGE_TYPES = [
  "jar",
  "npm",
  "deb",
  "rpm",
  "go",
  "python",
  "gem",
] as const

export const FILTER_CATEGORIES: FilterCategoryConfig[] = [
  {
    id: "severity",
    label: "Severity",
    options: SEVERITY_ORDER.map((severity) => ({
      value: severity,
      label: SEVERITY_CONFIG[severity].label,
    })),
  },
  {
    id: "kaiStatus",
    label: "KAI status",
    options: [
      {
        value: "manual-norisk",
        label: KAI_STATUS_LABELS["invalid - norisk"],
      },
      {
        value: "ai-norisk",
        label: KAI_STATUS_LABELS["ai-invalid-norisk"],
      },
      {
        value: "untriaged",
        label: UNTRIAGED_KAI_STATUS_LABEL,
      },
    ],
  },
  {
    id: "riskFactors",
    label: "Risk factor",
    options: MOCK_RISK_FACTORS.map((factor) => ({
      value: factor,
      label: factor,
    })),
  },
  {
    id: "fixStatus",
    label: "Has fix",
    options: [
      { value: "open", label: "Open" },
      { value: "fixed", label: "Fixed" },
    ],
  },
  {
    id: "owner",
    label: "Owner",
    options: [
      { value: "system", label: "System" },
      { value: "user", label: "User" },
    ],
  },
  {
    id: "packageType",
    label: "Package type",
    options: MOCK_PACKAGE_TYPES.map((packageType) => ({
      value: packageType,
      label: packageType,
    })),
  },
]
