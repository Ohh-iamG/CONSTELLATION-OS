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

export function createInitialGateState(): GateState {
  return {
    gateUnlocked: false,
    operatorId: null,
    accessLevel: null,
    lastUpdated: new Date().toISOString(),
  };
}

export function unlockGate(state: GateState, code: string): { state: GateState; success: boolean } {
  const result = authorizeGate(code);
  return {
    state: result,
    success: result.gateUnlocked,
  };
}

export function lockGate(): GateState {
  return {
    gateUnlocked: false,
    operatorId: null,
    accessLevel: null,
    lastUpdated: new Date().toISOString(),
  };
}

export function hasRequiredAccess(state: GateState, requiredLevel: AccessLevel): boolean {
  if (!state.gateUnlocked || state.accessLevel === null) return false;
  return state.accessLevel >= requiredLevel;
}

