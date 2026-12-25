export interface PublicUrUser {
  id: string;
  email: string;
  name: string;
  activeSem: number;
  activeTheme: string;
  emailVerified?: boolean;
  isAdmin?: boolean;
  providerId?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

export function isValidEmail(email: string): boolean {
  return email.length > 3 && email.length <= 120 && EMAIL_RE.test(email);
}

export function validateRegistrationInput(input: {
  name?: unknown;
  email?: unknown;
  password?: unknown;
}): { ok: true; name: string; email: string; password: string } | { ok: false; error: string } {
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const rawName = typeof input.name === 'string' ? input.name.trim() : '';
  const name = rawName || email.split('@')[0] || 'Explorer';
  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: 'Name must be between 2 and 60 characters.' };
  }

  const password = typeof input.password === 'string' ? input.password : '';
  if (password.length < 6 || password.length > 128) {
    return { ok: false, error: 'Password must be between 6 and 128 characters.' };
  }

  return { ok: true, name, email, password };
}

export function validateLoginInput(input: {
  email?: unknown;
  password?: unknown;
}): { ok: true; email: string; password: string } | { ok: false; error: string } {
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const password = typeof input.password === 'string' ? input.password : '';
  if (!password || password.length > 128) {
    return { ok: false, error: 'Please enter your password.' };
  }

  return { ok: true, email, password };
}

export function sanitizeProfileName(raw: unknown, fallbackEmail = ''): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  const candidate = trimmed || fallbackEmail.split('@')[0] || 'Explorer';
  const clamped = candidate.slice(0, 60);
  return clamped.length >= 2 ? clamped : 'Explorer';
}

export function sanitizeSem(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  const rounded = Math.round(raw);
  return rounded >= 1 && rounded <= 8 ? rounded : 1;
}

export function sanitizeThemeId(raw: unknown): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return trimmed ? trimmed.slice(0, 48) : 'obsidian-black';
}

export function formatFirebaseAuthError(error: unknown, hostname = ''): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error || '');

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in popup was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return `Domain "${hostname || 'this deployment'}" is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Authentication. Use "Continue with Google" or enable Email/Password under Firebase Console → Authentication → Sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. If you created this account with Google, click "Continue with Google".';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in or use "Continue with Google".';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts right now. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'Network error reaching authentication service. Check your connection and try again.';
    default:
      if (msg.includes('unauthorized-domain')) {
        return `Domain "${hostname || 'this deployment'}" is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
      }
      return msg || 'Authentication failed. Please try again.';
  }
}

