import { createColumnHelper } from "@tanstack/react-table"
import { Link } from "react-router-dom"

import { FindingHoverCard } from "@/components/findings-table/hover-card/FindingHoverCard"
import { CveDetailCard } from "@/components/findings-table/hover-card/helpers/cve-detail-card"
import { ImageDetailCard } from "@/components/findings-table/hover-card/helpers/image-detail-card"
import { PackageDetailCard } from "@/components/findings-table/hover-card/helpers/package-detail-card"
import { formatPublished } from "@/components/findings-table/helpers/format-published"
import {
  KAI_STATUS_LABELS,
  UNTRIAGED_KAI_STATUS_BADGE_CLASS,
  UNTRIAGED_KAI_STATUS_LABEL,
  SEVERITY_CONFIG,
} from "@/components/findings-table/helpers/severity-styles"
import { Badge } from "@/components/ui/badge"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const columnHelper = createColumnHelper<VulnerabilityRecord>()

export const findingsTableColumns = [
  columnHelper.accessor("cve", {
    header: "CVE",
    cell: ({ getValue, row }) => {
      const cve = getValue()
      return (
        <FindingHoverCard
          trigger={
            <Link
              to={`/cve/${cve}`}
              className="text-mono text-ink no-underline hover:underline"
            >
              {cve}
            </Link>
          }
          triggerClassName="text-mono text-ink"
          contentClassName="w-[352px] max-w-[352px] p-0 overflow-hidden"
        >
          <CveDetailCard record={row.original} />
        </FindingHoverCard>
      )
    },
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
      const packageName = row.original.packageName
      return (
        <FindingHoverCard
          trigger={packageName}
          triggerClassName="text-body-sm text-ink"
        >
          <PackageDetailCard record={row.original} />
        </FindingHoverCard>
      )
    },
  }),
  columnHelper.accessor("imageName", {
    header: "Image",
    cell: ({ getValue, row }) => {
      const imageName = getValue()
      return (
        <FindingHoverCard
          trigger={imageName}
          triggerClassName="text-body-sm text-ink-muted"
        >
          <ImageDetailCard record={row.original} />
        </FindingHoverCard>
      )
    },
  }),
  columnHelper.accessor("fixDate", {
    header: "Fix",
    cell: ({ getValue }) => {
      const fixDate = getValue()
      if (!fixDate) {
        return (
          <Badge variant="outline" className="text-ink-subtle">
            Open
          </Badge>
        )
      }

      return (
        <span className="text-caption tabular-nums text-semantic-success">
          {formatPublished(fixDate)}
        </span>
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
          <Badge
            variant="outline"
            className={UNTRIAGED_KAI_STATUS_BADGE_CLASS}
          >
            {UNTRIAGED_KAI_STATUS_LABEL}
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
