<div align="center">

<img width="260" alt="EI Constellation Moon Logo" src="https://github.com/user-attachments/assets/70f8b0fc-c8f2-418d-b3c2-c241ec4fb355" />

# CONSTELLATION OS™ — CORE LOGIC BUILD
**System Operator: EARTH—I PTY LTD (Western Australia) · Director: Gerard Lamaro**

</div>

---
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />

## 1. `src/logic/industrialReportStage1.ts`

```typescript
// =======================================
// FILE: src/logic/industrialReportStage1.ts
// =======================================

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
  {
    id: 'E-1',
    streamId: 'ENERGY',
    timestamp: '2026-06-10T01:00:00Z',
    metric: 'kWh',
    value: 1200,
    unit: 'kWh',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'E-2',
    streamId: 'ENERGY',
    timestamp: '2026-06-10T02:00:00Z',
    metric: 'kWh',
    value: 1180,
    unit: 'kWh',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'E-3',
    streamId: 'ENERGY',
    timestamp: '2026-06-10T03:00:00Z',
    metric: 'kWh',
    value: 1600,
    unit: 'kWh',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'E-4',
    streamId: 'ENERGY',
    timestamp: '2026-06-10T04:00:00Z',
    metric: 'kWh',
    value: 1195,
    unit: 'kWh',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'E-5',
    streamId: 'ENERGY',
    timestamp: '2026-06-10T05:00:00Z',
    metric: 'kWh',
    value: 1170,
    unit: 'kWh',
    siteId: 'SITE-B',
    verified: true,
  },

  // WATER
  {
    id: 'W-1',
    streamId: 'WATER',
    timestamp: '2026-06-10T01:00:00Z',
    metric: 'm3',
    value: 80,
    unit: 'm3',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'W-2',
    streamId: 'WATER',
    timestamp: '2026-06-10T02:00:00Z',
    metric: 'm3',
    value: 82,
    unit: 'm3',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'W-3',
    streamId: 'WATER',
    timestamp: '2026-06-10T03:00:00Z',
    metric: 'm3',
    value: 79,
    unit: 'm3',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'W-4',
    streamId: 'WATER',
    timestamp: '2026-06-10T04:00:00Z',
    metric: 'm3',
    value: 130,
    unit: 'm3',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'W-5',
    streamId: 'WATER',
    timestamp: '2026-06-10T05:00:00Z',
    metric: 'm3',
    value: 81,
    unit: 'm3',
    siteId: 'SITE-B',
    verified: true,
  },

  // CARBON
  {
    id: 'C-1',
    streamId: 'CARBON',
    timestamp: '2026-06-10T01:00:00Z',
    metric: 'tCO2e',
    value: 45,
    unit: 'tCO2e',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'C-2',
    streamId: 'CARBON',
    timestamp: '2026-06-10T02:00:00Z',
    metric: 'tCO2e',
    value: 47,
    unit: 'tCO2e',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'C-3',
    streamId: 'CARBON',
    timestamp: '2026-06-10T03:00:00Z',
    metric: 'tCO2e',
    value: 90,
    unit: 'tCO2e',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'C-4',
    streamId: 'CARBON',
    timestamp: '2026-06-10T04:00:00Z',
    metric: 'tCO2e',
    value: 44,
    unit: 'tCO2e',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'C-5',
    streamId: 'CARBON',
    timestamp: '2026-06-10T05:00:00Z',
    metric: 'tCO2e',
    value: 46,
    unit: 'tCO2e',
    siteId: 'SITE-B',
    verified: true,
  },

  // LABOR
  {
    id: 'L-1',
    streamId: 'LABOR',
    timestamp: '2026-06-10T01:00:00Z',
    metric: 'hours',
    value: 120,
    unit: 'hours',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'L-2',
    streamId: 'LABOR',
    timestamp: '2026-06-10T02:00:00Z',
    metric: 'hours',
    value: 118,
    unit: 'hours',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'L-3',
    streamId: 'LABOR',
    timestamp: '2026-06-10T03:00:00Z',
    metric: 'hours',
    value: 200,
    unit: 'hours',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'L-4',
    streamId: 'LABOR',
    timestamp: '2026-06-10T04:00:00Z',
    metric: 'hours',
    value: 119,
    unit: 'hours',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'L-5',
    streamId: 'LABOR',
    timestamp: '2026-06-10T05:00:00Z',
    metric: 'hours',
    value: 121,
    unit: 'hours',
    siteId: 'SITE-B',
    verified: true,
  },

  // COMPLIANCE
  {
    id: 'CO-1',
    streamId: 'COMPLIANCE',
    timestamp: '2026-06-10T01:00:00Z',
    metric: 'events',
    value: 1,
    unit: 'events',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'CO-2',
    streamId: 'COMPLIANCE',
    timestamp: '2026-06-10T02:00:00Z',
    metric: 'events',
    value: 0,
    unit: 'events',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'CO-3',
    streamId: 'COMPLIANCE',
    timestamp: '2026-06-10T03:00:00Z',
    metric: 'events',
    value: 3,
    unit: 'events',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'CO-4',
    streamId: 'COMPLIANCE',
    timestamp: '2026-06-10T04:00:00Z',
    metric: 'events',
    value: 0,
    unit: 'events',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'CO-5',
    streamId: 'COMPLIANCE',
    timestamp: '2026-06-10T05:00:00Z',
    metric: 'events',
    value: 1,
    unit: 'events',
    siteId: 'SITE-B',
    verified: true,
  },

  // ASSET
  {
    id: 'A-1',
    streamId: 'ASSET',
    timestamp: '2026-06-10T01:00:00Z',
    metric: '%',
    value: 75,
    unit: '%',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'A-2',
    streamId: 'ASSET',
    timestamp: '2026-06-10T02:00:00Z',
    metric: '%',
    value: 78,
    unit: '%',
    siteId: 'SITE-A',
    verified: true,
  },
  {
    id: 'A-3',
    streamId: 'ASSET',
    timestamp: '2026-06-10T03:00:00Z',
    metric: '%',
    value: 40,
    unit: '%',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'A-4',
    streamId: 'ASSET',
    timestamp: '2026-06-10T04:00:00Z',
    metric: '%',
    value: 76,
    unit: '%',
    siteId: 'SITE-B',
    verified: true,
  },
  {
    id: 'A-5',
    streamId: 'ASSET',
    timestamp: '2026-06-10T05:00:00Z',
    metric: '%',
    value: 77,
    unit: '%',
    siteId: 'SITE-B',
    verified: true,
  },
];
```

