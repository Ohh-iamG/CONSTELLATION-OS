// =======================================
// FILE: src/logic/constellation.test.ts
// =======================================

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  MOCK_INDUSTRIAL_RECORDS,
  MOCK_SITE_PROFILES,
  AGENT_DEFINITIONS,
  aggregateStream,
  buildStage1Report,
  scoreCompliance,
  buildStage2Report,
  resolveAccessLevel,
  authorizeGate,
  evaluateOfflineProtocol,
  computePlanetaryRhythm,
  bootNeuralConstellation,
  evaluatePlanetaryReturn,
  buildConstellationPulse,
} from './index';

describe('CONSTELLATION OS™ — Core Logic Invariants', () => {
  it('Stage 1 aggregates 30 mock records across 6 streams and flags anomalies', () => {
    const streams = aggregateStream(MOCK_INDUSTRIAL_RECORDS);
    assert.equal(streams.length, 6);

    const energy = streams.find((s) => s.streamId === 'ENERGY');
    assert.ok(energy, 'ENERGY stream should exist');
    assert.equal(energy.totalRecords, 5);
    assert.equal(energy.minValue, 1170);
    assert.equal(energy.maxValue, 1600);
    assert.ok(energy.anomalyCount >= 1, 'ENERGY spike at 1600 should register an anomaly');

    const report = buildStage1Report(MOCK_INDUSTRIAL_RECORDS);
    assert.equal(report.totalStreams, 6);
    assert.equal(report.totalRecords, 30);
    assert.ok(report.anomaliesDetected > 0);
    assert.ok(report.status === 'WARNING' || report.status === 'CRITICAL');
  });

  it('Stage 2 scores compliance, flags low-compliance sites, and computes system health', () => {
    const stage1 = buildStage1Report(MOCK_INDUSTRIAL_RECORDS);
    const stage2 = buildStage2Report(stage1, MOCK_SITE_PROFILES);

    assert.equal(stage2.stage, 'STAGE_2');
    assert.equal(stage2.siteProfiles.length, 4);
    assert.ok(stage2.systemHealthScore >= 0 && stage2.systemHealthScore <= 100);
    assert.deepEqual(stage2.flaggedSites, ['SITE-B']);
    assert.ok(stage2.recommendations.length >= 3);

    const streamScore = scoreCompliance(stage1.streams);
    assert.ok(streamScore >= 0 && streamScore <= 100);
  });

  it('Gate Core authorizes valid operator codes and locks invalid codes', () => {
    assert.equal(resolveAccessLevel('EARTH-ADMIN'), 4);
    assert.equal(resolveAccessLevel('OS-ROOT'), 3);
    assert.equal(resolveAccessLevel('INDUSTRIAL-01'), 2);
    assert.equal(resolveAccessLevel('GATE-OPEN'), 1);

    const valid = authorizeGate('EARTH-ADMIN');
    assert.equal(valid.gateUnlocked, true);
    assert.equal(valid.operatorId, 'EARTH-ADMIN');
    assert.equal(valid.accessLevel, 4);

    const invalid = authorizeGate('INVALID-CODE');
    assert.equal(invalid.gateUnlocked, false);
    assert.equal(invalid.operatorId, null);
    assert.equal(invalid.accessLevel, null);
  });

  it('Neural Constellation initializes all 50 agents across 6 clusters and enforces offline/return rules', () => {
    assert.equal(AGENT_DEFINITIONS.length, 50);

    const stage1 = buildStage1Report(MOCK_INDUSTRIAL_RECORDS);
    const stage2 = buildStage2Report(stage1, MOCK_SITE_PROFILES);
    const gate = authorizeGate('EARTH-ADMIN');

    const edgeWindow = evaluateOfflineProtocol(10, 3);
    assert.equal(edgeWindow.mode, 'OFFLINE_EDGE');

    const syncWindow = evaluateOfflineProtocol(26, 3);
    assert.equal(syncWindow.mode, 'SYNC_WINDOW');

    const overdueWindow = evaluateOfflineProtocol(29, 0);
    assert.equal(overdueWindow.mode, 'OVERDUE');

    const rhythm = computePlanetaryRhythm(stage2, 12, 3);
    assert.equal(rhythm.cycles.length, 8);
    assert.ok(rhythm.overallCoherence >= 0 && rhythm.overallCoherence <= 100);

    const agents = bootNeuralConstellation(stage2, rhythm);
    assert.equal(agents.length, 50);
    assert.equal(agents[0].id, 'AGENT-01');
    assert.equal(agents[49].id, 'AGENT-50');

    const returnBalance = evaluatePlanetaryReturn(stage2, rhythm);
    assert.equal(
      returnBalance.netBalance,
      returnBalance.planetaryReturn - returnBalance.planetaryExtraction,
    );
    assert.equal(
      returnBalance.invariantSatisfied,
      returnBalance.planetaryReturn > returnBalance.planetaryExtraction,
    );

    const pulse = buildConstellationPulse(stage2, gate, 12, 3);
    assert.equal(pulse.totalAgents, 50);
    assert.equal(pulse.gateAuthorized, true);
    assert.ok(pulse.activeAgents + agents.filter((a) => a.status !== 'ACTIVE').length === 50);

    const lockedPulse = buildConstellationPulse(stage2, authorizeGate('NOPE'), 12, 3);
    assert.equal(lockedPulse.status, 'LOCKED');
  });
});
