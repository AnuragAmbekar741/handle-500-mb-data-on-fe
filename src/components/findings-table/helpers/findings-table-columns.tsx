import { createColumnHelper } from "@tanstack/react-table"

import { formatPublished } from "@/components/findings-table/helpers/format-published"
import {
  KAI_STATUS_LABELS,
  NO_KAI_STATUS_LABEL,
  SEVERITY_CONFIG,
} from "@/components/findings-table/helpers/severity-styles"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const columnHelper = createColumnHelper<VulnerabilityRecord>()

export const findingsTableColumns = [
  columnHelper.accessor("cve", {
    header: "CVE",
    cell: ({ getValue }) => (
      <span className="text-mono text-ink">{getValue()}</span>
    ),
  }),
  columnHelper.accessor("severity", {
    header: "Severity",
    cell: ({ getValue }) => {
      const severity = getValue()
      const { label, badgeClass } = SEVERITY_CONFIG[severity]
      return (
        <Badge variant="outline" className={badgeClass}>
          {label}
        </Badge>
      )
    },
  }),
  columnHelper.accessor("cvss", {
    header: "CVSS",
    cell: ({ getValue }) => (
      <span className="text-body-sm text-ink">{getValue().toFixed(1)}</span>
    ),
  }),
  columnHelper.display({
    id: "package",
    header: "Package",
    cell: ({ row }) => {
      const packageLabel = `${row.original.packageName}@${row.original.packageVersion}`
      return (
        <Tooltip>
          <TooltipTrigger
            render={<span className="text-body-sm block truncate text-ink" />}
          >
            {packageLabel}
          </TooltipTrigger>
          <TooltipContent>{packageLabel}</TooltipContent>
        </Tooltip>
      )
    },
  }),
  columnHelper.accessor("imageName", {
    header: "Image",
    cell: ({ getValue }) => {
      const imageName = getValue()
      return (
        <Tooltip>
          <TooltipTrigger
            render={
              <span className="text-body-sm block truncate text-ink-muted" />
            }
          >
            {imageName}
          </TooltipTrigger>
          <TooltipContent>{imageName}</TooltipContent>
        </Tooltip>
      )
    },
  }),
  columnHelper.accessor("published", {
    header: "Published",
    cell: ({ getValue }) => (
      <span className="text-body-sm text-ink-muted">
        {formatPublished(getValue())}
      </span>
    ),
  }),
  columnHelper.accessor("kaiStatus", {
    header: "KAI Status",
    cell: ({ getValue }) => {
      const kaiStatus = getValue()
      if (!kaiStatus) {
        return (
          <Badge variant="outline" className="text-ink-subtle">
            {NO_KAI_STATUS_LABEL}
          </Badge>
        )
      }

      return (
        <Badge variant="outline" className="text-ink-muted">
          {KAI_STATUS_LABELS[kaiStatus]}
        </Badge>
      )
    },
  }),
]
