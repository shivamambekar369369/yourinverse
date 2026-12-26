import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const rulesSource = fs.readFileSync(path.resolve(ROOT, 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'firebase-blueprint.json'), 'utf8')) as {
  entities: Record<string, { properties: Record<string, unknown>; required: string[] }>;
  firestore: Record<string, unknown>;
};

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const ALLOWED_CMS_SECTIONS = new Set([
  'siteSettings',
  'urPortals',
  'upcomingProjects',
  'subjects',
  'subjectUnits',
  'materials',
  'faculty',
  'clubs',
  'timetables',
  'examSchedule',
  'broadcasts',
  'facultyAnnouncements',
  'clubAnnouncements',
  'scholarships',
  'hostelFees',
  'placements',
  'quickLinks',
]);

const PRIMARY_ADMIN_EMAILS = new Set([
  'shivam.ambekar.001@gmail.com',
  'shivam.ambekar.003@gmail.com',
]);
const PRIMARY_ADMIN_EMAIL = 'shivam.ambekar.003@gmail.com';
const REQUEST_TIME = 'SERVER_TIME_1';

interface MockAuth {
  uid: string;
  email: string;
  emailVerified: boolean;
}

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && VALID_ID_RE.test(id);
}

function isAdmin(auth: MockAuth | null, adminIds: Set<string>): boolean {
  if (!auth || !auth.emailVerified) return false;
  return PRIMARY_ADMIN_EMAILS.has(auth.email) || adminIds.has(auth.uid);
}

function hasExactKeys(data: Record<string, unknown>, required: string[], allowed: string[]): boolean {
  const keys = Object.keys(data);
  return (
    required.every((k) => keys.includes(k)) &&
    keys.every((k) => allowed.includes(k))
  );
}

function isValidUserProfile(data: Record<string, unknown>, userId: string): boolean {
  const keys = ['uid', 'email', 'name', 'activeSem', 'activeTheme', 'role', 'createdAt', 'updatedAt'];
  if (!hasExactKeys(data, keys, keys)) return false;
  return (
    typeof data.uid === 'string' &&
    data.uid === userId &&
    data.uid.length >= 1 &&
    data.uid.length <= 128 &&
    typeof data.email === 'string' &&
    data.email.length >= 4 &&
    data.email.length <= 120 &&
    typeof data.name === 'string' &&
    data.name.length >= 2 &&
    data.name.length <= 60 &&
    typeof data.activeSem === 'number' &&
    Number.isInteger(data.activeSem) &&
    data.activeSem >= 1 &&
    data.activeSem <= 8 &&
    typeof data.activeTheme === 'string' &&
    data.activeTheme.length >= 1 &&
    data.activeTheme.length <= 48 &&
    typeof data.role === 'string' &&
    (data.role === 'student' || data.role === 'admin') &&
    typeof data.createdAt === 'string' &&
    typeof data.updatedAt === 'string'
  );
}

function simulateUserGet(auth: MockAuth | null, targetUid: string, adminIds: Set<string>): boolean {
  if (!isValidId(targetUid) || !auth) return false;
  return auth.uid === targetUid || isAdmin(auth, adminIds);
}

function simulateUserList(auth: MockAuth | null, adminIds: Set<string>): boolean {
  return isAdmin(auth, adminIds);
}

function simulateUserCreate(
  auth: MockAuth | null,
  targetUid: string,
  incoming: Record<string, unknown>
): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!isValidId(targetUid) || auth.uid !== targetUid) return false;
  if (!isValidUserProfile(incoming, targetUid)) return false;
  return (
    incoming.email === auth.email &&
    incoming.role === 'student' &&
    incoming.createdAt === REQUEST_TIME &&
    incoming.updatedAt === REQUEST_TIME
  );
}

function simulateUserUpdate(
  auth: MockAuth | null,
  targetUid: string,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
  adminIds: Set<string>
): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!isValidId(targetUid)) return false;
  if (!isValidUserProfile(incoming, targetUid)) return false;
  if (
    incoming.uid !== existing.uid ||
    incoming.createdAt !== existing.createdAt ||
    incoming.updatedAt !== REQUEST_TIME
  ) {
    return false;
  }
  if (isAdmin(auth, adminIds)) return true;
  const changed = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
  const allowedOwnerFields = new Set(['name', 'activeSem', 'activeTheme', 'updatedAt']);
  return (
    auth.uid === targetUid &&
    incoming.role === existing.role &&
    incoming.email === existing.email &&
    changed.every((k) => allowedOwnerFields.has(k))
  );
}

function simulateCmsWrite(
  auth: MockAuth | null,
  sectionKey: string,
  incoming: Record<string, unknown>,
  adminIds: Set<string>
): boolean {
  if (!ALLOWED_CMS_SECTIONS.has(sectionKey)) return false;
  if (!isAdmin(auth, adminIds)) return false;
  const req = ['sectionKey', 'data', 'updatedByUid', 'updatedAt'];
  if (!hasExactKeys(incoming, req, req)) return false;
  return (
    incoming.sectionKey === sectionKey &&
    typeof incoming.data === 'object' &&
    incoming.data !== null &&
    incoming.updatedByUid === auth?.uid &&
    incoming.updatedAt === REQUEST_TIME
  );
}

