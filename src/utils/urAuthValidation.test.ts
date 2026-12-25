import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatFirebaseAuthError,
  isValidEmail,
  normalizeEmail,
  sanitizeProfileName,
  sanitizeSem,
  sanitizeThemeId,
  validateLoginInput,
  validateRegistrationInput,
} from './urAuthValidation';

test('urAuthValidation validates and normalizes emails and registration payloads', () => {
  assert.equal(normalizeEmail('  Shivam@Example.COM  '), 'shivam@example.com');
  assert.equal(isValidEmail('shivam@example.com'), true);
  assert.equal(isValidEmail('bad-email'), false);

  const valid = validateRegistrationInput({
    name: '  Shivam  ',
    email: 'Shivam@UR.in',
    password: 'password123',
  });
  assert.deepEqual(valid, {
    ok: true,
    name: 'Shivam',
    email: 'shivam@ur.in',
    password: 'password123',
  });

  const shortPass = validateRegistrationInput({
    name: 'Shivam',
    email: 'shivam@ur.in',
    password: '123',
  });
  assert.equal(shortPass.ok, false);

  const badLogin = validateLoginInput({ email: 'not-an-email', password: 'abc' });
  assert.equal(badLogin.ok, false);

  const goodLogin = validateLoginInput({ email: ' User@Domain.com ', password: 'secret99' });
  assert.deepEqual(goodLogin, {
    ok: true,
    email: 'user@domain.com',
    password: 'secret99',
  });
});

test('profile sanitizers and Firebase auth error formatter handle edge cases', () => {
  assert.equal(sanitizeProfileName('', 'student@mit.edu'), 'student');
  assert.equal(sanitizeProfileName('A', ''), 'Explorer');
  assert.equal(sanitizeSem(99), 1);
  assert.equal(sanitizeSem(4.6), 5);
  assert.equal(sanitizeThemeId(''), 'obsidian-black');

  assert.match(
    formatFirebaseAuthError({ code: 'auth/unauthorized-domain' }, 'ur-inverse.vercel.app'),
    /ur-inverse\.vercel\.app/
  );
  assert.match(
    formatFirebaseAuthError({ code: 'auth/operation-not-allowed' }),
    /Continue with Google/
  );
});

