import type { CmsOverrides } from '../types/academic';

const LOCAL_ADMIN_AUTH_KEY = 'ur_inverse_local_admin_auth_v1';
const LOCAL_CMS_OVERRIDES_KEY = 'ur_inverse_local_cms_overrides_v1';
const ADMIN_SESSION_TOKEN_KEY = 'ur_inverse_admin_session_token_v1';

export interface LocalAdminAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

export function validatePasskeyFormat(
  raw: string
): { ok: true; value: string } | { ok: false; error: string } {
  const passkey = typeof raw === 'string' ? raw : '';
  if (passkey.length < 4 || passkey.length > 128) {
    return { ok: false, error: 'Passkey must be between 4 and 128 characters.' };
  }
  return { ok: true, value: passkey };
}

export function randomHex(byteCount = 16): string {
  const bytes = new Uint8Array(byteCount);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteCount; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic non-crypto fallback only for constrained non-WebCrypto environments
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < encoded.length; i++) {
    const ch = encoded[i];
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export function constantTimeEqualStrings(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashLocalPasskey(
  passkey: string,
  saltHex = randomHex(16)
): Promise<LocalAdminAuthRecord> {
  // Multi-round salted SHA-256 derivation for browser-only static deployments
  let digest = await sha256Hex(`${saltHex}:${passkey}`);
  for (let i = 0; i < 64; i++) {
    digest = await sha256Hex(`${saltHex}:${digest}:${passkey}`);
  }
  return {
    salt: saltHex,
    hash: digest,
    claimedAt: new Date().toISOString(),
  };
}

export async function verifyLocalPasskey(
  passkey: string,
  record: LocalAdminAuthRecord | null | undefined
): Promise<boolean> {
  if (!record || !record.salt || !record.hash || !passkey) return false;
  const candidate = await hashLocalPasskey(passkey, record.salt);
  return constantTimeEqualStrings(candidate.hash, record.hash);
}

export function loadLocalAdminAuth(): LocalAdminAuthRecord | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(LOCAL_ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalAdminAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt:
          typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLocalAdminAuth(record: LocalAdminAuthRecord): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LOCAL_ADMIN_AUTH_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalCmsOverrides(): CmsOverrides {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(LOCAL_CMS_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as CmsOverrides)
      : {};
  } catch {
    return {};
  }
}

export function saveLocalCmsOverrides(overrides: CmsOverrides): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LOCAL_CMS_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalCmsOverrides(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(LOCAL_CMS_OVERRIDES_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadAdminSessionToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const tok = window.sessionStorage.getItem(ADMIN_SESSION_TOKEN_KEY);
    return tok && tok.trim().length > 0 ? tok.trim() : null;
  } catch {
    return null;
  }
}

export function saveAdminSessionToken(token: string): void {
  try {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(ADMIN_SESSION_TOKEN_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearAdminSessionToken(): void {
  try {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(ADMIN_SESSION_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}
