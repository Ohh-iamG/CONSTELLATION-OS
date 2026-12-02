<p align="center">
  <img width="360" alt="EI Constellation Moon Logo" src="https://github.com/user-attachments/assets/70f8b0fc-c8f2-418d-b3c2-c241ec4fb355" />
</p>

<h1 align="center">EARTH—I PTY LTD</h1>
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />
<h2 align="center">Technical White Paper: Deterministic Industrial Telemetry Aggregation, Composite Health Scoring, and Tiered Gate Authorization in CONSTELLATION-OS-</h2>


```

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />
```
<p align="center">
  <strong>Document Reference:</strong> <code>E1-CONSTELLATION-WHITEPAPER-2026-V1</code> &nbsp;|&nbsp;
  <strong>Version:</strong> <code>1.1 (Enhanced Reference Edition)</code> &nbsp;|&nbsp;
  <strong>Jurisdiction:</strong> Western Australia
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />
</p>

### Document Control & Corporate Metadata

| Attribute | Specification |
| :--- | :--- |
| **System Operator** | **EARTH—I PTY LTD** (Western Australia) |
| **Director** | Gerard Lamaro |
| **Corporate Identifiers** | **ACN:** `698 220 692` &nbsp;·&nbsp; **ABN:** `15 698 220 692` |
| **Source Repository** | `Ohh-iamG/CONSTELLATION-OS-` |
| **Core Logic Modules** | `src/logic/industrialReportStage1.ts`<br>`src/logic/industrialReportStage2.ts`<br>`src/logic/gateCore.ts` |

---
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />


## Abstract

Modern industrial and environmental monitoring pipelines often conflate raw sensor ingestion with operational risk evaluation and access control. This paper documents the deterministic software architecture implemented across three core modules of **CONSTELLATION-OS-**:

1. **Stage 1 Raw Industrial Data Aggregation** (`industrialReportStage1.ts`)
2. **Stage 2 Composite Site & System Health Synthesis** (`industrialReportStage2.ts`)
3. **Tiered Cryptographic / Code Gate Authorization** (`gateCore.ts`)

Together, these modules establish a reproducible, pure-functional pipeline that groups multi-stream telemetry, detects proportional mean deviations, computes weighted system health scores, flags underperforming operational sites, and enforces four-tier access resolution. We also present an end-to-end numerical walkthrough, exported TypeScript contracts, and architectural hardening priorities required for production deployment.

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />

### Executive Reference: System Constants & Decision Thresholds

| Parameter | Constant / Formula | Module | Operational Effect |
| :--- | :---: | :--- | :--- |
| **Stream Anomaly Deviation** | $\delta_{s,i} > 0.20$ (**20%**) | `Stage 1` | Flags observation as anomalous relative to stream mean $\mu_s$ |
| **Stage 1 Warning Band** | $0 < A_{\text{total}} \le 3$ | `Stage 1` | Elevates report status from `CLEAN` to `WARNING` |
| **Stage 1 Critical Cutoff** | $A_{\text{total}} > 3$ | `Stage 1` | Elevates report status to `CRITICAL` |
| **Stream Penalty Multiplier** | $2\times$ ($100 \cdot (1 - 2r)$) | `Stage 2` | Drives $\text{score}_{\text{stream}} \to 0$ at a **50%** global anomaly rate |
| **Composite Health Blend** | **60%** Site / **40%** Stream | `Stage 2` | Computes integer `systemHealthScore` ($H \in [0, 100]$) |
| **Site Flagging Cutoff** | `complianceScore < 60` | `Stage 2` | Appends underperforming site ID to `flaggedSites` |
| **Health & Carbon Alerts** | $H < 70$ / `carbonTotal > 500` | `Stage 2` | Emits targeted operational remediation recommendations |
| **Authorization Tiers** | Levels `1` – `4` (`null` default) | `Gate Core` | Resolves operator privilege tier from allowlisted credentials |

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>


## Table of Contents

