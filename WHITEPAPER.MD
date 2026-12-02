<p align="center">
  <img src="https://private-user-images.githubusercontent.com/94374661/725952803-b576847a-1c9c-4631-9a91-3a524525ab19.png?jwt=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJnaXRodWIuY29tIiwiYXVkIjoicmF3LmdpdGh1YnVzZXJjb250ZW50LmNvbSIsImtleSI6ImtleTUiLCJleHAiOjE3OTYxODQ0NDcsIm5iZiI6MTc5NjE4NDE0NywicGF0aCI6Ii85NDM3NDY2MS83MjU5NTI4MDMtYjU3Njg0N2EtMWM5Yy00NjMxLTlhOTEtM2E1MjQ1MjVhYjE5LnBuZz9YLUFtei1BbGdvcml0aG09QVdTNC1ITUFDLVNIQTI1NiZYLUFtei1DcmVkZW50aWFsPUFLSUFWQ09EWUxTQTUzUFFLNFpBJTJGMjAyNjEyMDIlMkZ1cy1lYXN0LTElMkZzMyUyRmF3czRfcmVxdWVzdCZYLUFtei1EYXRlPTIwMjYxMjAyVDA0MDIyN1omWC1BbXotRXhwaXJlcz0zMDAmWC1BbXotU2lnbmF0dXJlPTY3NTExMGE5YWU4ZGQ2ZGU0YjY2NTgzOTMzMmJiMTgxMzk2MDVlMWMyMmVhNmJkMmVhODQ3ZDVkNmFkNGUyOWMmWC1BbXotU2lnbmVkSGVhZGVycz1ob3N0JnJlc3BvbnNlLWNvbnRlbnQtdHlwZT1pbWFnZSUyRnBuZyJ9.4J161_gxjDDlzQcgVtzvxtmnM5om6LEeqWuSYkFiBs0" alt="EI constellation MOON clear back LOGO SPARKLE 120" width="120" height="96" />
</p>

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

<h1 align="center">EARTH—I PTY LTD</h1>

<h1 align="center">Technical White Paper: Deterministic Industrial Telemetry Aggregation, Composite Health Scoring, and Tiered Gate Authorization in CONSTELLATION-OS-</h1>

<p align="center">
  <strong>Document Reference:</strong> <code>E1-CONSTELLATION-WHITEPAPER-2026-V1</code> &nbsp;|&nbsp;
  <strong>Version:</strong> <code>1.0 (Production Baseline)</code> &nbsp;|&nbsp;
  <strong>Jurisdiction:</strong> Western Australia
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

## Abstract

Modern industrial and environmental monitoring pipelines often conflate raw sensor ingestion with operational risk evaluation and access control. This paper documents the deterministic software architecture implemented across three core modules of **CONSTELLATION-OS-**:

1. **Stage 1 Raw Industrial Data Aggregation** (`industrialReportStage1.ts`)
2. **Stage 2 Composite Site & System Health Synthesis** (`industrialReportStage2.ts`)
3. **Tiered Cryptographic / Code Gate Authorization** (`gateCore.ts`)

