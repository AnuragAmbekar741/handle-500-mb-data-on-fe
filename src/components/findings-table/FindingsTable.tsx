import type { ReactNode } from "react"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { findingsTableColumns } from "@/components/findings-table/helpers/findings-table-columns"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/cn"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

const SKELETON_ROW_COUNT = 10
const COLUMN_COUNT = findingsTableColumns.length

const COLUMN_WIDTH_CLASS: Record<string, string> = {
  cve: "w-[120px] max-w-[120px]",
  severity: "w-[72px] max-w-[72px]",
  cvss: "w-[64px] max-w-[64px]",
  package: "w-[160px] max-w-[160px]",
  exposed: "w-[88px] max-w-[88px]",
  fixDate: "w-[96px] max-w-[96px]",
  published: "w-[96px] max-w-[96px]",
  hiveStatus: "w-[112px] max-w-[112px]",
}

type FindingsTableProps = {
  records: VulnerabilityRecord[]
  criticalRecordIds?: string[]
  isLoading: boolean
  isEmpty?: boolean
  emptyMessage?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  className?: string
}

export function FindingsTable({
  records,
  criticalRecordIds = [],
  isLoading,
  isEmpty = false,
  emptyMessage = "No findings yet",
  emptyDescription = "Findings will appear here once data is loaded.",
  emptyAction,
  className,
}: FindingsTableProps) {
  const criticalIdSet = new Set(criticalRecordIds)
  const table = useReactTable({
    data: records,
    columns: findingsTableColumns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className={cn("h-full min-h-0", className)}>
      <Table
        containerClassName="h-full min-h-0 overflow-auto"
        className="min-w-[920px] table-fixed"
      >
        <TableHeader className="sticky top-0 z-10 h-[3.5rem] bg-canvas shadow-md [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-canvas [&_th]:shadow-[0_1px_0_0_var(--hairline)] [&_tr]:border-hairline">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "text-caption text-ink-muted",
                    COLUMN_WIDTH_CLASS[header.column.id]
                  )}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {Array.from({ length: COLUMN_COUNT }, (_, cellIndex) => (
                  <TableCell key={`skeleton-${rowIndex}-${cellIndex}`}>
                    <Skeleton className="h-4 w-full max-w-[120px]" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : isEmpty ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={COLUMN_COUNT}
                className="h-48 text-center align-middle"
              >
                <div className="flex flex-col items-center gap-[var(--space-sm)]">
                  <p className="text-body text-ink-muted">{emptyMessage}</p>
                  {emptyDescription ? (
                    <p className="text-caption text-ink-subtle">
                      {emptyDescription}
                    </p>
                  ) : null}
                  {emptyAction}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    "border-hairline",
                    criticalIdSet.has(row.original.id) && "bg-severity-critical/10"
                  )}
                >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={COLUMN_WIDTH_CLASS[cell.column.id]}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
