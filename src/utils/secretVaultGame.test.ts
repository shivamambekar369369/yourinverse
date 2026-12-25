import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SECRET_PASSCODE_CLUES,
  VAULT_CIPHER_NODES,
  evaluateCipherPress,
  generateCipherSequence,
  isSecretTriggerQuery,
  validateSecretPasscode,
} from './secretVaultGame.ts';

describe('secretVaultGame pure cipher logic', () => {
  it('generates cipher sequence of requested length using valid node IDs', () => {
    const validIds = new Set(VAULT_CIPHER_NODES.map((n) => n.id));
    const seq = generateCipherSequence(3, () => 0.25);
    assert.equal(seq.length, 3);
    for (const id of seq) {
      assert.equal(validIds.has(id), true);
    }
  });

  it('tracks step-by-step progress, unlocks on final step, and resets on mismatch', () => {
    const seq = generateCipherSequence(3, () => 0.1);
    const step1 = evaluateCipherPress(seq, 0, seq[0]);
    assert.deepEqual(step1, { status: 'progress', nextStep: 1 });

    const wrong = VAULT_CIPHER_NODES.find((n) => n.id !== seq[1])!.id;
    const mismatch = evaluateCipherPress(seq, step1.nextStep, wrong);
    assert.deepEqual(mismatch, { status: 'mismatch', nextStep: 0 });

    const s1 = evaluateCipherPress(seq, 0, seq[0]);
    const s2 = evaluateCipherPress(seq, s1.nextStep, seq[1]);
    const s3 = evaluateCipherPress(seq, s2.nextStep, seq[2]);
    assert.deepEqual(s3, { status: 'unlocked', nextStep: 3 });
  });

  it('detects secret trigger search keywords accurately', () => {
    assert.equal(isSecretTriggerQuery('clubs'), true);
    assert.equal(isSecretTriggerQuery('UR Tools'), true);
    assert.equal(isSecretTriggerQuery('secret beta vault'), true);
    assert.equal(isSecretTriggerQuery('UR Notes'), false);
    assert.equal(isSecretTriggerQuery(''), false);
  });

  it('validates secret passcodes case-insensitively and ignores spacing', () => {
    assert.ok(SECRET_PASSCODE_CLUES.length >= 3);
    assert.equal(validateSecretPasscode('The GRID'), true);
    assert.equal(validateSecretPasscode('0xBeta'), true);
    assert.equal(validateSecretPasscode('ur-invictaa'), true);
    assert.equal(validateSecretPasscode('wrong-code'), false);
    assert.equal(validateSecretPasscode('   '), false);
  });
});
