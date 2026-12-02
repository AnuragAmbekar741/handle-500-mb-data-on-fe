# ui_demo.json — Data Reference

> Concise reference for the vulnerability dataset: structure, glossary, cleaning, and preprocessing.

**Source file:** `public/ui_demo.json` (move to `data/raw/ui_demo.json` for production — see [Preprocessing](#preprocessing-strategy))

## Quick Reference

`ui_demo.json` is a **container-security scan export** (~371 MB) from a private registry environment. It nests vulnerability findings under organizational groups, application repos, and container images.

**Hierarchy:** `Dataset → groups → repos → images → vulnerabilities[]`

### Key counts

| Metric                          | Value                                        |
| ------------------------------- | -------------------------------------------- |
| File size                       | 371.2 MB                                     |
| Groups                          | 45                                           |
| Repos                           | 740                                          |
| Images                          | 1,030 (1,025 with vulns, 5 clean)            |
| Vulnerability findings          | **236,656**                                  |
| Unique CVE IDs                  | **2,713**                                    |
| Duplicate CVE within same image | 43,089 (same CVE, different package)         |
| `hiveStatus` present             | 12.3% (17,046 manual + 11,959 AI)            |
| Severity                        | medium 54%, low 26%, high 19%, critical 0.7% |

**Important:** A _finding_ is not the same as a _CVE_. One CVE can appear thousands of times across images and packages. Do not dedupe findings unless you are explicitly aggregating by CVE.

**Metadata sanity:** `image.metadata.totalVulns` and severity rollups match actual `vulnerabilities[]` lengths exactly (0 mismatches). Safe to use metadata for fast dashboard aggregation.

---

## JSON Structure

### Hierarchy tree

```
Dataset
├── name: string                    // always "default"
└── groups: Record<groupKey, Group>
    └── Group
        ├── name: string            // matches Record key
        └── repos: Record<repoKey, Repo>
            └── Repo
                ├── name: string    // matches Record key
                └── images: Record<versionKey, Image>
                    └── Image
                        ├── name, version, baseImage, buildType
                        ├── createTime, maintainer
                        ├── exposed, exposedPorts
                        ├── metadata: ImageMetadata
                        └── vulnerabilities: Vulnerability[]
```

### Record-key convention

Object keys always match inner `name` / `version` fields (verified: 0 mismatches).

| Level | Record key example | Inner `name` / `version`       |
| ----- | ------------------ | ------------------------------ |
| Group | `"1356-ci-cd"`     | `group.name === "1356-ci-cd"`  |
| Repo  | `"app_gonzfixi"`   | `repo.name === "app_gonzfixi"` |
| Image | `"1.0.5"`          | `image.version === "1.0.5"`    |

Image keys are **version tags**. `image.name` is the full registry URI (e.g. `quay.neelamcorp.priv/1356-ci-cd/app_gonzfixi:1.0.5`).

### Minimal examples

**Dataset root:**

```json
{
  "name": "default",
  "groups": {
    "1356-ci-cd": { "name": "1356-ci-cd", "repos": { "...": {} } }
  }
}
```

**Image (trimmed):**

```json
{
  "name": "quay.neelamcorp.priv/1356-ci-cd/app_gonzfixi:1.0.5",
  "version": "1.0.5",
  "baseImage": "quay.neelamcorp.priv/base-images/openjdk18-openshift:latest",
  "buildType": "java",
  "maintainer": "Red Hat OpenJDK <openjdk@redhat.com>",
  "createTime": "2024-03-20 13:58:02",
  "exposed": true,
  "exposedPorts": [{ "port": "8080", "protocol": "tcp" }],
  "metadata": { "totalVulns": 198, "criticalVulns": 1, "...": "..." },
  "vulnerabilities": [{ "cve": "CVE-2024-22262", "...": "..." }]
}
```

**Vulnerability (trimmed):**

```json
{
  "cve": "CVE-2024-22262",
  "severity": "high",
  "cvss": 8.1,
  "status": "fixed in 6.1.6, 6.0.19, 5.3.34",
  "description": "Applications that use UriComponentsBuilder...",
  "riskFactors": {
    "Attack complexity: low": {},
    "Attack vector: network": {},
    "Has fix": {},
    "High severity": {}
  },
  "link": "https://nvd.nist.gov/vuln/detail/CVE-2024-22262",
  "packageName": "spring-web",
  "packageVersion": "5.1.8.RELEASE",
  "packageType": "jar",
  "published": "2024-04-16 06:30:28",
  "fixDate": "2024-04-30 23:31:20",
  "applicableRules": ["<5.3.34"],
  "owner": "system"
}
```

**hiveStatus example (manual triage):**

```json
{
  "cve": "CVE-2015-1283",
  "severity": "high",
  "cvss": 6.8,
  "hiveStatus": "invalid - norisk",
  "packageName": "python",
  "packageVersion": "2.7.5",
  "status": "fixed in 44.0.2403.89",
  "owner": "system"
}
```

**hiveStatus example (AI triage):**

```json
{
  "cve": "CVE-2015-1283",
  "severity": "high",
  "cvss": 6.8,
  "hiveStatus": "ai-invalid-norisk",
  "packageName": "python",
  "packageVersion": "2.7.5",
  "status": "fixed in 44.0.2403.89",
  "owner": "system"
}
```

---

## Field Reference

### Image fields

| Field             | Type                   | Description                                                      |
| ----------------- | ---------------------- | ---------------------------------------------------------------- |
| `name`            | `string`               | Full container image URI with registry, path, and tag            |
| `version`         | `string`               | Image version/tag (matches Record key)                           |
| `baseImage`       | `string`               | Parent/base image used at build time; empty for some COTS images |
| `buildType`       | `string`               | Stack descriptor (e.g. `java`, `java,tomcat9`, `COTS`)           |
| `maintainer`      | `string`               | Image maintainer contact                                         |
| `createTime`      | `string`               | Image build timestamp (`YYYY-MM-DD HH:mm:ss`)                    |
| `exposed`         | `boolean`              | Whether the image has externally exposed ports                   |
| `exposedPorts`    | `{ port, protocol }[]` | List of exposed network ports                                    |
| `metadata`        | `ImageMetadata`        | Pre-aggregated vulnerability counts (see below)                  |
| `vulnerabilities` | `Vulnerability[]`      | Array of vulnerability findings for this image                   |

### ImageMetadata fields

Pre-computed rollups at the image level. Summing across all images reproduces dataset totals.

| Field                   | Type     | Description                                            |
| ----------------------- | -------- | ------------------------------------------------------ |
| `totalVulns`            | `number` | Total findings in `vulnerabilities[]`                  |
| `criticalVulns`         | `number` | Count where `severity === "critical"`                  |
| `highVulns`             | `number` | Count where `severity === "high"`                      |
| `mediumVulns`           | `number` | Count where `severity === "medium"`                    |
| `lowVulns`              | `number` | Count where `severity === "low"`                       |
| `unknownVulns`          | `number` | Count with unknown severity (always 0 in this dataset) |
| `systemVulns`           | `number` | Findings where `owner === "system"`                    |
| `userVulns`             | `number` | Findings where `owner === "user"`                      |
| `noriskVulns`           | `number` | Manual-triage norisk rollup (see note below)           |
| `noriskCriticalVulns`   | `number` | Manual norisk, critical severity                       |
| `noriskHighVulns`       | `number` | Manual norisk, high severity                           |
| `noriskMediumVulns`     | `number` | Manual norisk, medium severity                         |
| `noriskLowVulns`        | `number` | Manual norisk, low severity                            |
| `noAIRiskVulns`         | `number` | AI-triage norisk rollup                                |
| `noAIRiskCriticalVulns` | `number` | AI norisk, critical severity                           |
| `noAIRiskHighVulns`     | `number` | AI norisk, high severity                               |
| `noAIRiskMediumVulns`   | `number` | AI norisk, medium severity                             |
| `noAIRiskLowVulns`      | `number` | AI norisk, low severity                                |

**Metadata vs per-record `hiveStatus`:** `metadata.noAIRiskVulns` sum (11,959) matches per-record `hiveStatus === "ai-invalid-norisk"` exactly. `metadata.noriskVulns` sum (17,944) is ~898 higher than per-record `hiveStatus === "invalid - norisk"` (17,046). **Use per-record `hiveStatus` for filters**; use metadata for fast dashboard hints only.

### Vulnerability fields

| Field             | Type                     | Presence | Description                                          |
| ----------------- | ------------------------ | -------- | ---------------------------------------------------- |
| `cve`             | `string`                 | 100%     | CVE identifier (e.g. `CVE-2024-22262`)               |
| `severity`        | `string`                 | 100%     | `"critical"` \| `"high"` \| `"medium"` \| `"low"`    |
| `cvss`            | `number`                 | 100%     | CVSS score 0–10 (1,271 records are 0)                |
| `status`          | `string`                 | 100%     | Fix state text (`affected`, `fixed in …`); 960 empty |
| `description`     | `string`                 | 100%     | Long-form advisory text (~332 char median)           |
| `riskFactors`     | `Record<string, object>` | 100%     | Boolean tags as dict keys; values always `{}`        |
| `link`            | `string`                 | 100%     | NVD or vendor advisory URL                           |
| `packageName`     | `string`                 | 100%     | Affected package name                                |
| `packageVersion`  | `string`                 | 100%     | Installed package version                            |
| `packageType`     | `string`                 | 100%     | Package ecosystem (`jar`, `package`, `python`, …)    |
| `published`       | `string`                 | 100%     | CVE publish date (`YYYY-MM-DD HH:mm:ss`)             |
| `fixDate`         | `string`                 | 98.8%    | Patch availability date; 2,894 empty                 |
| `owner`           | `string`                 | 100%     | `"system"` (base image) or `"user"` (app layer)      |
| `applicableRules` | `string[]`               | 100%     | Version constraint rules (e.g. `["<5.3.34"]`)        |
| `layerTime`       | `string`                 | 100%     | Layer creation time; 9,895 use sentinel `1970-01-01` |
| `hiveStatus`       | `string`                 | 12.3%    | Triage label — see [Glossary](#glossary)             |
| `advisoryType`    | `string`                 | 100%     | Always empty — safe to strip                         |
| `cause`           | `string`                 | 100%     | Always empty — safe to strip                         |
| `exploit`         | `string`                 | 100%     | Always empty — safe to strip                         |
| `path`            | `string`                 | 100%     | Always empty — safe to strip                         |
| `type`            | `string`                 | 100%     | Always empty — safe to strip                         |
| `vecStr`          | `string`                 | 100%     | Always empty — safe to strip                         |

### riskFactors shape

Keys are human-readable labels. Values are always empty objects `{}`. **Extract keys only:**

```typescript
const factors: string[] = Object.keys(vuln.riskFactors ?? {})
// ["Has fix", "Attack vector: network", ...]
```

2,456 records have an empty `riskFactors` dict — treat as `[]`.

---

## Glossary

### CVE

Common Vulnerabilities and Exposures ID — a standardized name for a publicly known security flaw (e.g. `CVE-2024-22262`). This dataset has **2,713 unique CVE IDs** spread across **236,656 findings**.

### Vulnerability / finding

A single scanner result: one CVE affecting one package at one version inside one container image. Findings are the atomic unit for tables, filters, and counts. The same CVE in the same image can appear multiple times if different packages are affected (43,089 such duplicates).

### Group

Top-level organizational partition, typically a CI/CD namespace. 45 groups with keys like `1356-ci-cd`, `1357-ci-cd`. Each group contains multiple application repos.

### Repo

An application or service within a group (e.g. `app_gonzfixi`). 740 repos total. Repos contain one or more image versions.

### Image

A specific container image build identified by registry URI and version tag. 1,030 images; 5 have zero vulnerabilities. Images carry both scan results (`vulnerabilities[]`) and pre-computed rollups (`metadata`).

### Severity

Qualitative risk bucket assigned by the scanner: `critical`, `high`, `medium`, or `low`. Distribution is heavily weighted toward medium (54%) and low (26%).

### CVSS

Common Vulnerability Scoring System — numeric score from 0 to 10 indicating exploitability and impact. 1,271 findings have CVSS 0 (informational or unscored).

### riskFactors

Scanner-derived boolean tags describing exploit characteristics (e.g. `"Has fix"`, `"Remote execution"`). Stored as dict keys with empty object values. Used for bar charts and filter predicates.

### hiveStatus

Manual or AI triage outcome marking a finding as a false positive. Only 12.3% of records have this field. Two values drive the app's Analysis modes:

| Value                 | Meaning                          | Filter mode                        |
| --------------------- | -------------------------------- | ---------------------------------- |
| `"invalid - norisk"`  | Manually reviewed — no real risk | Excluded by **Analysis** button    |
| `"ai-invalid-norisk"` | AI-reviewed — no real risk       | Excluded by **AI Analysis** button |

Records without `hiveStatus` are untriaged and pass both filters.

### owner

Who introduced the vulnerable component:

| Value    | Count   | Meaning                             |
| -------- | ------- | ----------------------------------- |
| `system` | 170,805 | From base image / OS packages       |
| `user`   | 65,851  | From application-layer dependencies |

### status

Human-readable fix state from the scanner. Common values: `affected` (39,286 records) or `fixed in <version>` (many variants). Useful for detail views; not used in overview preprocess.

### metadata

Image-level pre-aggregated counts. Use for fast KPI and severity charts without iterating every vulnerability. Validated to match actual array lengths.

### applicableRules

Version constraint strings indicating which fixed versions resolve the vulnerability (e.g. `["<5.3.34"]`). Pairs with `status` and `packageVersion` for fix guidance.

### baseImage / buildType

`baseImage` is the parent image the container was built from. `buildType` describes the technology stack (`java`, `COTS`, `httpd,httpd24`, etc.). Useful for grouping and inventory views.

---

## Data Quality & Cleaning

### Safe to strip (no UI data loss)

| Field(s)                                                     | Reason                                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `advisoryType`, `cause`, `exploit`, `path`, `type`, `vecStr` | Always empty string in all 236,656 records                                   |
| `description`                                                | Omit from overview preprocess (~400 char avg each; largest size contributor) |
| `exposedPorts`                                               | Omit unless building network-exposure features                               |

Stripping the 6 empty fields plus `description` from a flat export reduces output size significantly (~80–120 MB vs 371 MB).

### Normalize on ingest

| Field                                             | Issue                                             | Recommended transform                                   |
| ------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------- |
| `published`, `fixDate`, `createTime`, `layerTime` | Format `"YYYY-MM-DD HH:mm:ss"`                    | Parse to `Date` or ISO 8601; bucket trends by `YYYY-MM` |
| `riskFactors`                                     | Dict with `{}` values                             | `Object.keys()` → `string[]`                            |
| `description`                                     | ~11,028 records contain literal `u00a0` artifacts | Decode unicode escapes on ingest                        |
| `layerTime`                                       | 9,895 records use `1970-01-01 00:00:00` sentinel  | Treat as `null` / omit                                  |
| `fixDate`                                         | 2,894 empty strings                               | Treat as optional (`undefined`)                         |
| `hiveStatus`                                       | Missing on 87.7% of records                       | Leave `undefined`; do not default to a value            |

### Do NOT remove

| Pattern                       | Why keep it                                                                |
| ----------------------------- | -------------------------------------------------------------------------- |
| Duplicate CVEs in same image  | 20,993 image-CVE pairs span multiple packages — each is a distinct finding |
| Missing `hiveStatus`           | Expected; 87.7% of records are untriaged, not corrupt                      |
| CVSS = 0                      | 1,271 informational/unscored entries — valid data                          |
| Images with 0 vulnerabilities | 5 clean images — valid inventory entries                                   |

### Validation checks (automate in preprocess scripts)

```typescript
// Per image
assert(image.metadata.totalVulns === image.vulnerabilities.length)

// Dataset triage totals
assert(
  triage.manualNorisk.count +
  triage.aiNorisk.count +
  triage.untriaged ===
  totalFindings
)

// Severity slices sum to total
assert(
  critical + high + medium + low === totalFindings
)

// Metadata AI norisk matches per-record count
assert(metadata.noAIRiskVulns.sum === hiveStatusAiInvalidCount) // exact match
// Manual norisk metadata may differ by ~898 — prefer per-record hiveStatus
```

---

## Preprocessing Strategy

The 371 MB raw file must **not** be loaded in the browser main thread. Use a two-track offline preprocess approach.

```mermaid
flowchart TB
  raw["data/raw/ui_demo.json\n371MB gitignored"]
  overviewScript["scripts/preprocess-overview.ts"]
  overviewOut["public/data/overview.json\n~few KB committed"]
  flatScript["scripts/preprocess-vulnerabilities.ts\nfuture"]
  flatOut["public/data/vulnerabilities/\nindexed flat records"]
  overviewPage["/overview page"]
  cvePage["/cve page + filters"]

  raw --> overviewScript --> overviewOut --> overviewPage
  raw --> flatScript --> flatOut --> cvePage
```

### Track A — Overview dashboard (implement first)

Follow [overview-implementation.md](./overview-implementation.md).

| Step | Action                                                                   |
| ---- | ------------------------------------------------------------------------ |
| 1    | Move `public/ui_demo.json` → `data/raw/ui_demo.json`; gitignore raw data |
| 2    | Run `scripts/preprocess-overview.ts` offline (Node + `tsx`)              |
| 3    | Output `public/data/overview.json` (~few KB, committed to repo)          |
| 4    | Runtime: React Query fetches `overview.json` — no raw file in browser    |

**Per-vulnerability fields to read (overview only):**

`cve`, `severity`, `hiveStatus`, `riskFactors`, `published`

**Fast path for severity KPIs:** use `image.metadata` counts (validated exact match).

**Output shape (`OverviewData`):**

- KPIs (total findings, unique CVEs, critical+high, triaged, inventory)
- Severity distribution (4 slices with percents)
- Top 15 risk factors
- Monthly trend (`trendByMonth`)
- Triage breakdown (manual norisk, AI norisk, untriaged)
- Filter baselines (counts after Analysis / AI Analysis / both)

### Track B — Full interactive dataset (CVE table, search, filters)

Follow [technical-requirements.md](./technical-requirements.md).

**Flatten** nested JSON into queryable records:

```typescript
interface VulnerabilityRecord {
  id: string                    // stable composite or hash
  cve: string
  severity: Severity
  cvss: number
  hiveStatus?: HiveStatus
  riskFactors: string[]
  published: Date
  fixDate?: Date
  packageName: string
  packageVersion: string
  packageType: string
  description: string
  link: string
  status: string
  owner: string
  // Denormalized hierarchy
  groupName: string
  repoName: string
  imageName: string
  imageVersion: string
}

type HiveStatus = "invalid - norisk" | "ai-invalid-norisk"
type Severity = "critical" | "high" | "medium" | "low"
```

**Stable ID:** composite key `{group}:{repo}:{imageVersion}:{cve}:{packageName}:{packageVersion}` or a hash thereof.

**Build indexes** for O(1) filter lookups: `severity`, `hiveStatus`, `cve`, `published`, `riskFactors`, `packageType`, `owner`, composite filter keys.

**Delivery options (ranked):**

| Option           | Approach                                                                         | Pros                                                                |
| ---------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1. Recommended   | Build-time script → slim JSONL or chunked JSON in `public/data/vulnerabilities/` | Fast runtime, no worker complexity; ~80–120 MB without descriptions |
| 2. Alternative   | Web Worker parse + IndexedDB cache on first visit                                | No build step; slower first load                                    |
| 3. Avoid for MVP | Ship full 371 MB to client                                                       | Blocks main thread, poor UX                                         |

### Filter logic (required)

```typescript
// Analysis — exclude manual false positives
const passesAnalysis = (v: VulnerabilityRecord) =>
  v.hiveStatus !== "invalid - norisk"

// AI Analysis — exclude AI false positives
const passesAiAnalysis = (v: VulnerabilityRecord) =>
  v.hiveStatus !== "ai-invalid-norisk"
```

Buttons can be combined. Pre-compute `filterBaselines` during offline preprocess:

| Baseline              | Formula                     |
| --------------------- | --------------------------- |
| `all`                 | total findings              |
| `afterManualAnalysis` | total − manual norisk count |
| `afterAiAnalysis`     | total − AI norisk count     |
| `afterBoth`           | total − manual − AI         |

### Testing

| Artifact                                       | Purpose                                                   |
| ---------------------------------------------- | --------------------------------------------------------- |
| `scripts/__tests__/fixtures/mini-ui-demo.json` | ~3 images, ~20 vulns for fast tests                       |
| Vitest tests per module                        | KPI sums, severity percents, triage math, trend bucketing |
| `npm run preprocess:overview`                  | Regenerate `overview.json` before committing              |

---

## Appendix — Dataset Statistics

### Severity distribution

| Severity | Count   | Percent |
| -------- | ------- | ------- |
| medium   | 127,993 | 54.1%   |
| low      | 61,049  | 25.8%   |
| high     | 45,841  | 19.4%   |
| critical | 1,773   | 0.7%    |

### hiveStatus distribution

| Status                  | Count   | Percent |
| ----------------------- | ------- | ------- |
| _(missing / untriaged)_ | 207,651 | 87.7%   |
| `invalid - norisk`      | 17,046  | 7.2%    |
| `ai-invalid-norisk`     | 11,959  | 5.1%    |

47 unique CVE IDs carry more than one `hiveStatus` value across different findings.

### Owner distribution

| Owner  | Count   |
| ------ | ------- |
| system | 170,805 |
| user   | 65,851  |

### Risk factors (all 13 keys)

| Factor                       | Count   |
| ---------------------------- | ------- |
| Has fix                      | 193,926 |
| Attack vector: network       | 175,691 |
| Attack complexity: low       | 144,929 |
| Medium severity              | 127,993 |
| DoS - High                   | 99,666  |
| High severity                | 45,841  |
| DoS - Low                    | 45,071  |
| Package in use               | 28,859  |
| Recent vulnerability         | 22,281  |
| Remote execution             | 13,325  |
| Exploit exists - POC         | 11,544  |
| Exploit exists - in the wild | 2,668   |
| Critical severity            | 1,773   |

### Package types

| Type    | Count   |
| ------- | ------- |
| package | 145,752 |
| jar     | 85,821  |
| python  | 3,506   |
| go      | 816     |
| app     | 372     |
| nodejs  | 289     |
| gem     | 100     |

### Build types (top 10)

| Build type                            | Images |
| ------------------------------------- | ------ |
| java                                  | 635    |
| java,tomcat9                          | 232    |
| COTS                                  | 84     |
| httpd,httpd24                         | 23     |
| minimal rhel8                         | 19     |
| nginx,rh-nginx116                     | 7      |
| python,python39,python-39,rh-python39 | 5      |
| nginx,rh-nginx112                     | 5      |
| python,python38,python-38,rh-python38 | 4      |
| nginx,nginx-122                       | 4      |

### Published year distribution

| Year | Count  |
| ---- | ------ |
| 2015 | 1,652  |
| 2016 | 3,099  |
| 2017 | 6,127  |
| 2018 | 9,524  |
| 2019 | 23,032 |
| 2020 | 37,636 |
| 2021 | 24,562 |
| 2022 | 39,117 |
| 2023 | 42,387 |
| 2024 | 44,049 |
| 2025 | 5,471  |

### Description stats

| Stat                        | Value          |
| --------------------------- | -------------- |
| Min length                  | 4 chars        |
| Median length               | 332 chars      |
| Max length                  | 1,412 chars    |
| Average length              | 457 chars      |
| Unicode artifacts (`u00a0`) | 11,028 records |

### Common status values (top 5)

| Status                           | Count  |
| -------------------------------- | ------ |
| `affected`                       | 39,286 |
| `fixed in 32.0.0`                | 3,474  |
| `fixed in 2.1.0-14.el7_9`        | 3,180  |
| `fixed in 1.8.0.322.b06-1.el7_9` | 2,820  |
| `fixed in 1.31`                  | 2,675  |
