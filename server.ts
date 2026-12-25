import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  type PublicUrUser,
  validateLoginInput,
  validateRegistrationInput,
} from './src/utils/urAuthValidation.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();

function resolveWritableDataDir(): string {
  const candidates = [
    path.resolve(ROOT_DIR, '.data'),
    path.join(os.tmpdir(), 'ur-inverse-data'),
  ];
  for (const dir of candidates) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {
      // Try next writable location
    }
  }
  return path.join(os.tmpdir(), 'ur-inverse-data');
}

const DATA_DIR = resolveWritableDataDir();
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const USERS_FILE = path.resolve(DATA_DIR, 'users.json');
const CMS_FILE = path.resolve(DATA_DIR, 'cms-overrides.json');
const SECRET_FILE = path.resolve(DATA_DIR, 'session-secret.key');

const ALLOWED_SECTIONS = new Set([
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

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface SessionRecord {
  expiresAt: number;
}

interface StoredUserAccount {
  id: string;
  email: string;
  name: string;
  salt: string;
  hash: string;
  activeSem: number;
  activeTheme: string;
  createdAt: string;
  lastLoginAt: string;
}

const activeSessions = new Map<string, SessionRecord>();
const revokedTokens = new Set<string>();
const userSessions = new Map<string, { userId: string; expiresAt: number }>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const userAuthAttempts = new Map<string, { count: number; resetAt: number }>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const FALLBACK_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function safeWriteJson(targetPath: string, data: unknown): void {
  ensureDataDir();
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid persistence path');
  }
  const tmpPath = `${resolved}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, resolved);
}

function readStoredAuth(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as Partial<StoredAdminAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function readCmsOverrides(): Record<string, unknown> {
  try {
    if (!fs.existsSync(CMS_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(CMS_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function getEnvPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function getSessionSigningKey(): string {
  const fromEnv = (process.env.SESSION_SECRET || '').trim() || getEnvPassword();
  if (fromEnv.length > 0) {
    return crypto.createHash('sha256').update(`ur-inverse:${fromEnv}`).digest('hex');
  }
  const storedAuth = readStoredAuth();
  if (storedAuth?.hash) {
    return crypto.createHash('sha256').update(`ur-inverse:${storedAuth.hash}`).digest('hex');
  }
  try {
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    ensureDataDir();
    fs.writeFileSync(SECRET_FILE, FALLBACK_EPHEMERAL_SECRET, 'utf8');
  } catch {
    // Use ephemeral in-memory secret if disk isn't writable
  }
  return FALLBACK_EPHEMERAL_SECRET;
}

function hashPassword(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, saltHex, 64);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyPassword(password: string): boolean {
  const envPass = getEnvPassword();
  if (envPass.length > 0) {
    return timingSafeCompareStrings(password, envPass);
  }
  const stored = readStoredAuth();
  if (!stored) return false;
  const candidate = hashPassword(password, stored.salt);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function issueSessionToken(): string {
  const now = Date.now();
  for (const [tok, rec] of activeSessions.entries()) {
    if (rec.expiresAt <= now) activeSessions.delete(tok);
  }
  const payload = Buffer.from(
    JSON.stringify({ exp: now + SESSION_TTL_MS, nonce: crypto.randomBytes(12).toString('hex') }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payload)
    .digest('base64url');
  const token = `${payload}.${sig}`;
  activeSessions.set(token, { expiresAt: now + SESSION_TTL_MS });
  return token;
}

function isValidAdminToken(token: string | null): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const inMem = activeSessions.get(token);
  if (inMem) {
    if (inMem.expiresAt > Date.now()) return true;
    activeSessions.delete(token);
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payload)
    .digest('base64url');
  if (!timingSafeCompareStrings(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

function readUsers(): StoredUserAccount[] {
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    return Array.isArray(parsed) ? (parsed as StoredUserAccount[]) : [];
  } catch {
    return [];
  }
}

function toPublicUser(u: StoredUserAccount): PublicUrUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    activeSem: typeof u.activeSem === 'number' && u.activeSem >= 1 && u.activeSem <= 8 ? u.activeSem : 1,
    activeTheme: typeof u.activeTheme === 'string' && u.activeTheme ? u.activeTheme : 'obsidian-black',
  };
}

function issueUserSessionToken(userId: string): string {
  const now = Date.now();
  for (const [tok, rec] of userSessions.entries()) {
    if (rec.expiresAt <= now) userSessions.delete(tok);
  }
  const token = crypto.randomBytes(32).toString('hex');
  userSessions.set(token, { userId, expiresAt: now + SESSION_TTL_MS });
  return token;
}

function verifyUserPasswordHash(password: string, user: StoredUserAccount): boolean {
  const candidate = hashPassword(password, user.salt);
  const expected = Buffer.from(user.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  if (!isValidAdminToken(token)) {
    res.status(401).json({ error: 'Admin session expired or invalid.' });
    return;
  }
  next();
}

function requireUserAuth(
  req: Request & { authUserId?: string; authToken?: string },
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sign in to UR INVERSE is required.' });
    return;
  }
  const session = userSessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    if (session) userSessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.authUserId = session.userId;
  req.authToken = token;
  next();
}

function isSafeUrlString(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateUrlsInPayload(node: unknown, depth = 0): boolean {
  if (depth > 12 || node == null) return true;
  if (Array.isArray(node)) {
    return node.every((item) => validateUrlsInPayload(item, depth + 1));
  }
  if (typeof node === 'object') {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (
        (key === 'url' ||
          key === 'form_url' ||
          key === 'irins_url' ||
          key === 'logo_url' ||
          key === 'whatsappUrl') &&
        typeof value === 'string' &&
        value.trim().length > 0
      ) {
        if (!isSafeUrlString(value)) return false;
      }
      if (!validateUrlsInPayload(value, depth + 1)) return false;
    }
  }
  return true;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  // Custom UR INVERSE User Authentication (Backend Persistent Accounts)
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    const now = Date.now();
    const attempt = userAuthAttempts.get(ip);
    if (attempt && attempt.resetAt > now && attempt.count >= 25) {
      res.status(429).json({ error: 'Too many authentication attempts. Please wait a few minutes.' });
      return;
    }

    const parsed = validateRegistrationInput({
      name: req.body?.name,
      email: req.body?.email,
      password: req.body?.password,
    });
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const users = readUsers();
    if (users.some((u) => u.email === parsed.email)) {
      res.status(409).json({
        error: 'An account with this email already exists in UR INVERSE. Please sign in instead.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(parsed.password, salt).toString('hex');
    const nowIso = new Date().toISOString();
    const newUser: StoredUserAccount = {
      id: crypto.randomUUID(),
      email: parsed.email,
      name: parsed.name,
      salt,
      hash,
      activeSem: 1,
      activeTheme: 'obsidian-black',
      createdAt: nowIso,
      lastLoginAt: nowIso,
    };

    users.push(newUser);
    safeWriteJson(USERS_FILE, users);
    userAuthAttempts.delete(ip);

    const token = issueUserSessionToken(newUser.id);
    res.status(201).json({ token, user: toPublicUser(newUser) });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    const now = Date.now();
    const attempt = userAuthAttempts.get(ip);
    if (attempt && attempt.resetAt > now && attempt.count >= 25) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const parsed = validateLoginInput({
      email: req.body?.email,
      password: req.body?.password,
    });
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const users = readUsers();
    const matched = users.find((u) => u.email === parsed.email);
    if (!matched) {
      // Equalize scrypt work for unknown email
      hashPassword(parsed.password, '00112233445566778899aabbccddeeff');
      const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
      userAuthAttempts.set(ip, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!verifyUserPasswordHash(parsed.password, matched)) {
      const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
      userAuthAttempts.set(ip, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    matched.lastLoginAt = new Date().toISOString();
    safeWriteJson(USERS_FILE, users);
    userAuthAttempts.delete(ip);

    const token = issueUserSessionToken(matched.id);
    res.json({ token, user: toPublicUser(matched) });
  });

  app.get('/api/auth/me', requireUserAuth, (req: Request & { authUserId?: string }, res: Response) => {
    const users = readUsers();
    const user = users.find((u) => u.id === req.authUserId);
    if (!user) {
      res.status(401).json({ error: 'User account not found.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  app.patch('/api/auth/profile', requireUserAuth, (req: Request & { authUserId?: string }, res: Response) => {
    const users = readUsers();
    const user = users.find((u) => u.id === req.authUserId);
    if (!user) {
      res.status(401).json({ error: 'User account not found.' });
      return;
    }

    if (typeof req.body?.name === 'string') {
      const clean = req.body.name.trim();
      if (clean.length >= 2 && clean.length <= 60) {
        user.name = clean;
      }
    }
    if (typeof req.body?.activeSem === 'number' && req.body.activeSem >= 1 && req.body.activeSem <= 8) {
      user.activeSem = Math.round(req.body.activeSem);
    }
    if (typeof req.body?.activeTheme === 'string' && req.body.activeTheme.trim().length > 0) {
      user.activeTheme = req.body.activeTheme.trim().slice(0, 48);
    }

    safeWriteJson(USERS_FILE, users);
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) userSessions.delete(token);
    res.json({ ok: true });
  });

  // Admin status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const authenticated = isValidAdminToken(token);
    res.json({
      envConfigured: getEnvPassword().length > 0,
      claimed: Boolean(readStoredAuth()),
      authenticated,
    });
  });

  // One-time admin password setup (only available if no env password & unclaimed)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvPassword().length > 0 || readStoredAuth()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt).toString('hex');
    safeWriteJson(AUTH_FILE, {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    });
    const token = issueSessionToken();
    res.status(201).json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = req.ip || 'local';
    const now = Date.now();
    const attempt = loginAttempts.get(ip);
    if (attempt && attempt.resetAt > now && attempt.count >= 15) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    if (getEnvPassword().length === 0 && !readStoredAuth()) {
      res.status(400).json({ error: 'Admin password has not been initialized yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyPassword(password)) {
      const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
      loginAttempts.set(ip, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    loginAttempts.delete(ip);
    const token = issueSessionToken();
    res.json({ token });
  });

  // Admin logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // Public read of saved CMS overrides
  app.get('/api/content', (_req: Request, res: Response) => {
    res.json({ overrides: readCmsOverrides() });
  });

  // Protected CMS section update
  app.put('/api/admin/content', requireAdminAuth, (req: Request, res: Response) => {
    const section = req.body?.section;
    const data = req.body?.data;
    if (typeof section !== 'string' || !ALLOWED_SECTIONS.has(section)) {
      res.status(400).json({ error: 'Invalid content section key.' });
      return;
    }
    if (data === undefined || !validateUrlsInPayload(data)) {
      res.status(400).json({ error: 'Invalid payload or disallowed URL scheme (only http/https allowed).' });
      return;
    }
    const current = readCmsOverrides();
    current[section] = data;
    safeWriteJson(CMS_FILE, current);
    res.json({ ok: true, overrides: current });
  });

  // Protected CMS section reset
  app.post('/api/admin/content/reset', requireAdminAuth, (req: Request, res: Response) => {
    const section = req.body?.section;
    const current = readCmsOverrides();
    if (typeof section === 'string') {
      if (!ALLOWED_SECTIONS.has(section)) {
        res.status(400).json({ error: 'Invalid content section key.' });
        return;
      }
      delete current[section];
    } else {
      for (const k of Object.keys(current)) {
        delete current[k];
      }
    }
    safeWriteJson(CMS_FILE, current);
    res.json({ ok: true, overrides: current });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UR INVERSE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
