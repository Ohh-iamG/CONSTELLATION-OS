<div align="center">

<div align="center">

<img width="180" alt="EI Constellation Moon Logo" src="https://github.com/user-attachments/assets/70f8b0fc-c8f2-418d-b3c2-c241ec4fb355" />

# CONSTELLATION OS™ — CORE LOGIC BUILD
**System Operator: EARTH—I PTY LTD (Western Australia) · Director: Gerard Lamaro · ACN 698 220 692 · ABN 15 698 220 692**

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/3a166280-a3ce-4269-af84-3862ad9bceb9" />

</div>


---

## 1. `src/logic/industrialReportStage1.ts`

```typescript
// Stage 1 — Raw Industrial Data Aggregator

export type IndustrialRecord = {
  id: string;
  streamId: string;
  timestamp: string;
  metric: string;
  value: number;
  unit: string;
  siteId: string;
  verified: boolean;
};

export type AggregatedStream = {
  streamId: string;
  streamName: string;
  totalRecords: number;
  avgValue: number;
  minValue: number;
  maxValue: number;
  lastUpdated: string;
  unit: string;
  anomalyCount: number;
};

export type Stage1ReportStatus = 'CLEAN' | 'WARNING' | 'CRITICAL';

export type Stage1Report = {
  reportId: string;
  generatedAt: string;
  totalStreams: number;
  totalRecords: number;
  streams: AggregatedStream[];
  anomaliesDetected: number;
  status: Stage1ReportStatus;
};

const STREAM_NAME_MAP: Record<string, string> = {
  ENERGY: 'Energy Consumption',
  WATER: 'Water Use',
  CARBON: 'Carbon Emissions',
  LABOR: 'Labor Hours',
  COMPLIANCE: 'Compliance Events',
  ASSET: 'Asset Utilization',
};

export function aggregateStream(records: IndustrialRecord[]): AggregatedStream[] {
  const byStream: Record<string, IndustrialRecord[]> = {};

  for (const rec of records) {
    if (!byStream[rec.streamId]) byStream[rec.streamId] = [];
    byStream[rec.streamId].push(rec);
  }

  const result: AggregatedStream[] = [];

  for (const streamId of Object.keys(byStream)) {
    const streamRecords = byStream[streamId];
    const totalRecords = streamRecords.length;

    let sum = 0;
    let minValue = Number.POSITIVE_INFINITY;
    let maxValue = Number.NEGATIVE_INFINITY;
    let lastUpdated = '';

    for (const r of streamRecords) {
      sum += r.value;
      if (r.value < minValue) minValue = r.value;
      if (r.value > maxValue) maxValue = r.value;
      if (!lastUpdated || r.timestamp > lastUpdated) lastUpdated = r.timestamp;
    }

    const avgValue = totalRecords > 0 ? sum / totalRecords : 0;

    let anomalyCount = 0;
    if (avgValue !== 0) {
      for (const r of streamRecords) {
        const deviation = Math.abs(r.value - avgValue) / Math.abs(avgValue);
        if (deviation > 0.2) anomalyCount++;
      }
    }

    const unit = streamRecords[0]?.unit ?? '';

    result.push({
      streamId,
      streamName: STREAM_NAME_MAP[streamId] ?? streamId,
      totalRecords,
      avgValue,
      minValue,
      maxValue,
      lastUpdated,
      unit,
      anomalyCount,
    });
  }

  return result;
}

export function buildStage1Report(records: IndustrialRecord[]): Stage1Report {
  const streams = aggregateStream(records);
  const anomaliesDetected = streams.reduce((sum, s) => sum + s.anomalyCount, 0);

  let status: Stage1ReportStatus = 'CLEAN';
  if (anomaliesDetected > 3) status = 'CRITICAL';
  else if (anomaliesDetected > 0) status = 'WARNING';

  return {
    reportId: `STAGE1-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    totalStreams: streams.length,
    totalRecords: records.length,
    streams,
    anomaliesDetected,
    status,
  };
}

