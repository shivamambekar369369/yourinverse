import {
  type User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  type PublicUrUser,
  formatFirebaseAuthError,
  sanitizeProfileName,
  sanitizeSem,
  sanitizeThemeId,
} from '../utils/urAuthValidation';

export type { PublicUrUser };

function buildFallbackUser(firebaseUser: User, isAdmin = false): PublicUrUser {
  const email = firebaseUser.email || '';
  return {
    id: firebaseUser.uid,
    email,
    name: sanitizeProfileName(firebaseUser.displayName, email),
    activeSem: 1,
    activeTheme: 'obsidian-black',
    emailVerified: Boolean(firebaseUser.emailVerified),
    isAdmin,
    providerId: firebaseUser.providerData?.[0]?.providerId || 'password',
  };
}

export async function checkIsFirebaseAdmin(firebaseUser: User | null): Promise<boolean> {
  if (!firebaseUser || !firebaseUser.emailVerified) return false;
  if ((firebaseUser.email || '').toLowerCase() === PRIMARY_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${firebaseUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return snap.exists();
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return false;
  }
}

export async function syncFirebaseUserProfile(firebaseUser: User): Promise<PublicUrUser> {
  const isAdmin = await checkIsFirebaseAdmin(firebaseUser);
  const fallback = buildFallbackUser(firebaseUser, isAdmin);

  // Firestore rules require verified email for /users/{uid} read/write;
  // unverified email signups remain active in-session until email link is confirmed.
  if (!firebaseUser.emailVerified) {
    return fallback;
  }

  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (existingSnap && existingSnap.exists()) {
    const data = existingSnap.data() as Record<string, unknown>;
    return {
      id: firebaseUser.uid,
      email: typeof data.email === 'string' && data.email ? data.email : fallback.email,
      name: sanitizeProfileName(data.name, fallback.email),
      activeSem: sanitizeSem(data.activeSem),
      activeTheme: sanitizeThemeId(data.activeTheme),
      emailVerified: true,
      isAdmin,
      providerId: fallback.providerId,
    };
  }

  const payload = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: fallback.name,
    activeSem: 1,
    activeTheme: 'obsidian-black',
    role: 'student',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  return fallback;
}

export function subscribeToUrAuth(
  callback: (user: PublicUrUser | null, rawUser: User | null) => void
): () => void {
  return onAuthStateChanged(auth, async (rawUser) => {
    if (!rawUser) {
      callback(null, null);
      return;
    }
    try {
      const profile = await syncFirebaseUserProfile(rawUser);
      callback(profile, rawUser);
    } catch {
      const isAdmin = await checkIsFirebaseAdmin(rawUser).catch(() => false);
      callback(buildFallbackUser(rawUser, isAdmin), rawUser);
    }
  });
}

export async function signInWithGoogleAccount(): Promise<PublicUrUser> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    return await syncFirebaseUserProfile(cred.user);
  } catch (error) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    throw new Error(formatFirebaseAuthError(error, host));
  }
}

export async function loginUrAccount(email: string, password: string): Promise<PublicUrUser> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return await syncFirebaseUserProfile(cred.user);
  } catch (error) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    throw new Error(formatFirebaseAuthError(error, host));
  }
}

export async function registerUrAccount(
  name: string,
  email: string,
  password: string
): Promise<PublicUrUser> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const cleanName = sanitizeProfileName(name, email);
    await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
    await sendEmailVerification(cred.user).catch(() => {});
    return buildFallbackUser({ ...cred.user, displayName: cleanName }, false);
  } catch (error) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    throw new Error(formatFirebaseAuthError(error, host));
  }
}

export async function resendVerificationEmail(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first.');
  }
  await sendEmailVerification(user);
}

export async function updateUrProfile(
  uid: string,
  updates: Partial<Pick<PublicUrUser, 'name' | 'activeSem' | 'activeTheme'>>
): Promise<void> {
  const current = auth.currentUser;
  if (!current || current.uid !== uid || !current.emailVerified) {
    return;
  }

  const patch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof updates.name === 'string') {
    const clean = updates.name.trim().slice(0, 60);
    if (clean.length >= 2) {
      patch.name = clean;
    }
  }
  if (typeof updates.activeSem === 'number') {
    patch.activeSem = sanitizeSem(updates.activeSem);
  }
  if (typeof updates.activeTheme === 'string' && updates.activeTheme.trim()) {
    patch.activeTheme = sanitizeThemeId(updates.activeTheme);
  }

  if (Object.keys(patch).length <= 1) return;

  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function logoutUrAccount(): Promise<void> {
  await signOut(auth);
}
