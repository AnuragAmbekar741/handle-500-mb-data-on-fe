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
  FINDINGS_PACKAGE_TYPES,
  FINDINGS_RISK_FACTORS,
} from "@/lib/findings/filter-allowlists"
import {
  HIVE_STATUS_LABELS,
  SEVERITY_CONFIG,
  UNTRIAGED_HIVE_STATUS_LABEL,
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
  hiveStatus: Sparkles,
  riskFactors: Zap,
  fixStatus: Wrench,
  owner: User,
  packageType: Layers,
  packageName: Package,
  published: Calendar,
}

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"]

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
    id: "hiveStatus",
    panel: "checkbox",
    label: "Hive status",
    options: [
      {
        value: "manual-norisk",
        label: HIVE_STATUS_LABELS["invalid - norisk"],
      },
      {
        value: "ai-norisk",
        label: HIVE_STATUS_LABELS["ai-invalid-norisk"],
      },
      {
        value: "untriaged",
        label: UNTRIAGED_HIVE_STATUS_LABEL,
      },
    ],
  },
  {
    id: "riskFactors",
    panel: "checkbox",
    label: "Risk factor",
    options: FINDINGS_RISK_FACTORS.map((factor) => ({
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
    options: FINDINGS_PACKAGE_TYPES.map((packageType) => ({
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
