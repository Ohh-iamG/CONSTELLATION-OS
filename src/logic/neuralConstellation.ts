// =======================================
// FILE: src/logic/neuralConstellation.ts
// =======================================

export type ConstellationCluster =
  | 'ATMOSPHERIC'
  | 'HYDROLOGICAL'
  | 'BIOSPHERIC'
  | 'INDUSTRIAL_FLOW'
  | 'COMPLIANCE_GUARD'
  | 'PLANETARY_RETURN';

export type AgentStatus = 'ACTIVE' | 'STANDBY' | 'DRIFT_HOLD';

export type OfflineMode = 'OFFLINE_EDGE' | 'SYNC_WINDOW' | 'OVERDUE';

export type PulseStatus = 'ALIGNED' | 'DRIFT_WARNING' | 'CRITICAL' | 'LOCKED';

export interface AgentDefinition {
  id: string;
  name: string;
  cluster: ConstellationCluster;
  weight: number;
}

export interface AgentNodeState extends AgentDefinition {
  status: AgentStatus;
  coherenceScore: number;
  lastHeartbeatDaysAgo: number;
}

export interface OfflineProtocolEvaluation {
  offlineDays: number;
  maxOfflineDays: number;
  syncWindowDays: number;
  remainingOfflineDays: number;
  mode: OfflineMode;
  syncRequired: boolean;
}

export interface PlanetaryRhythmCycle {
  cycleIndex: number;
  label: string;
  phaseOffsetDeg: number;
  coherenceScore: number;
  aligned: boolean;
}

export interface PlanetaryRhythmReport {
  offlineDays: number;
  syncWindowDays: number;
  cycles: PlanetaryRhythmCycle[];
  overallCoherence: number;
  protocol: OfflineProtocolEvaluation;
}

export interface PlanetaryReturnBalance {
  planetaryReturn: number;
  planetaryExtraction: number;
  netBalance: number;
  invariantSatisfied: boolean;
}

export interface GateAuthorizationInput {
  gateUnlocked: boolean;
  operatorId: string | null;
  accessLevel: number | null;
}

export interface Stage2SummaryInput {
  systemHealthScore: number;
  flaggedSites?: string[];
  streams?: Array<{
    streamId?: string;
    anomalyCount?: number;
    totalRecords?: number;
  }>;
}

export interface ConstellationPulseReport {
  timestamp: string;
  status: PulseStatus;
  gateAuthorized: boolean;
  operatorId: string | null;
  accessLevel: number | null;
  totalAgents: number;
  activeAgents: number;
  standbyAgents: number;
  driftHoldAgents: number;
  overallCoherence: number;
  offlineMode: OfflineMode;
  returnBalance: PlanetaryReturnBalance;
  agents: AgentNodeState[];
}

const CLUSTERS: ConstellationCluster[] = [
  'ATMOSPHERIC',
  'HYDROLOGICAL',
  'BIOSPHERIC',
  'INDUSTRIAL_FLOW',
  'COMPLIANCE_GUARD',
  'PLANETARY_RETURN',
];

export const AGENT_DEFINITIONS: AgentDefinition[] = Array.from({ length: 50 }, (_, index) => {
  const num = index + 1;
  const padded = String(num).padStart(2, '0');
  const cluster = CLUSTERS[index % CLUSTERS.length];
  const weight = Number((0.8 + ((num * 7) % 5) * 0.1).toFixed(2));

  return {
    id: `AGENT-${padded}`,
    name: `${cluster.replace('_', ' ')} Sentinel ${padded}`,
    cluster,
    weight,
  };
});

export function evaluateOfflineProtocol(
  offlineDays: number,
  syncWindowDays = 3,
  maxOfflineDays = 28,
): OfflineProtocolEvaluation {
  const clampedOffline = Math.max(0, offlineDays);
  const clampedSync = Math.max(1, syncWindowDays);
  const remainingOfflineDays = Math.max(0, maxOfflineDays - clampedOffline);

  let mode: OfflineMode = 'OFFLINE_EDGE';
  let syncRequired = false;

  if (clampedOffline > maxOfflineDays) {
    mode = 'OVERDUE';
    syncRequired = true;
  } else if (clampedOffline >= maxOfflineDays - clampedSync) {
    mode = 'SYNC_WINDOW';
    syncRequired = true;
  }

  return {
    offlineDays: clampedOffline,
    maxOfflineDays,
    syncWindowDays: clampedSync,
    remainingOfflineDays,
    mode,
    syncRequired,
  };
}

