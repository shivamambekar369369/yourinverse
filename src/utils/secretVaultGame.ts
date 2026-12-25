export type VaultNodeId = 'pulse' | 'prism' | 'nexus' | 'void';

export interface VaultNodeSpec {
  id: VaultNodeId;
  label: string;
  symbol: string;
  colorHex: string;
}

export const VAULT_CIPHER_NODES: VaultNodeSpec[] = [
  { id: 'pulse', label: 'PULSE', symbol: '◇', colorHex: '#34d399' },
  { id: 'prism', label: 'PRISM', symbol: '△', colorHex: '#22d3ee' },
  { id: 'nexus', label: 'NEXUS', symbol: '◎', colorHex: '#c084fc' },
  { id: 'void', label: 'VOID', symbol: '✦', colorHex: '#f472b6' },
];

export const SECRET_VAULT_UNLOCKED_KEY = 'ur_inverse_secret_vault_unlocked_v1';

export function generateCipherSequence(
  length = 3,
  rng: () => number = Math.random
): VaultNodeId[] {
  const safeLen = Math.max(2, Math.min(6, Math.floor(length)));
  const sequence: VaultNodeId[] = [];
  for (let i = 0; i < safeLen; i++) {
    const idx = Math.floor(rng() * VAULT_CIPHER_NODES.length);
    const chosen = VAULT_CIPHER_NODES[idx] || VAULT_CIPHER_NODES[0];
    // Avoid immediate duplicate back-to-back steps when possible for clearer visual sequence
    if (sequence.length > 0 && sequence[sequence.length - 1] === chosen.id) {
      const nextIdx = (idx + 1) % VAULT_CIPHER_NODES.length;
      sequence.push(VAULT_CIPHER_NODES[nextIdx].id);
    } else {
      sequence.push(chosen.id);
    }
  }
  return sequence;
}

export interface CipherStepResult {
  status: 'progress' | 'unlocked' | 'mismatch';
  nextStep: number;
}

export function evaluateCipherPress(
  targetSequence: VaultNodeId[],
  currentStep: number,
  pressed: VaultNodeId
): CipherStepResult {
  if (targetSequence.length === 0) {
    return { status: 'unlocked', nextStep: 0 };
  }
  const expected = targetSequence[currentStep];
  if (pressed !== expected) {
    return { status: 'mismatch', nextStep: 0 };
  }
  const nextStep = currentStep + 1;
  if (nextStep >= targetSequence.length) {
    return { status: 'unlocked', nextStep };
  }
  return { status: 'progress', nextStep };
}

export interface SecretPasscodeClue {
  id: string;
  riddle: string;
  hint: string;
}

export const SECRET_PASSCODE_CLUES: SecretPasscodeClue[] = [
  {
    id: 'grid-clue',
    riddle: 'What unified platform name sits in the UR INVERSE footer?',
    hint: 'Two words: The ____',
  },
  {
    id: 'anomaly-clue',
    riddle: 'Which anomaly hex tag opens this vault at the bottom of the page?',
    hint: 'Starts with 0x...',
  },
  {
    id: 'alumni-clue',
    riddle: 'Name the upcoming placement & alumni universe forming in Constellation 03.',
    hint: 'UR ____',
  },
];

const ACCEPTED_SECRET_PASSCODES = new Set([
  'THEGRID',
  'GRID',
  '0XBETA',
  '0Xβ',
  'BETA',
  'BETA0X',
  'URBETA',
  'INVICTAA',
  'URINVICTAA',
  'IFWSHIVAM',
  'URCLUBS',
  'URTOOLS',
]);

export function validateSecretPasscode(rawInput: string): boolean {
  const normalized = rawInput.replace(/[\s\-_.]+/g, '').trim().toUpperCase();
  if (!normalized) return false;
  return ACCEPTED_SECRET_PASSCODES.has(normalized);
}

export function isSecretTriggerQuery(query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  return /\b(secret|beta|vault|hidden|clubs|tools|ur tools|ur clubs)\b/.test(q);
}

export function loadVaultUnlockedState(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(SECRET_VAULT_UNLOCKED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveVaultUnlockedState(unlocked: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (unlocked) {
      window.localStorage.setItem(SECRET_VAULT_UNLOCKED_KEY, 'true');
    } else {
      window.localStorage.removeItem(SECRET_VAULT_UNLOCKED_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
