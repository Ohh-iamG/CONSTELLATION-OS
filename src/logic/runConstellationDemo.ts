// =======================================
// FILE: src/logic/runConstellationDemo.ts
// =======================================

import {
  MOCK_INDUSTRIAL_RECORDS,
  MOCK_SITE_PROFILES,
  buildStage1Report,
  buildStage2Report,
  createInitialGateState,
  unlockGate,
  buildConstellationPulse,
} from './index';

export function runConstellationSimulation(
  operatorCode = 'EARTH-ADMIN',
  offlineDays = 12,
  syncWindowDays = 3,
) {
  // 1. Stage 1 - Aggregate Raw Industrial Telemetry
  const stage1Report = buildStage1Report(MOCK_INDUSTRIAL_RECORDS);

  // 2. Stage 2 - Evaluate Multi-Site Compliance & System Health
  const stage2Report = buildStage2Report(stage1Report, MOCK_SITE_PROFILES);

  // 3. Gate Core - Authorize Sovereign Operator Access
  const initialGate = createInitialGateState();
  const gateResult = unlockGate(initialGate, operatorCode);
  const gateAuthorization = {
    gateUnlocked: gateResult.state.gateUnlocked,
    operatorId: gateResult.state.operatorId,
    accessLevel: gateResult.state.accessLevel,
  };

  // 4. Neural Constellation - Boot 50 Agents, Planetary Rhythm & Return Engine
  const pulse = buildConstellationPulse(
    stage2Report,
    gateAuthorization,
    offlineDays,
    syncWindowDays,
  );

  return {
    stage1Report,
    stage2Report,
    gateState: gateResult.state,
    pulse,
  };
}

if (require.main === module) {
  const result = runConstellationSimulation();
  console.log(
    JSON.stringify(
      {
        stage1Status: result.stage1Report.status,
        stage2Health: result.stage2Report.systemHealthScore,
        flaggedSites: result.stage2Report.flaggedSites,
        gateUnlocked: result.gateState.gateUnlocked,
        pulseStatus: result.pulse.status,
        activeAgents: `${result.pulse.activeAgents}/${result.pulse.totalAgents}`,
        overallCoherence: `${result.pulse.overallCoherence}%`,
        offlineMode: result.pulse.offlineMode,
        returnBalance: result.pulse.returnBalance,
      },
      null,
      2,
    ),
  );
}
