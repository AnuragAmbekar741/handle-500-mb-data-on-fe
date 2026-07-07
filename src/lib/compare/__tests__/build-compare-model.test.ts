import { describe, expect, it } from "vitest"

import { buildCompareModel } from "@/lib/compare/build-compare-model"
import type { CveSummary } from "@/types/vulnerability/vulnerability"

function makeSummary(overrides: Partial<CveSummary> & Pick<CveSummary, "cve">): CveSummary {
  return {
    maxSeverity: "high",
    maxCvss: 8.1,
    findingCount: 1,
    uniqueImages: 1,
    uniqueRepos: 1,
    hasFix: false,
    riskFactors: [],
    kaiStatusBreakdown: {
      manualNorisk: 0,
      aiNorisk: 0,
      untriaged: 1,
    },
    description: "Example description",
    link: `https://nvd.nist.gov/vuln/detail/${overrides.cve}`,
    affectedImages: [],
    ...overrides,
  }
}

describe("buildCompareModel", () => {
  it("builds risk matrix, overlap, and most flags from summaries", () => {
    const summaries = [
      makeSummary({
        cve: "CVE-2024-22262",
        findingCount: 3,
        riskFactors: ["Attack vector: network", "High severity"],
        affectedImages: [
          {
            groupName: "1356-ci-cd",
            repoName: "app_gonzfixi",
            imageName: "app_gonzfixi",
            imageVersion: "1.0.5",
            severity: "high",
            packageName: "spring-web",
          },
          {
            groupName: "1357-ci-cd",
            repoName: "app_other",
            imageName: "app_other",
            imageVersion: "3.1.0",
            severity: "medium",
            packageName: "spring-web",
          },
        ],
      }),
      makeSummary({
        cve: "CVE-2015-1283",
        findingCount: 2,
        maxSeverity: "medium",
        affectedImages: [
          {
            groupName: "1358-ci-cd",
            repoName: "app_isolated",
            imageName: "app_isolated",
            imageVersion: "1.0.0",
            severity: "medium",
            packageName: "python",
          },
        ],
      }),
      makeSummary({
        cve: "CVE-2020-1234",
        findingCount: 1,
        maxSeverity: "critical",
        maxCvss: 9.8,
        riskFactors: ["Critical severity"],
        affectedImages: [
          {
            groupName: "1356-ci-cd",
            repoName: "app_gonzfixi",
            imageName: "app_gonzfixi",
            imageVersion: "2.0.0",
            severity: "critical",
            packageName: "openssl",
          },
        ],
      }),
    ]

    const model = buildCompareModel(summaries)

    expect(model.columns).toHaveLength(3)
    expect(model.columns[0]?.columnLabel).toBe("A")
    expect(model.columns[0]?.isMostFindings).toBe(true)

    const attackVector = model.riskMatrix.find(
      (row) => row.factor === "Attack vector: network",
    )
    expect(attackVector?.presence).toEqual([true, false, false])
    expect(attackVector?.isShared).toBe(false)

    expect(model.overlap.commonPackages).toEqual([])
    expect(model.overlap.pairImageOverlaps).toEqual([])
    expect(model.overlap.isolated).not.toBeNull()
  })

  it("detects shared packages and image overlap across CVE pairs", () => {
    const summaries = [
      makeSummary({
        cve: "CVE-2024-22262",
        affectedImages: [
          {
            groupName: "1356-ci-cd",
            repoName: "app_gonzfixi",
            imageName: "app_gonzfixi",
            imageVersion: "1.0.5",
            severity: "high",
            packageName: "spring-web",
          },
        ],
      }),
      makeSummary({
        cve: "CVE-2024-22243",
        affectedImages: [
          {
            groupName: "1356-ci-cd",
            repoName: "app_gonzfixi",
            imageName: "app_gonzfixi",
            imageVersion: "1.0.5",
            severity: "medium",
            packageName: "spring-web",
          },
        ],
      }),
    ]

    const model = buildCompareModel(summaries)

    expect(model.overlap.commonPackages).toEqual(["spring-web"])
    expect(model.overlap.pairImageOverlaps).toHaveLength(1)
    expect(model.overlap.pairImageOverlaps[0]?.count).toBe(1)
    expect(model.overlap.pairImageOverlaps[0]?.images).toEqual([
      "app_gonzfixi:1.0.5",
    ])
  })

  it("requires at least two summaries", () => {
    expect(() =>
      buildCompareModel([makeSummary({ cve: "CVE-2024-22262" })]),
    ).toThrow("buildCompareModel requires at least 2 CVE summaries")
  })
})
