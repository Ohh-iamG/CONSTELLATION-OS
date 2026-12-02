



Technical White Paper: Deterministic Industrial Telemetry Aggregation, 
Composite Health Scoring, and Tiered Gate Authorization in CONSTELLATION-OS-



Document Reference: E1-CONSTELLATION-WHITEPAPER-2026-V1

System Operator: EARTH—I PTY LTD (Western Australia) · Director: Gerard Lamaro · ACN: 698 220 692 · ABN: 15 698 220 692

Repository: Ohh-iamG/CONSTELLATION-OS- (src/logic/industrialReportStage1.ts, src/logic/industrialReportStage2.ts, src/logic/gateCore.ts)



Abstract
Modern industrial and environmental monitoring pipelines often conflate raw sensor ingestion with operational risk evaluation and access control. This paper documents the deterministic software architecture implemented across three core modules of CONSTELLATION-OS-: Stage 1 Raw Industrial Data Aggregation (industrialReportStage1.ts), Stage 2 Composite Site & System Health Synthesis (industrialReportStage2.ts), and Tiered Cryptographic/Code Gate Authorization (gateCore.ts). Together, these modules establish a reproducible, pure-functional pipeline that groups multi-stream telemetry, detects proportional mean deviations, computes weighted system health scores, flags underperforming operational sites, and enforces four-tier access resolution. We also analyze edge-case behaviors, numerical properties, and architectural hardening opportunities required for production deployment.

1. System Overview & Architectural Scope
The three modules form a sequential, deterministic decision pipeline:

Stage 1 (aggregateStream, buildStage1Report) ingests discrete IndustrialRecord observations across operational streams (ENERGY, WATER, CARBON, LABOR, COMPLIANCE, ASSET), computes summary statistics (min, max, mean, lastUpdated), flags relative deviations exceeding a 20% threshold around each stream's arithmetic mean, and assigns a coarse report status (CLEAN, WARNING, CRITICAL).

Stage 2 (scoreCompliance, buildStage2Report) combines stream-level anomaly density with site-level SiteProfile records (incorporating operational status, compliance score, carbon index, and energy efficiency rating) to calculate a composite systemHealthScore, aggregate total carbon emissions across the CARBON stream, identify sites scoring below a 60 compliance threshold, and emit prescriptive operational recommendations.

Gate Core (resolveAccessLevel, authorizeGate) validates operator access codes against an allowlist (EARTH-ADMIN, INDUSTRIAL-01, OS-ROOT, GATE-OPEN) and resolves deterministic privilege tiers (1 through 4) with ISO-8601 timestamps.

2. Stage 1: Stream Aggregation & Relative Deviation Detection
2.1 Data Model
Each observation is represented by IndustrialRecord:

Field	Type	Semantic Role
id	string	Unique record identifier (e.g., E-1, W-4)
streamId	string	Telemetry stream key (ENERGY, WATER, CARBON, LABOR, COMPLIANCE, ASSET)
timestamp	string	ISO-8601 timestamp used for chronological ordering
metric	string	Measured quantity label (KWH, M3, TCO2E, HOURS, EVENTS, %)
value	number	Numeric observation magnitude
unit	string	Measurement unit propagated to the aggregated stream
siteId	string	Originating operational site identifier (e.g., SITE-A, SITE-B)
verified	boolean	Verification flag carried on input records
2.2 Mathematical Formulation
For a stream 
𝑠
s containing 
𝑁
𝑠
=
∣
𝑅
𝑠
∣
N 
s
​
 =∣R 
s
​
 ∣ observations 
{
𝑥
𝑠
,
1
,
𝑥
𝑠
,
2
,
…
,
𝑥
𝑠
,
𝑁
𝑠
}
{x 
s,1
​
 ,x 
s,2
​
 ,…,x 
s,N 
s
​
 
​
 }:

Arithmetic Mean (
𝜇
𝑠
μ 
s
​
 ):