export function computePlanetaryRhythm(
  stage2: Stage2SummaryInput,
  offlineDays = 0,
  syncWindowDays = 3,
): PlanetaryRhythmReport {
  const protocol = evaluateOfflineProtocol(offlineDays, syncWindowDays);
  const baseHealth = Math.max(0, Math.min(100, stage2.systemHealthScore));
  const penalty =
    protocol.mode === 'OVERDUE' ? 18 : protocol.mode === 'SYNC_WINDOW' ? 6 : 0;

  const cycles: PlanetaryRhythmCycle[] = Array.from({ length: 8 }, (_, idx) => {
    const cycleIndex = idx + 1;
    const phaseOffsetDeg = idx * 45;
    const wave = Math.round(Math.cos((phaseOffsetDeg * Math.PI) / 180) * 8);
    const coherenceScore = Math.max(0, Math.min(100, baseHealth + wave - penalty));

    return {
      cycleIndex,
      label: `Harmonic Cycle ${cycleIndex} (${phaseOffsetDeg} deg)`,
      phaseOffsetDeg,
      coherenceScore,
      aligned: coherenceScore >= 70 && protocol.mode !== 'OVERDUE',
    };
  });

  const avg =
    cycles.reduce((acc, item) => acc + item.coherenceScore, 0) / cycles.length;
  const overallCoherence = Math.round(avg);

  return {
    offlineDays: protocol.offlineDays,
    syncWindowDays: protocol.syncWindowDays,
    cycles,
    overallCoherence,
    protocol,
  };
}

export function bootNeuralConstellation(
  stage2: Stage2SummaryInput,
  rhythm: PlanetaryRhythmReport,
): AgentNodeState[] {
  const flaggedCount = stage2.flaggedSites?.length ?? 0;

  return AGENT_DEFINITIONS.map((def, idx) => {
    const cycle = rhythm.cycles[idx % rhythm.cycles.length];
    const clusterVariance = ((idx * 3) % 7) - 3;
    const coherenceScore = Math.max(
      0,
      Math.min(100, cycle.coherenceScore + clusterVariance),
    );

    let status: AgentStatus = 'ACTIVE';
    if (rhythm.protocol.mode === 'OVERDUE' || coherenceScore < 55) {
      status = 'DRIFT_HOLD';
    } else if (coherenceScore < 72 || (flaggedCount > 0 && idx % 5 === 0)) {
      status = 'STANDBY';
    }

    return {
      ...def,
      status,
      coherenceScore,
      lastHeartbeatDaysAgo: Math.min(
        rhythm.offlineDays,
        idx % Math.max(1, rhythm.offlineDays + 1),
      ),
    };
  });
}

export function evaluatePlanetaryReturn(
  stage2: Stage2SummaryInput,
  rhythm: PlanetaryRhythmReport,
): PlanetaryReturnBalance {
  const healthFactor = Math.max(0, Math.min(100, stage2.systemHealthScore));
  const flaggedCount = stage2.flaggedSites?.length ?? 0;
  const anomalyTotal =
    stage2.streams?.reduce((sum, s) => sum + (s.anomalyCount ?? 0), 0) ?? 0;

  const planetaryReturn = Math.round(
    healthFactor * 2.2 + rhythm.overallCoherence * 1.4,
  );
  const planetaryExtraction = Math.round(
    140 + flaggedCount * 45 + anomalyTotal * 12 + rhythm.offlineDays * 2,
  );
  const netBalance = planetaryReturn - planetaryExtraction;

  return {
    planetaryReturn,
    planetaryExtraction,
    netBalance,
    invariantSatisfied: planetaryReturn > planetaryExtraction,
  };
}

export function buildConstellationPulse(
  stage2: Stage2SummaryInput,
  gate: GateAuthorizationInput,
  offlineDays = 0,
  syncWindowDays = 3,
): ConstellationPulseReport {
  const rhythm = computePlanetaryRhythm(stage2, offlineDays, syncWindowDays);
  const agents = bootNeuralConstellation(stage2, rhythm);
  const returnBalance = evaluatePlanetaryReturn(stage2, rhythm);

  const activeAgents = agents.filter((a) => a.status === 'ACTIVE').length;
  const standbyAgents = agents.filter((a) => a.status === 'STANDBY').length;
  const driftHoldAgents = agents.filter((a) => a.status === 'DRIFT_HOLD').length;

  let status: PulseStatus = 'ALIGNED';
  if (!gate.gateUnlocked) {
    status = 'LOCKED';
  } else if (
    rhythm.protocol.mode === 'OVERDUE' ||
    rhythm.overallCoherence < 55 ||
    driftHoldAgents > 25
  ) {
    status = 'CRITICAL';
  } else if (
    rhythm.overallCoherence < 75 ||
    !returnBalance.invariantSatisfied ||
    driftHoldAgents > 0
  ) {
    status = 'DRIFT_WARNING';
  }

  return {
    timestamp: new Date().toISOString(),
    status,
    gateAuthorized: gate.gateUnlocked,
    operatorId: gate.operatorId,
    accessLevel: gate.accessLevel,
    totalAgents: agents.length,
    activeAgents,
    standbyAgents,
    driftHoldAgents,
    overallCoherence: rhythm.overallCoherence,
    offlineMode: rhythm.protocol.mode,
    returnBalance,
    agents,
  };
}