- [1. System Overview & Architectural Scope](#1-system-overview--architectural-scope)
- [2. Stage 1: Stream Aggregation & Relative Deviation Detection](#2-stage-1-stream-aggregation--relative-deviation-detection)
  - [2.1 Data Model](#21-data-model)
  - [2.2 Mathematical Formulation](#22-mathematical-formulation)
  - [2.3 Empirical Walkthrough on `MOCK_INDUSTRIAL_RECORDS`](#23-empirical-walkthrough-on-mock_industrial_records)
- [3. Stage 2: Composite Compliance Scoring & Site Synthesis](#3-stage-2-composite-compliance-scoring--site-synthesis)
  - [3.1 Stream Anomaly-to-Score Mapping (`scoreCompliance`)](#31-stream-anomaly-to-score-mapping-scorecompliance)
  - [3.2 Composite System Health & Carbon Accounting (`buildStage2Report`)](#32-composite-system-health--carbon-accounting-buildstage2report)
  - [3.3 End-to-End Numerical Synthesis Trace](#33-end-to-end-numerical-synthesis-trace)
- [4. Gate Authorization & Privilege Resolution](#4-gate-authorization--privilege-resolution)
- [5. Methodological Limitations & Engineering Hardening Notes](#5-methodological-limitations--engineering-hardening-notes)
- [6. TypeScript Interface & Contract Reference](#6-typescript-interface--contract-reference)
- [7. Reference & Attribution](#7-reference--attribution)


<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

## 1. System Overview & Architectural Scope

The three modules form a sequential, deterministic decision pipeline designed to decouple telemetry ingestion from executive risk synthesis and operator access enforcement:

```mermaid
flowchart LR
    subgraph IN["Telemetry & Site Inputs"]
        R["IndustrialRecord[]<br/>(6 Operational Streams)"]
        S["SiteProfile[]<br/>(Site Compliance & Carbon)"]
        C["Operator Code<br/>(Gate Credential)"]
    end

    subgraph S1["Stage 1: industrialReportStage1.ts"]
        A1["Group by streamId<br/>Compute min, max, mean"]
        A2["Test |x - μ| / |μ| > 0.20<br/>Count Anomalies (A_total)"]
        A3["Classify Status:<br/>CLEAN | WARNING | CRITICAL"]
        A1 --> A2 --> A3
    end

    subgraph S2["Stage 2: industrialReportStage2.ts"]
        B1["scoreCompliance()<br/>clamp(round(100 * (1 - 2r)))"]
        B2["Blend 60% Site + 40% Stream<br/>Sum CARBON Stream"]
        B3["Flag Sites < 60 &<br/>Emit Recommendations"]
        B1 --> B2 --> B3
    end

    subgraph GC["Gate Core: gateCore.ts"]
        G1["Validate Allowlist &<br/>Resolve AccessLevel 1–4"]
        G2["Emit GateState Snapshot<br/>(ISO-8601 Timestamp)"]
        G1 --> G2
    end

    R --> A1
    A3 --> B1
    S --> B2
    C --> G1


* **Stage 1 (`aggregateStream`, `buildStage1Report`)** ingests discrete `IndustrialRecord` observations across six operational streams (`ENERGY`, `WATER`, `CARBON`, `LABOR`, `COMPLIANCE`, `ASSET`), computes summary statistics (`min`, `max`, `mean`, `lastUpdated`), flags relative deviations exceeding a **20%** threshold around each stream's arithmetic mean, and assigns a coarse report status (`CLEAN`, `WARNING`, `CRITICAL`).
* **Stage 2 (`scoreCompliance`, `buildStage2Report`)** combines stream-level anomaly density with site-level `SiteProfile` records (incorporating operational status, compliance score, carbon index, and energy efficiency rating) to calculate a composite `systemHealthScore`, aggregate total carbon emissions across the `CARBON` stream, identify sites scoring below a **60** compliance threshold, and emit prescriptive operational recommendations.
* **Gate Core (`resolveAccessLevel`, `authorizeGate`)** validates operator access codes against an allowlist (`EARTH-ADMIN`, `INDUSTRIAL-01`, `OS-ROOT`, `GATE-OPEN`) and resolves deterministic privilege tiers (`1` through `4`) stamped with ISO-8601 timestamps.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

## 2. Stage 1: Stream Aggregation & Relative Deviation Detection

### 2.1 Data Model

Each discrete telemetry observation is modeled by the `IndustrialRecord` interface:

| Field | Type | Semantic Role |
| :--- | :--- | :--- |
| `id` | `string` | Unique record identifier (e.g., `E-1`, `W-4`) |
| `streamId` | `string` | Telemetry stream key (`ENERGY`, `WATER`, `CARBON`, `LABOR`, `COMPLIANCE`, `ASSET`) |
| `timestamp` | `string` | ISO-8601 timestamp used for chronological ordering |
| `metric` | `string` | Measured quantity label (`KWH`, `M3`, `TCO2E`, `HOURS`, `EVENTS`, `%`) |
| `value` | `number` | Numeric observation magnitude |
| `unit` | `string` | Measurement unit propagated to the aggregated stream |
| `siteId` | `string` | Originating operational site identifier (e.g., `SITE-A`, `SITE-B`) |
| `verified` | `boolean` | Verification flag carried on input records |

---

### 2.2 Mathematical Formulation

For a telemetry stream $s$ containing $N_s = |\mathcal{R}_s|$ observations $\{x_{s,1}, x_{s,2}, \dots, x_{s,N_s}\}$:

1. **Arithmetic Mean ($\mu_s$):**
   $$\mu_s = \frac{1}{N_s} \sum_{i=1}^{N_s} x_{s,i} \quad (\text{for } N_s > 0,\text{ else } 0)$$

2. **Extrema & Recency:**
   $$\min_s = \min_{i} x_{s,i}, \qquad \max_s = \max_{i} x_{s,i}$$
   The `lastUpdated` field tracks the lexicographically and chronologically greatest ISO-8601 timestamp string observed in $\mathcal{R}_s$.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

3. **Relative Mean Deviation Anomaly Rule:**
Use code with caution.
When $\mu_s \neq 0$, each record $x_{s,i}$ is evaluated for proportional dispersion from the stream mean:
$$\delta_{s,i} = \frac{|x_{s,i} - \mu_s|}{|\mu_s|}$$
A record increments anomalyCount ($A_s$) whenever $\delta_{s,i} > 0.20$ (20%).
4. Stage 1 Report Severity Classification:
Across all aggregated streams, total anomalies $A_{\text{total}} = \sum_s A_s$ map deterministically to Stage1ReportStatus:
$$\text{status} = \begin{cases} \text{CRITICAL}, & A_{\text{total}} > 3 \ \text{WARNING}, & 0 < A_{\text{total}} \le 3 \ \text{CLEAN}, & A_{\text{total}} = 0 \end{cases}$$

2.3 Empirical Walkthrough on MOCK_INDUSTRIAL_RECORDS

In the 30-record baseline dataset (5 records per stream across 6 streams), each stream contains one injected spike or dip (E-3 = 1600, W-4 = 130, C-3 = 90, L-3 = 200, CO-3 = 3, A-3 = 40). Because each stream contains five observations, a single outlier shifts $\mu_s$ toward itself while still exceeding the 20% relative deviation bound in every stream:

Stream (streamId)	Records ($N_s$)	Unit	Injected Outlier	Anomalies ($A_s$)	Stream Status
ENERGY	5	KWH	E-3 = 1600	1	Deviation $> 20%$
WATER	5	M3	W-4 = 130	1	Deviation $> 20%$
CARBON	5	TCO2E	C-3 = 90	1	Deviation $> 20%$
LABOR	5	HOURS	L-3 = 200	1	Deviation $> 20%$
COMPLIANCE	5	EVENTS	CO-3 = 3	1	Deviation $> 20%$
ASSET	5	%	A-3 = 40	1	Deviation $> 20%$
Total	$N = 30$	—	6 Outliers	$A_{\text{total}} = 6$	CRITICAL ($6 > 3$)

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

3. Stage 2: Composite Compliance Scoring & Site Synthesis


3.1 Stream Anomaly-to-Score Mapping (scoreCompliance)

Given an array of AggregatedStream objects with total observations $N = \sum_s N_s$ and total anomalies $A = \sum_s A_s$ (where $N > 0$):
• Global Anomaly Ratio:
$$r = \frac{A}{N}$$
• Linear Penalty & Clamping:
$$\text{score}{\text{stream}} = \text{clamp}{}\Big(\text{round}\big(100 \cdot (1 - 2r)\big)\Big)$$
Sensitivity Property: This formulation applies a 2× linear penalty multiplier to the global anomaly ratio $r$. Consequently, an anomaly rate of 50% ($r = 0.50$) across ingested records drives $\text{score}_{\text{stream}}$ to 0.

3.2 Composite System Health & Carbon Accounting (buildStage2Report)

Stage two synthesizes stream-level telemetry with SiteProfile records (complianceScore, carbonIndex, energyEfficiencyRating, operationalStatus):
• Mean Site Compliance ($\bar{C}_{\text{site}}$):
Arithmetic mean of site.complianceScore across SITES (defaulting to 100 when empty), rounded to the nearest integer in the output report.
• Composite System Health Score ($H$):
Weighted linear blend of mean site compliance (60%) and stream-derived compliance score (40%):
$$H = \text{round}\big(0.60 \cdot \bar{C}{\text{site}} + 0.40 \cdot \text{score}{\text{stream}}\big)$$
• Carbon Total (carbonTotal):
Computed from the CARBON stream as:
$$\text{carbonTotal} = \mu_{\text{CARBON}} \times N_{\text{CARBON}} \quad (\text{or } 0 \text{ if no } \texttt{CARBON} \text{ stream is present})$$
• Site Flagging & Prescriptive Rules:
	• Flagged Sites: Any site where complianceScore < 60 is appended to flaggedSites (in MOCK_SITE_PROFILES, SITE-B at 58 is flagged).
	• Recommendation Triggers: Conditional rules inspect systemHealthScore < 70, carbonTotal > 500, and flaggedSites.length > 0 to generate actionable remediation notices.

3.3 End-to-End Numerical Synthesis Trace

Passing the Stage 1 baseline output ($N = 30$, $A = 6$) into Stage 2 produces the following deterministic calculation sequence:
1. Global Anomaly Ratio ($r$):
$$r = \frac{6}{30} = 0.20 \quad (20%)$$
2. Stream Compliance Score ($\text{score}_{\text{stream}}$):
$$\text{score}{\text{stream}} = \text{clamp}{}\Big(\text{round}\big(100 \cdot (1 - 2 \cdot 0.20)\big)\Big) = \text{round}(60) = 60$$
3. Composite System Health ($H$):
$$H = \text{round}\big(0.60 \cdot \bar{C}{\text{site}} + 0.40 \cdot 60\big) = \text{round}\big(0.60 \cdot \bar{C}{\text{site}} + 24\big)$$
4. Site Compliance Action:
Because SITE-B reports complianceScore = 58 < 60, flaggedSites resolves to ['SITE-B'] and triggers a targeted site audit recommendation.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

4. Gate Authorization & Privilege Resolution

The gateCore.ts module models deterministic access control across four discrete privilege tiers (AccessLevel $\in {1, 2, 3, 4}$) resolved from an explicit allowlist table:
mermaid flowchart TD IN["authorizeGate(code)"] --> CHK{"Is code in<br/>allowlist?"} CHK -- "No" --> DENY["gateUnlocked: false<br/>accessLevel: null<br/>operatorId: null"] CHK -- "'GATE-OPEN'" --> T1["Tier 1: Baseline Gate Access"] CHK -- "'INDUSTRIAL-01'" --> T2["Tier 2: Industrial Operational"] CHK -- "'OS-ROOT'" --> T3["Tier 3: OS Root Privilege"] CHK -- "'EARTH-ADMIN'" --> T4["Tier 4: Administrative Privilege"] T1 & T2 & T3 & T4 --> STAMP["Return GateState + ISO-8601 Timestamp"] DENY --> STAMP 

Access Code	Resolved AccessLevel	Gate State	Role / Tier Semantics
'EARTH-ADMIN'	4	gateUnlocked: true	Highest administrative privilege
'OS-ROOT'	3	gateUnlocked: true	Operating-system root privilege
'INDUSTRIAL-01'	2	gateUnlocked: true	Industrial operational tier
'GATE-OPEN'	1	gateUnlocked: true	Baseline gate access
(any other string)	null	gateUnlocked: false	Access denied (operatorId: null, accessLevel: null)

Every invocation of authorizeGate(code) returns an immutable GateState snapshot stamped with new Date().toISOString().

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

5. Methodological Limitations & Engineering Hardening Notes

For scientific rigor and production readiness, five edge cases in the current implementation warrant targeted hardening:

Hardening Area	Current Behavior	Recommended Production Remediation
1. Mean Masking in Anomaly Detection	Anomalies are evaluated against the un-trimmed stream mean $\mu_s$, allowing large outliers to inflate $\mu_s$ and mask secondary deviations.	Replace or augment $\mu_s$ with robust estimators such as Median / MAD (Median Absolute Deviation) or rolling baselines.
2. Timestamp Comparison	ISO-8601 strings are compared lexicographically (>), which requires uniform UTC (...Z) formatting.	Parse timestamps into numeric epoch milliseconds via Date.parse() before comparison to support arbitrary timezone offsets.
3. Carbon Total & Site Index Alignment	carbonTotal sums raw CARBON stream values ($\mu_{\text{CARBON}} \times N_{\text{CARBON}}$), leaving SiteProfile.carbonIndex uncoupled from systemHealthScore.	Normalize units explicitly (TCO2E) and define a formal weighting bridge between carbonIndex and composite site health.
4. Verification Flag & Stream Key Normalization	IndustrialRecord.verified is typed on the record interface but not filtered or weighted during aggregation; stream lookups require exact uppercase keys.	Enforce .toUpperCase() key normalization and add a configurable policy flag to exclude or down-weight verified === false observations.
5. Gate Credential Security	VALID_CODES are stored as static strings, and resolveAccessLevel defaults to tier 1 if invoked directly outside authorizeGate.	Move credential verification server-side using cryptographic tokens, constant-time comparison, and strict null fallback on unknown inputs.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

6. TypeScript Interface & Contract Reference

The core data structures and function contracts across the three modules follow strict, pure-functional TypeScript signatures:
```typescript
// --- Stage 1: industrialReportStage1.ts ---
export type StreamId = 'ENERGY' | 'WATER' | 'CARBON' | 'LABOR' | 'COMPLIANCE' | 'ASSET' | string;
export type Stage1ReportStatus = 'CLEAN' | 'WARNING' | 'CRITICAL';
export interface IndustrialRecord {
id: string;
streamId: StreamId;
timestamp: string;
metric: string;
value: number;
unit: string;
siteId: string;
verified: boolean;
}
export interface AggregatedStream {
streamId: string;
streamName: string;
totalRecords: number;
minValue: number;
maxValue: number;
avgValue: number;
unit: string;
lastUpdated: string;
anomalyCount: number;
}
// --- Stage 2: industrialReportStage2.ts ---
export interface SiteProfile {
siteId: string;
operationalStatus: string;
complianceScore: number;
carbonIndex: number;
energyEfficiencyRating: string | number;
}
export interface Stage2Report {
systemHealthScore: number;
streamComplianceScore: number;
meanSiteCompliance: number;
carbonTotal: number;
flaggedSites: string[];
recommendations: string[];
}
// --- Gate Core: gateCore.ts ---
export type AccessLevel = 1 | 2 | 3 | 4;
export interface GateState {
gateUnlocked: boolean;
accessLevel: AccessLevel | null;
operatorId: string | null;
timestamp: string;
}

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

7. Reference & Attribution

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

• Corporate Entity: EARTH—I PTY LTD (Western Australia)
• Director: Gerard Lamaro
• Registrations: ACN 698 220 692  ·  ABN 15 698 220 692

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />

• Source Modules: src/logic/industrialReportStage1.ts, src/logic/industrialReportStage2.ts, src/logic/gateCore.ts
