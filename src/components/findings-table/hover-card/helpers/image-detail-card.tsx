import {
  MONO_BADGE_CLASS,
  NEUTRAL_BADGE_CLASS,
} from "@/components/findings-table/hover-card/helpers/detail-card-badge-styles"
import {
  DetailCardBadgeList,
  DetailCardEyebrow,
  DetailCardHeroBadge,
  DetailCardMonoBlock,
  DetailCardShell,
} from "@/components/findings-table/hover-card/helpers/detail-card-rows"
import type { VulnerabilityRecord } from "@/types/vulnerability/vulnerability"

type ImageDetailCardProps = {
  record: Pick<
    VulnerabilityRecord,
    "groupName" | "repoName" | "imageName" | "imageVersion"
  >
}

export function ImageDetailCard({ record }: ImageDetailCardProps) {
  const scope = [record.groupName, record.repoName].filter(Boolean)

  return (
    <DetailCardShell>
      <DetailCardHeroBadge className={MONO_BADGE_CLASS}>
        {record.repoName}:{record.imageVersion}
      </DetailCardHeroBadge>
      <DetailCardBadgeList
        label="Scope"
        items={scope}
        badgeClassName={NEUTRAL_BADGE_CLASS}
      />
      <div className="flex flex-col gap-(--space-xs)">
        <DetailCardEyebrow>Registry</DetailCardEyebrow>
        <DetailCardMonoBlock>{record.imageName}</DetailCardMonoBlock>
      </div>
    </DetailCardShell>
  )
}