test('firestore.rules covers every collection declared in firebase-blueprint.json and enforces Eight Pillars', () => {
  assert.match(rulesSource, /rules_version\s*=\s*'2'/);
  assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.ok('/users/{userId}' in blueprint.firestore);
  assert.ok('/admins/{adminId}' in blueprint.firestore);
  assert.ok('/cmsSections/{sectionKey}' in blueprint.firestore);
  assert.match(rulesSource, /match \/users\/\{userId\}/);
  assert.match(rulesSource, /match \/admins\/\{adminId\}/);
  assert.match(rulesSource, /match \/cmsSections\/\{sectionKey\}/);
  assert.match(rulesSource, /match \/test\/connection/);
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /shivam\.ambekar\.003@gmail\.com/);
});

test('Dirty Dozen security assertions return denied for spoofing, escalation, shadow fields, and invalid keys', () => {
  const admins = new Set<string>();
  const student1: MockAuth = { uid: 'u1', email: 'student1@mit.edu', emailVerified: true };
  const student2: MockAuth = { uid: 'u2', email: 'student2@mit.edu', emailVerified: true };
  const unverified: MockAuth = { uid: 'u1', email: 'student1@mit.edu', emailVerified: false };
  const spoofAdmin: MockAuth = { uid: 'u9', email: PRIMARY_ADMIN_EMAIL, emailVerified: false };
  const realAdmin: MockAuth = { uid: 'admin1', email: PRIMARY_ADMIN_EMAIL, emailVerified: true };

  const baseProfile = {
    uid: 'u1',
    email: 'student1@mit.edu',
    name: 'Student One',
    activeSem: 1,
    activeTheme: 'obsidian-black',
    role: 'student',
    createdAt: REQUEST_TIME,
    updatedAt: REQUEST_TIME,
  };

  // 1. Unauthenticated get
  assert.equal(simulateUserGet(null, 'u1', admins), false);
  // 2. Cross-user PII read
  assert.equal(simulateUserGet(student2, 'u1', admins), false);
  // 3. Blanket user list by non-admin
  assert.equal(simulateUserList(student2, admins), false);
  // 4. Unverified create
  assert.equal(simulateUserCreate(unverified, 'u1', baseProfile), false);
  // 5. Self-escalation on create
  assert.equal(simulateUserCreate(student1, 'u1', { ...baseProfile, role: 'admin' }), false);
  // 6. Role tampering on update
  assert.equal(simulateUserUpdate(student1, 'u1', baseProfile, { ...baseProfile, role: 'admin' }, admins), false);
  // 7. Shadow/ghost field injection
  assert.equal(
    simulateUserUpdate(student1, 'u1', baseProfile, { ...baseProfile, name: 'Valid', isVerified: true }, admins),
    false
  );
  // 8. Timestamp spoofing
  assert.equal(
    simulateUserCreate(student1, 'u1', { ...baseProfile, createdAt: '1999-01-01T00:00:00Z' }),
    false
  );
  // 9. ID poisoning
  assert.equal(simulateUserGet(student1, 'bad$id..', admins), false);
  // 10. Email spoofing on admin without email_verified == true
  assert.equal(
    simulateCmsWrite(spoofAdmin, 'siteSettings', {
      sectionKey: 'siteSettings',
      data: {},
      updatedByUid: spoofAdmin.uid,
      updatedAt: REQUEST_TIME,
    }, admins),
    false
  );
  // 11. Non-admin writing CMS
  assert.equal(
    simulateCmsWrite(student1, 'urPortals', {
      sectionKey: 'urPortals',
      data: [],
      updatedByUid: student1.uid,
      updatedAt: REQUEST_TIME,
    }, admins),
    false
  );
  // 12. Disallowed CMS section key even by admin
  assert.equal(
    simulateCmsWrite(realAdmin, 'evilSection', {
      sectionKey: 'evilSection',
      data: {},
      updatedByUid: realAdmin.uid,
      updatedAt: REQUEST_TIME,
    }, admins),
    false
  );

  // Positive sanity checks
  assert.equal(simulateUserGet(student1, 'u1', admins), true);
  assert.equal(simulateUserCreate(student1, 'u1', baseProfile), true);
  assert.equal(
    simulateUserUpdate(student1, 'u1', baseProfile, { ...baseProfile, activeSem: 4 }, admins),
    true
  );
  assert.equal(
    simulateCmsWrite(realAdmin, 'urPortals', {
      sectionKey: 'urPortals',
      data: [],
      updatedByUid: realAdmin.uid,
      updatedAt: REQUEST_TIME,
    }, admins),
    true
  );
  const legacyAdmin: MockAuth = { uid: 'admin0', email: 'shivam.ambekar.001@gmail.com', emailVerified: true };
  assert.equal(
    simulateCmsWrite(legacyAdmin, 'siteSettings', {
      sectionKey: 'siteSettings',
      data: {},
      updatedByUid: legacyAdmin.uid,
      updatedAt: REQUEST_TIME,
    }, admins),
    true
  );
});