Together, these modules establish a reproducible, pure-functional pipeline that groups multi-stream telemetry, detects proportional mean deviations, computes weighted system health scores, flags underperforming operational sites, and enforces four-tier access resolution. We also analyze edge-case behaviors, numerical properties, and architectural hardening opportunities required for production deployment.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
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
- [4. Gate Authorization & Privilege Resolution](#4-gate-authorization--privilege-resolution)
- [5. Methodological Limitations & Engineering Hardening Notes](#5-methodological-limitations--engineering-hardening-notes)
- [6. Reference & Attribution](#6-reference--attribution)

---

## 1. System Overview & Architectural Scope

The three modules form a sequential, deterministic decision pipeline designed to decouple telemetry ingestion from executive risk synthesis and operator access enforcement:

```text
┌─────────────────────────────┐      ┌─────────────────────────────┐      ┌─────────────────────────────┐
│   STAGE 1: TELEMETRY        │      │   STAGE 2: SITE SYNTHESIS   │      │   GATE CORE: ACCESS         │
│   industrialReportStage1.ts │ ───▶ │   industrialReportStage2.ts │ ───▶ │   gateCore.ts               │
├─────────────────────────────┤      ├─────────────────────────────┤      ├─────────────────────────────┤
│ • Group records by stream   │      │ • Map anomaly density       │      │ • Validate operator codes   │
│ • Compute min, max, mean    │      │ • Blend site & stream score │      │ • Resolve 4 privilege tiers │
│ • Flag > 20% mean deviation │      │ • Sum CARBON emissions      │      │ • Emit ISO-8601 state       │
│ • Classify severity status  │      │ • Flag sites < 60 score     │      │                             │
└─────────────────────────────┘      └─────────────────────────────┘      └─────────────────────────────┘
```

* **Stage 1 (`aggregateStream`, `buildStage1Report`)** ingests discrete `IndustrialRecord` observations across six operational streams (`ENERGY`, `WATER`, `CARBON`, `LABOR`, `COMPLIANCE`, `ASSET`), computes summary statistics (`min`, `max`, `mean`, `lastUpdated`), flags relative deviations exceeding a **20%** threshold around each stream's arithmetic mean, and assigns a coarse report status (`CLEAN`, `WARNING`, `CRITICAL`).
* **Stage 2 (`scoreCompliance`, `buildStage2Report`)** combines stream-level anomaly density with site-level `SiteProfile` records (incorporating operational status, compliance score, carbon index, and energy efficiency rating) to calculate a composite `systemHealthScore`, aggregate total carbon emissions across the `CARBON` stream, identify sites scoring below a **60** compliance threshold, and emit prescriptive operational recommendations.
* **Gate Core (`resolveAccessLevel`, `authorizeGate`)** validates operator access codes against an allowlist (`EARTH-ADMIN`, `INDUSTRIAL-01`, `OS-ROOT`, `GATE-OPEN`) and resolves deterministic privilege tiers (`1` through `4`) stamped with ISO-8601 timestamps.

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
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

3. **Relative Mean Deviation Anomaly Rule:**
   When $\mu_s \neq 0$, each record $x_{s,i}$ is evaluated for proportional dispersion from the stream mean:
   $$\delta_{s,i} = \frac{|x_{s,i} - \mu_s|}{|\mu_s|}$$
   A record increments `anomalyCount` ($A_s$) whenever $\delta_{s,i} > 0.20$ (**20%**).

4. **Stage 1 Report Severity Classification:**
   Across all aggregated streams, total anomalies $A_{\text{total}} = \sum_s A_s$ map deterministically to `Stage1ReportStatus`:
   $$\text{status} = \begin{cases} \text{CRITICAL}, & A_{\text{total}} > 3 \\ \text{WARNING}, & 0 < A_{\text{total}} \le 3 \\ \text{CLEAN}, & A_{\text{total}} = 0 \end{cases}$$

---

### 2.3 Empirical Walkthrough on `MOCK_INDUSTRIAL_RECORDS`

In the 30-record baseline dataset (`5` records per stream across `6` streams), each stream contains one injected spike or dip (`E-3 = 1600`, `W-4 = 130`, `C-3 = 90`, `L-3 = 200`, `CO-3 = 3`, `A-3 = 40`). Because each stream contains five observations, a single outlier shifts $\mu_s$ toward itself while still exceeding the **20%** relative deviation bound in every stream:

$$A_{\text{total}} = 6 > 3 \implies \text{status} = \texttt{'CRITICAL'}$$

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

## 3. Stage 2: Composite Compliance Scoring & Site Synthesis


### 3.1 Stream Anomaly-to-Score Mapping (`scoreCompliance`)

Given an array of `AggregatedStream` objects with total observations $N = \sum_s N_s$ and total anomalies $A = \sum_s A_s$ (where $N > 0$):

* **Global Anomaly Ratio:**
  $$r = \frac{A}{N}$$

* **Linear Penalty & Clamping:**

$$\text{score}{\text{stream}} = \text{clamp}{[0, 100]}\Big(\text{round}\big(100 \cdot (1 - 2r)\big)\Big)$$
Sensitivity Property: This formulation applies a 2× linear penalty multiplier to the global anomaly ratio $r$. Consequently, an anomaly rate of 50% ($r = 0.50$) across ingested records drives $\text{score}_{\text{stream}}$ to 0.

3.2 Composite System Health & Carbon Accounting (buildStage2Report)

Stage 2 synthesizes stream-level telemetry with SiteProfile records (complianceScore, carbonIndex, energyEfficiencyRating, operationalStatus):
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

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

4. Gate Authorization & Privilege Resolution

The gateCore.ts module models deterministic access control across four discrete privilege tiers (AccessLevel $\in {1, 2, 3, 4}$) resolved from an explicit allowlist table:

Access Code	Resolved AccessLevel	Gate State	Role / Tier Semantics
'EARTH-ADMIN'	4	gateUnlocked: true	Highest administrative privilege
'OS-ROOT'	3	gateUnlocked: true	Operating-system root privilege
'INDUSTRIAL-01'	2	gateUnlocked: true	Industrial operational tier
'GATE-OPEN'	1	gateUnlocked: true	Baseline gate access
(any other string)	null	gateUnlocked: false	Access denied (operatorId: null, accessLevel: null)

Every invocation of authorizeGate(code) returns an immutable GateState snapshot stamped with new Date().toISOString().

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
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
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

6. Reference & Attribution

• Corporate Entity: EARTH—I PTY LTD (Western Australia)
• Director: Gerard Lamaro
• Registrations: ACN 698 220 692  ·  ABN 15 698 220 692

<p align="center">
  <img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/41220a9c-61b8-4ad6-8b82-31d151abe4e1" />
</p>

• Source Modules: src/logic/industrialReportStage1.ts, src/logic/industrialReportStage2.ts, src/logic/gateCore.ts