---

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />


## 2. `src/logic/industrialReportStage2.ts`

```typescript
// =======================================
// FILE: src/logic/industrialReportStage2.ts
// =======================================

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
  reportId: string;
  stage: 'STAGE_2';
  generatedAt: string;
  siteProfiles: SiteProfile[];
  systemHealthScore: number;
  complianceAvg: number;
  carbonTotal: number;
  flaggedSites: string[];
  recommendations: string[];
};

export function scoreCompliance(streams: AggregatedStream[]): number {
  if (streams.length === 0) return 100;

  const totalRecords = streams.reduce((sum, s) => sum + s.totalRecords, 0);
  const totalAnomalies = streams.reduce((sum, s) => sum + s.anomalyCount, 0);

  if (totalRecords === 0) return 100;

  const anomalyRatio = totalAnomalies / totalRecords;
  const rawScore = 100 * (1 - anomalyRatio * 2);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  return score;
}

export function buildStage2Report(
  stage1: Stage1Report,
  sites: SiteProfile[],
): Stage2Report {
  const complianceAvg =
    sites.length > 0
      ? sites.reduce((sum, s) => sum + s.complianceScore, 0) / sites.length
      : 100;

  const carbonStream = stage1.streams.find((s) => s.streamId === 'CARBON');
  const carbonTotal =
    carbonStream != null ? carbonStream.avgValue * carbonStream.totalRecords : 0;

  const streamComplianceScore = scoreCompliance(stage1.streams);
  const systemHealthScore = Math.round(
    complianceAvg * 0.6 + streamComplianceScore * 0.4,
  );

  const flaggedSites = sites
    .filter((s) => s.complianceScore < 60)
    .map((s) => s.siteId);

  const recommendations: string[] = [];

  if (systemHealthScore < 70) {
    recommendations.push(
      'System health is below 70 — prioritize root-cause analysis across high-anomaly streams.',
    );
  } else {
    recommendations.push(
      'System health is stable — maintain current monitoring cadence and verify calibration quarterly.',
    );
  }

  if (carbonTotal > 500) {
    recommendations.push(
      'Carbon emissions are elevated — evaluate energy mix, process efficiency, and potential abatement projects.',
    );
  } else {
    recommendations.push(
      'Carbon emissions are within expected bounds — continue tracking intensity per unit output.',
    );
  }

  if (flaggedSites.length > 0) {
    recommendations.push(
      `Sites flagged for low compliance (<60): ${flaggedSites.join(
        ', ',
      )}. Deploy targeted compliance and training programs.`,
    );
  } else {
    recommendations.push(
      'No sites are currently below compliance threshold — maintain governance and audit cycles.',
    );
  }

  return {
    reportId: `STAGE2-${Date.now()}`,
    stage: 'STAGE_2',
    generatedAt: new Date().toISOString(),
    siteProfiles: sites,
    systemHealthScore,
    complianceAvg: Math.round(complianceAvg),
    carbonTotal,
    flaggedSites,
    recommendations,
  };
}

export const MOCK_SITE_PROFILES: SiteProfile[] = [
  {
    siteId: 'SITE-A',
    siteName: 'Pilbara Processing Hub',
    country: 'Australia',
    region: 'WA — Pilbara',
    operationalStatus: 'ACTIVE',
    complianceScore: 82,
    carbonIndex: 1.4,
    energyEfficiencyRating: 'B',
  },
  {
    siteId: 'SITE-B',
    siteName: 'Goldfields Operations Centre',
    country: 'Australia',
    region: 'WA — Goldfields',
    operationalStatus: 'ACTIVE',
    complianceScore: 58,
    carbonIndex: 1.9,
    energyEfficiencyRating: 'C',
  },
  {
    siteId: 'SITE-C',
    siteName: 'Coastal Logistics Terminal',
    country: 'Australia',
    region: 'WA — Coastal',
    operationalStatus: 'MAINTENANCE',
    complianceScore: 65,
    carbonIndex: 1.2,
    energyEfficiencyRating: 'B',
  },
  {
    siteId: 'SITE-D',
    siteName: 'Remote Exploration Camp',
    country: 'Australia',
    region: 'NT — Remote',
    operationalStatus: 'OFFLINE',
    complianceScore: 74,
    carbonIndex: 0.9,
    energyEfficiencyRating: 'A',
  },
];
```