// MOCK DATA — 30 records across 6 streams
export const MOCK_INDUSTRIAL_RECORDS: IndustrialRecord[] = [
  // ENERGY
  { id: 'E-1', streamId: 'ENERGY', timestamp: '2026-06-10T01:00:00Z', metric: 'kWh', value: 1200, unit: 'kWh', siteId: 'SITE-A', verified: true },
  { id: 'E-2', streamId: 'ENERGY', timestamp: '2026-06-10T02:00:00Z', metric: 'kWh', value: 1180, unit: 'kWh', siteId: 'SITE-A', verified: true },
  { id: 'E-3', streamId: 'ENERGY', timestamp: '2026-06-10T03:00:00Z', metric: 'kWh', value: 1600, unit: 'kWh', siteId: 'SITE-A', verified: true },
  { id: 'E-4', streamId: 'ENERGY', timestamp: '2026-06-10T04:00:00Z', metric: 'kWh', value: 1195, unit: 'kWh', siteId: 'SITE-B', verified: true },
  { id: 'E-5', streamId: 'ENERGY', timestamp: '2026-06-10T05:00:00Z', metric: 'kWh', value: 1170, unit: 'kWh', siteId: 'SITE-B', verified: true },

  // WATER
  { id: 'W-1', streamId: 'WATER', timestamp: '2026-06-10T01:00:00Z', metric: 'm3', value: 80, unit: 'm3', siteId: 'SITE-A', verified: true },
  { id: 'W-2', streamId: 'WATER', timestamp: '2026-06-10T02:00:00Z', metric: 'm3', value: 82, unit: 'm3', siteId: 'SITE-A', verified: true },
  { id: 'W-3', streamId: 'WATER', timestamp: '2026-06-10T03:00:00Z', metric: 'm3', value: 79, unit: 'm3', siteId: 'SITE-B', verified: true },
  { id: 'W-4', streamId: 'WATER', timestamp: '2026-06-10T04:00:00Z', metric: 'm3', value: 130, unit: 'm3', siteId: 'SITE-B', verified: true },
  { id: 'W-5', streamId: 'WATER', timestamp: '2026-06-10T05:00:00Z', metric: 'm3', value: 81, unit: 'm3', siteId: 'SITE-B', verified: true },

  // CARBON
  { id: 'C-1', streamId: 'CARBON', timestamp: '2026-06-10T01:00:00Z', metric: 'tCO2e', value: 45, unit: 'tCO2e', siteId: 'SITE-A', verified: true },
  { id: 'C-2', streamId: 'CARBON', timestamp: '2026-06-10T02:00:00Z', metric: 'tCO2e', value: 47, unit: 'tCO2e', siteId: 'SITE-A', verified: true },
  { id: 'C-3', streamId: 'CARBON', timestamp: '2026-06-10T03:00:00Z', metric: 'tCO2e', value: 90, unit: 'tCO2e', siteId: 'SITE-B', verified: true },
  { id: 'C-4', streamId: 'CARBON', timestamp: '2026-06-10T04:00:00Z', metric: 'tCO2e', value: 44, unit: 'tCO2e', siteId: 'SITE-B', verified: true },
  { id: 'C-5', streamId: 'CARBON', timestamp: '2026-06-10T05:00:00Z', metric: 'tCO2e', value: 46, unit: 'tCO2e', siteId: 'SITE-B', verified: true },

  // LABOR
  { id: 'L-1', streamId: 'LABOR', timestamp: '2026-06-10T01:00:00Z', metric: 'hours', value: 120, unit: 'hours', siteId: 'SITE-A', verified: true },
  { id: 'L-2', streamId: 'LABOR', timestamp: '2026-06-10T02:00:00Z', metric: 'hours', value: 118, unit: 'hours', siteId: 'SITE-A', verified: true },
  { id: 'L-3', streamId: 'LABOR', timestamp: '2026-06-10T03:00:00Z', metric: 'hours', value: 200, unit: 'hours', siteId: 'SITE-B', verified: true },
  { id: 'L-4', streamId: 'LABOR', timestamp: '2026-06-10T04:00:00Z', metric: 'hours', value: 119, unit: 'hours', siteId: 'SITE-B', verified: true },
  { id: 'L-5', streamId: 'LABOR', timestamp: '2026-06-10T05:00:00Z', metric: 'hours', value: 121, unit: 'hours', siteId: 'SITE-B', verified: true },

  // COMPLIANCE
  { id: 'CO-1', streamId: 'COMPLIANCE', timestamp: '2026-06-10T01:00:00Z', metric: 'events', value: 1, unit: 'events', siteId: 'SITE-A', verified: true },
  { id: 'CO-2', streamId: 'COMPLIANCE', timestamp: '2026-06-10T02:00:00Z', metric: 'events', value: 0, unit: 'events', siteId: 'SITE-A', verified: true },
  { id: 'CO-3', streamId: 'COMPLIANCE', timestamp: '2026-06-10T03:00:00Z', metric: 'events', value: 3, unit: 'events', siteId: 'SITE-B', verified: true },
  { id: 'CO-4', streamId: 'COMPLIANCE', timestamp: '2026-06-10T04:00:00Z', metric: 'events', value: 0, unit: 'events', siteId: 'SITE-B', verified: true },
  { id: 'CO-5', streamId: 'COMPLIANCE', timestamp: '2026-06-10T05:00:00Z', metric: 'events', value: 1, unit: 'events', siteId: 'SITE-B', verified: true },

  // ASSET
  { id: 'A-1', streamId: 'ASSET', timestamp: '2026-06-10T01:00:00Z', metric: '%', value: 75, unit: '%', siteId: 'SITE-A', verified: true },
  { id: 'A-2', streamId: 'ASSET', timestamp: '2026-06-10T02:00:00Z', metric: '%', value: 78, unit: '%', siteId: 'SITE-A', verified: true },
  { id: 'A-3', streamId: 'ASSET', timestamp: '2026-06-10T03:00:00Z', metric: '%', value: 40, unit: '%', siteId: 'SITE-B', verified: true },
  { id: 'A-4', streamId: 'ASSET', timestamp: '2026-06-10T04:00:00Z', metric: '%', value: 76, unit: '%', siteId: 'SITE-B', verified: true },
  { id: 'A-5', streamId: 'ASSET', timestamp: '2026-06-10T05:00:00Z', metric: '%', value: 77, unit: '%', siteId: 'SITE-B', verified: true },
];
```
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/3a166280-a3ce-4269-af84-3862ad9bceb9" />
---

## 2. `src/logic/industrialReportStage2.ts`

```typescript
import type {
  AggregatedStream,
  Stage1Report,
} from './industrialReportStage1';

export type SiteProfile = {
  siteId: string;
  siteName: string;
  country: string;
  region: string;
  operationalStatus: 'ACTIVE' | 'MAINTENANCE' | 'OFFLINE';
  complianceScore: number;
  carbonIndex: number;
  energyEfficiencyRating: 'A' | 'B' | 'C' | 'D' | 'F';
};

export type Stage2Report = {

```
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/3a166280-a3ce-4269-af84-3862ad9bceb9" />