𝜇
𝑠
=
1
𝑁
𝑠
∑
𝑖
=
1
𝑁
𝑠
𝑥
𝑠
,
𝑖
(
for 
𝑁
𝑠
>
0
,
 else 
0
)
μ 
s
​
 = 
N 
s
​
 
1
​
  
i=1
∑
N 
s
​
 
​
 x 
s,i
​
 (for N 
s
​
 >0, else 0)
Extrema & Recency: 
min
⁡
𝑠
=
min
⁡
𝑖
𝑥
𝑠
,
𝑖
min 
s
​
 =min 
i
​
 x 
s,i
​
 , 
max
⁡
𝑠
=
max
⁡
𝑖
𝑥
𝑠
,
𝑖
max 
s
​
 =max 
i
​
 x 
s,i
​
 , and lastUpdated tracks the lexicographically/chronologically greatest timestamp string observed in 
𝑅
𝑠
R 
s
​
 .

Relative Mean Deviation Anomaly Rule: When 
𝜇
𝑠
≠
0
μ 
s
​
 

=0, each record 
𝑥
𝑠
,
𝑖
x 
s,i
​
  is tested for relative dispersion from the stream mean:

𝛿
𝑠
,
𝑖
=
∣
𝑥
𝑠
,
𝑖
−
𝜇
𝑠
∣
∣
𝜇
𝑠
∣
δ 
s,i
​
 = 
∣μ 
s
​
 ∣
∣x 
s,i
​
 −μ 
s
​
 ∣
​
 
A record increments anomalyCount (
𝐴
𝑠
A 
s
​
 ) whenever 
𝛿
𝑠
,
𝑖
>
0.20
δ 
s,i
​
 >0.20 (20%).

Stage 1 Report Severity Classification: Across all aggregated streams, total anomalies 
𝐴
total
=
∑
𝑠
𝐴
𝑠
A 
total
​
 =∑ 
s
​
 A 
s
​
  map to Stage1ReportStatus:

status
=
{
CRITICAL
,
𝐴
total
>
3
WARNING
,
0
<
𝐴
total
≤
3
CLEAN
,
𝐴
total
=
0
status= 
⎩

⎨

⎧
​
  
CRITICAL,
WARNING,
CLEAN,
​
  
A 
total
​
 >3
0<A 
total
​
 ≤3
A 
total
​
 =0
​
 
2.3 Empirical Walkthrough on MOCK_INDUSTRIAL_RECORDS
In the provided 30-record mock dataset (5 records per stream across 6 streams), each stream contains one injected spike/dip (E-3 = 1600, W-4 = 130, C-3 = 90, L-3 = 200, CO-3 = 3, A-3 = 40). Because each stream has 5 points, an outlier shifts 
𝜇
𝑠
μ 
s
​
  toward itself while still exceeding the 20% relative deviation bound in every stream (
𝐴
total
=
6
>
3
A 
total
​
 =6>3), yielding status = 'CRITICAL'.

3. Stage 2: Composite Compliance Scoring & Site Synthesis
3.1 Stream Anomaly-to-Score Mapping (scoreCompliance)
Given an array of AggregatedStream objects with total records 
𝑁
=
∑
𝑠
𝑁
𝑠
N=∑ 
s
​
 N 
s
​
  and total anomalies 
𝐴
=
∑
𝑠
𝐴
𝑠
A=∑ 
s
​
 A 
s
​
  (where 
𝑁
>
0
N>0):

Anomaly Ratio: 
𝑟
=
𝐴
𝑁
r= 
N
A
​
 

Linear Penalty & Clamping:

score
stream
=
clamp
[
0
,
100
]
(
round
(
100
⋅
(
1
−
2
𝑟
)
)
)
score 
stream
​
 =clamp 
[0,100]
​
 (round(100⋅(1−2r)))
This formulation applies a 2× multiplier to the anomaly ratio 
𝑟
r, meaning a 50% anomaly rate across all records drives the stream compliance score to 0.

3.2 Composite System Health & Carbon Accounting (buildStage2Report)
Stage 2 synthesizes stream telemetry with SiteProfile records (complianceScore, carbonIndex, energyEfficiencyRating, operationalStatus):

Mean Site Compliance (
𝐶
ˉ
site
C
ˉ
  
site
​
 ): Mean of site.complianceScore across SITES (defaulting to 100 when empty), rounded to the nearest integer in the output report.

Composite System Health Score (
𝐻
H): Weighted blend of mean site compliance (60%) and stream-derived compliance score (40%):

𝐻
=
round
(
0.60
⋅
𝐶
ˉ
site
+
0.40
⋅
score
stream
)
H=round(0.60⋅ 
C
ˉ
  
site
​
 +0.40⋅score 
stream
​
 )
Carbon Total (carbonTotal): Computed from the CARBON stream as 
𝜇
CARBON
×
𝑁
CARBON
μ 
CARBON
​
 ×N 
CARBON
​
  (or 0 if no CARBON stream is present).

Site Flagging & Rule-Based Recommendations:

Any site with complianceScore < 60 is added to flaggedSites (in MOCK_SITE_PROFILES, SITE-B at 58 is flagged).

Recommendations conditionally evaluate systemHealthScore < 70, carbonTotal > 500, and flaggedSites.length > 0.

4. Gate Authorization & Privilege Resolution
gateCore.ts models access control via four discrete privilege tiers (AccessLevel 
∈
{
1
,
2
,
3
,
4
}
∈{1,2,3,4}) resolved from an explicit code table:

Access Code	Resolved AccessLevel	Role / Tier Semantics
'EARTH-ADMIN'	4	Highest administrative privilege
'OS-ROOT'	3	Operating-system root privilege
'INDUSTRIAL-01'	2	Industrial operational tier
'GATE-OPEN'	1	Baseline gate access
(any other string)	null (gateUnlocked: false)	Denied (operatorId: null, accessLevel: null)
Every call to authorizeGate(code) returns a fresh GateState snapshot stamped with new Date().toISOString().

5. Methodological Limitations & Engineering Hardening Notes
For scientific rigor and production readiness, five edge cases in the current logic warrant attention:

Mean Masking in Anomaly Detection: Because anomalies are tested against the un-trimmed stream mean 
𝜇
𝑠
μ 
s
​
 , extreme values pull 
𝜇
𝑠
μ 
s
​
  toward the outlier (and can inflate 
𝜇
𝑠
μ 
s
​
  enough to mask smaller secondary anomalies or create borderline threshold sensitivity). Robust estimators such as median/MAD or rolling baselines are stronger for noisy industrial time series.

Lexicographic vs. Chronological Timestamp Comparison: Comparing ISO-8601 strings with > works for uniform UTC strings (...Z), but mixed timezone offsets or non-normalized formats can sort inaccurately unless parsed into epoch milliseconds (Date.parse).

Carbon Total Formula & Units: Computing CARBON stream total as avgValue * totalRecords equals the raw sum of CARBON values (
∑
𝑥
CARBON
,
𝑖
∑x 
CARBON,i
​
 ), whereas SiteProfile also carries a separate carbonIndex field that is not yet blended into carbonTotal or systemHealthScore.

Unchecked verified Flag & Duplicate Stream Keys: IndustrialRecord.verified is typed as a boolean but not filtered or weighted during aggregation, and streamName is resolved via STREAM_NAME_MAP[streamId] ?? streamId (requiring exact uppercase keys).

Code-Based Gate Security: In gateCore.ts, VALID_CODES are hardcoded client-side strings and resolveAccessLevel falls back to 1 for 'GATE-OPEN' or any default string if called directly outside authorizeGate. In production, gate verification should pair server-side validation, constant-time/cryptographic token checks, and strict non-allowlisted input rejection.

6. Reference & Attribution
Organization: EARTH—I PTY LTD (Western Australia)

Director: Gerard Lamaro

Identifiers: ACN 698 220 692 · ABN 15 698 220 692

Modules Analyzed: src/logic/industrialReportStage1.ts, src/logic/industrialReportStage2.ts, src/logic/gateCore.ts