---

<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />


## 3. `src/logic/gateCore.ts`

```typescript
// =======================================
// FILE: src/logic/gateCore.ts
// =======================================

export type AccessLevel = 1 | 2 | 3 | 4;

export type GateState = {
  gateUnlocked: boolean;
  operatorId: string | null;
  accessLevel: AccessLevel | null;
  lastUpdated: string;
};

export const VALID_CODES: string[] = [
  'EARTH-ADMIN',
  'INDUSTRIAL-01',
  'OS-ROOT',
  'GATE-OPEN',
];

export function resolveAccessLevel(code: string): AccessLevel {
  switch (code) {
    case 'EARTH-ADMIN':
      return 4;
    case 'OS-ROOT':
      return 3;
    case 'INDUSTRIAL-01':
      return 2;
    case 'GATE-OPEN':
    default:
      return 1;
  }
}

export function authorizeGate(code: string): GateState {
  const isValid = VALID_CODES.includes(code);
  const now = new Date().toISOString();

  if (!isValid) {
    return {
      gateUnlocked: false,
      operatorId: null,
      accessLevel: null,
      lastUpdated: now,
    };
  }

  return {
    gateUnlocked: true,
    operatorId: code,
    accessLevel: resolveAccessLevel(code),
    lastUpdated: now,
  };
}
```
<img width="1800" height="17" alt="traditional stick" src="https://github.com/user-attachments/assets/963f6e2f-77ca-421f-a8c2-e3935245fd7b" />
