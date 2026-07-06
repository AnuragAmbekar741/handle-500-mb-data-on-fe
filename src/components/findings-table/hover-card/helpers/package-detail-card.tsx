import {
  MONO_BADGE_CLASS,
  NEUTRAL_BADGE_CLASS,
  upstreamStatusBadgeClass,
} from "@/components/findings-table/hover-card/helpers/detail-card-badge-styles"
import {
  DetailCardBadgeList,
  DetailCardHeroBadge,
  DetailCardShell,
} from "@/components/findings-table/hover-card/helpers/detail-card-rows"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

type PackageDetailCardProps = {
  record: Pick<
    VulnerabilityRecord,
    "packageName" | "packageVersion" | "packageType" | "status"
  >
}

export function PackageDetailCard({ record }: PackageDetailCardProps) {
  const details = [record.packageVersion, record.packageType].filter(Boolean)

  return (
    <DetailCardShell>
      <DetailCardHeroBadge className={MONO_BADGE_CLASS}>
        {record.packageName}
      </DetailCardHeroBadge>
      <DetailCardBadgeList
        label="Details"
        items={details}
        getBadgeClassName={(item) =>
          item === record.packageVersion
            ? MONO_BADGE_CLASS
            : NEUTRAL_BADGE_CLASS
        }
      />
      {record.status ? (
        <DetailCardBadgeList
          label="Upstream status"
          items={[record.status]}
          badgeClassName={upstreamStatusBadgeClass(record.status)}
        />
      ) : null}
    </DetailCardShell>
  )
}
