// =======================================
// FILE: src/logic/index.ts
// =======================================

// Stage 1 - Raw Industrial Data Aggregator
export {
  type IndustrialRecord,
  type AggregatedStream,
  type Stage1ReportStatus,
  type Stage1Report,
  aggregateStream,
  buildStage1Report,
  MOCK_INDUSTRIAL_RECORDS,
} from './industrialReportStage1';

// Stage 2 - Multi-Site Compliance & System Health
export {
  type SiteProfile,
  type Stage2Report,
  scoreCompliance,
  buildStage2Report,
  MOCK_SITE_PROFILES,
} from './industrialReportStage2';

// Gate Core - Sovereign Operator Authorization
export {
  type AccessLevel,
  type GateState,
  VALID_CODES,
  resolveAccessLevel,
  authorizeGate,
  createInitialGateState,
  unlockGate,
  lockGate,
  hasRequiredAccess,
} from './gateCore';

// 50-Agent Neural Constellation & Planetary Rhythm Engine
export {
  type ConstellationCluster,
  type AgentStatus,
  type OfflineMode,
  type PulseStatus,
  type AgentDefinition,
  type AgentNodeState,
  type OfflineProtocolEvaluation,
  type PlanetaryRhythmCycle,
  type PlanetaryRhythmReport,
  type PlanetaryReturnBalance,
  type GateAuthorizationInput,
  type Stage2SummaryInput,
  type ConstellationPulseReport,
  AGENT_DEFINITIONS,
  evaluateOfflineProtocol,
  computePlanetaryRhythm,
  bootNeuralConstellation,
  evaluatePlanetaryReturn,
  buildConstellationPulse,
} from './neuralConstellation';
