import assert from 'node:assert/strict';
import test from 'node:test';
import {
  constantTimeEqualStrings,
  hashLocalPasskey,
  validatePasskeyFormat,
  verifyLocalPasskey,
} from './adminPasskey.ts';

test('validatePasskeyFormat enforces length bounds cleanly', () => {
  assert.equal(validatePasskeyFormat('').ok, false);
  assert.equal(validatePasskeyFormat('123').ok, false);
  assert.equal(validatePasskeyFormat('x'.repeat(129)).ok, false);
  assert.deepEqual(validatePasskeyFormat('admin-pass-2026'), {
    ok: true,
    value: 'admin-pass-2026',
  });
});

test('hashLocalPasskey and verifyLocalPasskey validate matching passkeys and reject mismatches', async () => {
  const record = await hashLocalPasskey('ur-secret-key', '0123456789abcdef0123456789abcdef');
  assert.equal(record.hash.length, 64);

  const ok = await verifyLocalPasskey('ur-secret-key', record);
  assert.equal(ok, true);

  const wrong = await verifyLocalPasskey('wrong-key', record);
  assert.equal(wrong, false);

  assert.equal(constantTimeEqualStrings('abc', 'abc'), true);
  assert.equal(constantTimeEqualStrings('abc', 'abd'), false);
  assert.equal(constantTimeEqualStrings('abc', 'abcd'), false);
});
