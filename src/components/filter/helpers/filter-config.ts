import {
  Calendar,
  Layers,
  Package,
  Shield,
  Sparkles,
  User,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { getPublishedYearOptions } from "@/components/filter/helpers/published-year-options"
import {
  KAI_STATUS_LABELS,
  SEVERITY_CONFIG,
  UNTRIAGED_KAI_STATUS_LABEL,
} from "@/components/findings-table/helpers/severity-styles"
import type {
  ArrayFilterCategoryId,
  FilterCategoryId,
  FindingsFiltersValue,
} from "@/types/findings-filter"
import type { Severity } from "@/types/vulnerability/vulnerability"

export type FilterOption<T extends string | number = string> = {
  value: T
  label: string
}

export type CheckboxFilterCategoryConfig = {
  id: ArrayFilterCategoryId
  panel: "checkbox"
  label: string
  options: FilterOption<FindingsFiltersValue[ArrayFilterCategoryId][number]>[]
}

type SearchableCheckboxFilterCategoryConfig = {
  id: "packageName"
  panel: "searchable-checkbox"
  label: string
}

export type FilterCategoryConfig =
  | CheckboxFilterCategoryConfig
  | SearchableCheckboxFilterCategoryConfig

export const SEVERITY_DOT_CLASS: Record<Severity, string> = {
  critical: "bg-severity-critical",
  high: "bg-severity-high",
  medium: "bg-severity-medium",
  low: "bg-severity-low",
}

export const FILTER_CATEGORY_ICONS: Record<FilterCategoryId, LucideIcon> = {
  severity: Shield,
  kaiStatus: Sparkles,
  riskFactors: Zap,
  fixStatus: Wrench,
  owner: User,
  packageType: Layers,
  packageName: Package,
  published: Calendar,
}

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

const MOCK_RISK_FACTORS = [
  "Exploit exists - in the wild",
  "Exploit exists - POC",
  "Remote execution",
  "Attack vector: network",
  "Package in use",
  "Has fix",
  "Recent vulnerability",
  "High severity",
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
    panel: "checkbox",
    label: "Severity",
    options: SEVERITY_ORDER.map((severity) => ({
      value: severity,
      label: SEVERITY_CONFIG[severity].label,
    })),
  },
  {
    id: "kaiStatus",
    panel: "checkbox",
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
    panel: "checkbox",
    label: "Risk factor",
    options: MOCK_RISK_FACTORS.map((factor) => ({
      value: factor,
      label: factor,
    })),
  },
  {
    id: "fixStatus",
    panel: "checkbox",
    label: "Has fix",
    options: [
      { value: "open", label: "Open" },
      { value: "fixed", label: "Fixed" },
    ],
  },
  {
    id: "owner",
    panel: "checkbox",
    label: "Owner",
    options: [
      { value: "system", label: "System" },
      { value: "user", label: "User" },
    ],
  },
  {
    id: "packageType",
    panel: "checkbox",
    label: "Package type",
    options: MOCK_PACKAGE_TYPES.map((packageType) => ({
      value: packageType,
      label: packageType,
    })),
  },
  {
    id: "packageName",
    panel: "searchable-checkbox",
    label: "Package",
  },
  {
    id: "published",
    panel: "checkbox",
    label: "Published",
    options: getPublishedYearOptions().map((year) => ({
      value: year,
      label: String(year),
    })),
  },
]

export function getCategoryById(
  categoryId: FilterCategoryId
): FilterCategoryConfig {
  const category = FILTER_CATEGORIES.find((item) => item.id === categoryId)
  if (!category) {
    throw new Error(`Unknown filter category: ${categoryId}`)
  }

  return category
}

export function getFilterCategorySectionLabel(
  categoryId: FilterCategoryId
): string {
  if (categoryId === "published") {
    return "Published year"
  }

  return getCategoryById(categoryId).label
}

export function getFilterOptionLabel(
  categoryId: FilterCategoryId,
  optionValue: string | number
): string {
  const category = getCategoryById(categoryId)

  if (category.panel === "searchable-checkbox") {
    return String(optionValue)
  }

  const option = category.options.find((item) => item.value === optionValue)
  return option?.label ?? String(optionValue)
}
