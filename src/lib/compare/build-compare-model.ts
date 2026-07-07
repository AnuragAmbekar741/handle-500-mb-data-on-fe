import type {
  AffectedImage,
  CveSummary,
} from "@/types/vulnerability/vulnerability"

export type CompareColumn = {
  summary: CveSummary
  columnLabel: string
  isMostFindings: boolean
  isMostUntriaged: boolean
}

export type CompareRiskFactorRow = {
  factor: string
  presence: boolean[]
  isShared: boolean
}

export type ComparePairImageOverlap = {
  cves: [string, string]
  count: number
  images: string[]
}

export type CompareIsolation = {
  cve: string
  repoLabel: string
}

export type CompareModel = {
  columns: CompareColumn[]
  riskMatrix: CompareRiskFactorRow[]
  overlap: {
    commonPackages: string[]
    pairImageOverlaps: ComparePairImageOverlap[]
    isolated: CompareIsolation | null
  }
}

const COLUMN_LABELS = ["A", "B", "C"]

function compareImageKey(image: AffectedImage): string {
  return `${image.groupName}:${image.repoName}:${image.imageName}:${image.imageVersion}`
}

export function formatCompareImageRef(image: AffectedImage): string {
  const { imageName, imageVersion } = image
  if (!imageVersion || imageName.endsWith(`:${imageVersion}`)) {
    return imageName
  }
  return `${imageName}:${imageVersion}`
}

function uniqueImageKeys(images: AffectedImage[]): Set<string> {
  return new Set(images.map(compareImageKey))
}

function uniquePackageNames(images: AffectedImage[]): Set<string> {
  return new Set(images.map((image) => image.packageName))
}

function intersectSets<T>(sets: Set<T>[]): Set<T> {
  if (sets.length === 0) return new Set()
  const [first, ...rest] = sets
  const result = new Set<T>()

  for (const value of first) {
    if (rest.every((set) => set.has(value))) {
      result.add(value)
    }
  }

  return result
}

function unionSets<T>(sets: Set<T>[]): Set<T> {
  const result = new Set<T>()
  for (const set of sets) {
    for (const value of set) {
      result.add(value)
    }
  }
  return result
}

function setsAreDisjoint(a: Set<string>, b: Set<string>): boolean {
  for (const value of a) {
    if (b.has(value)) return false
  }
  return true
}

function pickMostIndices(values: number[]): Set<number> {
  if (values.length === 0) return new Set()
  const max = Math.max(...values)
  const indices = values
    .map((value, index) => (value === max ? index : -1))
    .filter((index) => index >= 0)

  if (indices.length === values.length) return new Set()
  return new Set(indices)
}

function buildRiskMatrix(summaries: CveSummary[]): CompareRiskFactorRow[] {
  const factorSet = new Set<string>()
  for (const summary of summaries) {
    for (const factor of summary.riskFactors) {
      factorSet.add(factor)
    }
  }

  const factors = [...factorSet].sort()

  return factors.map((factor) => {
    const presence = summaries.map((summary) =>
      summary.riskFactors.includes(factor),
    )
    const isShared = presence.every(Boolean)

    return { factor, presence, isShared }
  })
}

function buildPairOverlaps(
  summaries: CveSummary[],
  imageKeysByCve: Map<string, Set<string>>,
  imagesByKey: Map<string, AffectedImage>,
): ComparePairImageOverlap[] {
  const overlaps: ComparePairImageOverlap[] = []

  for (let i = 0; i < summaries.length; i += 1) {
    for (let j = i + 1; j < summaries.length; j += 1) {
      const left = summaries[i]!
      const right = summaries[j]!
      const leftKeys = imageKeysByCve.get(left.cve) ?? new Set()
      const rightKeys = imageKeysByCve.get(right.cve) ?? new Set()
      const sharedKeys = [...leftKeys].filter((key) => rightKeys.has(key))
      if (sharedKeys.length === 0) continue

      overlaps.push({
        cves: [left.cve, right.cve],
        count: sharedKeys.length,
        images: sharedKeys
          .map((key) => imagesByKey.get(key))
          .filter((image): image is AffectedImage => image !== undefined)
          .map(formatCompareImageRef),
      })
    }
  }

  return overlaps
}

function buildIsolation(
  summaries: CveSummary[],
  imageKeysByCve: Map<string, Set<string>>,
): CompareIsolation | null {
  for (const summary of summaries) {
    const selfKeys = imageKeysByCve.get(summary.cve) ?? new Set<string>()
    const otherKeys = unionSets(
      summaries
        .filter((item) => item.cve !== summary.cve)
        .map((item) => imageKeysByCve.get(item.cve) ?? new Set<string>()),
    )

    if (selfKeys.size > 0 && setsAreDisjoint(selfKeys, otherKeys)) {
      const firstImage = summary.affectedImages[0]
      const repoLabel = firstImage
        ? `${firstImage.groupName}/${firstImage.repoName}`
        : summary.cve

      return { cve: summary.cve, repoLabel }
    }
  }

  return null
}

export function buildCompareModel(summaries: CveSummary[]): CompareModel {
  if (summaries.length < 2) {
    throw new Error("buildCompareModel requires at least 2 CVE summaries")
  }

  const imageKeysByCve = new Map<string, Set<string>>()
  const packageSets: Set<string>[] = []
  const imagesByKey = new Map<string, AffectedImage>()

  for (const summary of summaries) {
    const keys = uniqueImageKeys(summary.affectedImages)
    imageKeysByCve.set(summary.cve, keys)
    packageSets.push(uniquePackageNames(summary.affectedImages))

    for (const image of summary.affectedImages) {
      const key = compareImageKey(image)
      if (!imagesByKey.has(key)) {
        imagesByKey.set(key, image)
      }
    }
  }

  const commonPackages = [...intersectSets(packageSets)].sort()
  const findingCounts = summaries.map((summary) => summary.findingCount)
  const untriagedCounts = summaries.map(
    (summary) => summary.kaiStatusBreakdown.untriaged,
  )
  const mostFindings = pickMostIndices(findingCounts)
  const mostUntriaged = pickMostIndices(untriagedCounts)

  const columns: CompareColumn[] = summaries.map((summary, index) => ({
    summary,
    columnLabel: COLUMN_LABELS[index] ?? String(index + 1),
    isMostFindings: mostFindings.has(index),
    isMostUntriaged: mostUntriaged.has(index),
  }))

  return {
    columns,
    riskMatrix: buildRiskMatrix(summaries),
    overlap: {
      commonPackages,
      pairImageOverlaps: buildPairOverlaps(
        summaries,
        imageKeysByCve,
        imagesByKey,
      ),
      isolated: buildIsolation(summaries, imageKeysByCve),
    },
  }
}
