import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  checkIsFirebaseAdmin,
  logoutUrAccount,
  signInWithGoogleAccount,
} from '../services/urAuth';
import type { CmsContent, CmsOverrides, CmsSectionKey } from '../types/academic';
import {
  clearAdminSessionToken,
  clearLocalCmsOverrides,
  constantTimeEqualStrings,
  hashLocalPasskey,
  loadAdminSessionToken,
  loadLocalAdminAuth,
  loadLocalCmsOverrides,
  saveAdminSessionToken,
  saveLocalAdminAuth,
  saveLocalCmsOverrides,
  validatePasskeyFormat,
  verifyLocalPasskey,
} from '../utils/adminPasskey';
import {
  ALLOWED_CMS_SECTIONS,
  MAX_FIRESTORE_SECTION_BYTES,
  decodeCmsSectionFromFirestore,
  encodeCmsSectionForFirestore,
  estimateCmsPayloadBytes,
  getDefaultCmsContent,
  mergeCmsContent,
  validateCmsSectionUrls,
} from '../utils/cmsContent';

export interface AdminStatus {
  envConfigured: boolean;
  claimed: boolean;
  authenticated: boolean;
  backendAvailable: boolean;
  checking: boolean;
}

export type SaveScope = 'global' | 'local';

export interface SaveResult {
  scope: SaveScope;
}

interface ContentContextValue {
  content: CmsContent;
  overrides: CmsOverrides;
  firestoreOverrideCount: number;
  isLoadingContent: boolean;
  isCloudSyncLive: boolean;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  adminStatus: AdminStatus;
  firebaseAdminEmail: string | null;
  firebaseAdminSignedIn: boolean;
  isFirebaseAdmin: boolean;
  firebaseAuthChecking: boolean;
  connectFirebaseAdmin: () => Promise<void>;
  disconnectFirebaseAdmin: () => Promise<void>;
  refreshContent: () => Promise<void>;
  refreshAdminStatus: (tokenOverride?: string | null) => Promise<AdminStatus>;
  adminSetup: (password: string) => Promise<void>;
  adminLogin: (password: string) => Promise<void>;
  adminLogout: () => Promise<void>;
  saveSection: <K extends CmsSectionKey>(section: K, data: CmsContent[K]) => Promise<SaveResult>;
  resetSection: (section?: CmsSectionKey) => Promise<SaveResult>;
}

const LOCAL_SESSION_TOKEN = '__local_browser_admin_session__';

const ContentContext = createContext<ContentContextValue | null>(null);

function getViteEnvAdminPassword(): string {
  try {
    const raw = (import.meta as { env?: Record<string, string | undefined> }).env
      ?.VITE_ADMIN_PASSWORD;
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

async function parseJsonIfAvailable<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function omitKey(obj: CmsOverrides, key: CmsSectionKey): CmsOverrides {
  const next: CmsOverrides = { ...obj };
  delete next[key];
  return next;
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firestoreOverrides, setFirestoreOverrides] = useState<CmsOverrides>({});
  const [localDraftOverrides, setLocalDraftOverrides] = useState<CmsOverrides>({});
  const [isCloudSyncLive, setIsCloudSyncLive] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(true);

  const [adminToken, setAdminToken] = useState<string | null>(() => loadAdminSessionToken());
  const [backendStatus, setBackendStatus] = useState<AdminStatus>({
    envConfigured: false,
    claimed: false,
    authenticated: false,
    backendAvailable: false,
    checking: true,
  });

  const [firebaseAdminEmail, setFirebaseAdminEmail] = useState<string | null>(null);
  const [firebaseAdminSignedIn, setFirebaseAdminSignedIn] = useState(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [firebaseAuthChecking, setFirebaseAuthChecking] = useState(true);

  const isCloudLiveRef = useRef(false);
  isCloudLiveRef.current = isCloudSyncLive;

  const loadFallbackOverrides = useCallback(async () => {
    let loadedFromServer = false;
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (res.ok) {
        const json = await parseJsonIfAvailable<{ overrides?: CmsOverrides }>(res);
        if (json?.overrides && typeof json.overrides === 'object') {
          setLocalDraftOverrides(json.overrides);
          loadedFromServer = true;
        }
      }
    } catch {
      // Fall back to local browser overrides only when offline / static deploy
    }

    if (!loadedFromServer) {
      setLocalDraftOverrides(loadLocalCmsOverrides());
    }
    setIsLoadingContent(false);
  }, []);

  // Real-time global Firestore listener so every saved admin change updates all visitors instantly
  useEffect(() => {
    const cmsPath = 'cmsSections';
    const cmsQuery = query(collection(db, cmsPath), limit(25));
    const unsubscribe = onSnapshot(
      cmsQuery,
      (snapshot) => {
        const nextFirestore: CmsOverrides = {};
        snapshot.forEach((docSnap) => {
          const key = docSnap.id;
          if (!ALLOWED_CMS_SECTIONS.has(key)) return;
          const typedKey = key as CmsSectionKey;
          const payload = docSnap.data() as { data?: unknown };
          const decoded = decodeCmsSectionFromFirestore(typedKey, payload?.data);
          if (decoded !== undefined) {
            (nextFirestore as Record<string, unknown>)[typedKey] = decoded;
          }
        });
        setFirestoreOverrides(nextFirestore);
        setIsCloudSyncLive(true);
        setIsLoadingContent(false);
      },
      (error) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            operationType: OperationType.LIST,
            path: cmsPath,
            authInfo: {
              userId: auth.currentUser?.uid,
              email: auth.currentUser?.email,
              emailVerified: auth.currentUser?.emailVerified,
              isAnonymous: auth.currentUser?.isAnonymous,
              tenantId: auth.currentUser?.tenantId,
            },
          })
        );
        setIsCloudSyncLive(false);
        void loadFallbackOverrides();
      }
    );
    return unsubscribe;
  }, [loadFallbackOverrides]);

  // Subscribe to Firebase Auth so verified admin Google accounts can publish directly to Firestore
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (rawUser) => {
      if (!active) return;
      if (!rawUser) {
        setFirebaseAdminEmail(null);
        setFirebaseAdminSignedIn(false);
        setIsFirebaseAdmin(false);
        setFirebaseAuthChecking(false);
        return;
      }
      setFirebaseAdminEmail(rawUser.email || null);
      setFirebaseAdminSignedIn(true);
      try {
        const allowed = await checkIsFirebaseAdmin(rawUser);
        if (!active) return;
        setIsFirebaseAdmin(allowed);
      } catch {
        if (!active) return;
        setIsFirebaseAdmin(false);
      } finally {
        if (active) setFirebaseAuthChecking(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const refreshContent = useCallback(async () => {
    if (!isCloudLiveRef.current) {
      await loadFallbackOverrides();
    }
  }, [loadFallbackOverrides]);

  const refreshAdminStatus = useCallback(
    async (tokenOverride?: string | null): Promise<AdminStatus> => {
      const tok = tokenOverride !== undefined ? tokenOverride : loadAdminSessionToken();
      const serverTok = tok && tok !== LOCAL_SESSION_TOKEN ? tok : null;
      try {
        const res = await fetch('/api/admin/status', {
          cache: 'no-store',
          headers: serverTok ? { Authorization: `Bearer ${serverTok}` } : {},
        });
        if (res.ok) {
          const status = await parseJsonIfAvailable<{
            envConfigured: boolean;
            claimed: boolean;
            authenticated: boolean;
          }>(res);
          if (status && typeof status.claimed === 'boolean') {
            const nextStatus: AdminStatus = {
              envConfigured: Boolean(status.envConfigured),
              claimed: Boolean(status.claimed),
              authenticated: Boolean(status.authenticated),
              backendAvailable: true,
              checking: false,
            };
            setBackendStatus(nextStatus);
            if (status.authenticated && serverTok) {
              setAdminToken(serverTok);
            } else if (!status.authenticated && tok) {
              clearAdminSessionToken();
              setAdminToken(null);
            }
            return nextStatus;
          }
        }
      } catch {
        // Server admin API unavailable (static / CDN deploy)
      }

      const localRecord = loadLocalAdminAuth();
      const vitePass = getViteEnvAdminPassword();
      const localAuthed = tok === LOCAL_SESSION_TOKEN && Boolean(localRecord || vitePass);
      if (!localAuthed && tok && tok !== LOCAL_SESSION_TOKEN) {
        clearAdminSessionToken();
        setAdminToken(null);
      }
      const fallbackStatus: AdminStatus = {
        envConfigured: vitePass.length > 0,
        claimed: Boolean(localRecord),
        authenticated: localAuthed,
        backendAvailable: false,
        checking: false,
      };
      setBackendStatus(fallbackStatus);
      return fallbackStatus;
    },
    []
  );

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  const connectFirebaseAdmin = useCallback(async () => {
    const profile = await signInWithGoogleAccount();
    setFirebaseAdminEmail(profile.email || null);
    setFirebaseAdminSignedIn(true);
    setIsFirebaseAdmin(Boolean(profile.isAdmin));
    setFirebaseAuthChecking(false);
    if (!profile.isAdmin) {
      throw new Error(
        `Signed in as ${profile.email || 'this account'}, which is not listed as a global admin. Please switch to an authorized admin Google account.`
      );
    }
  }, []);

  const disconnectFirebaseAdmin = useCallback(async () => {
    await logoutUrAccount();
    setFirebaseAdminEmail(null);
    setFirebaseAdminSignedIn(false);
    setIsFirebaseAdmin(false);
  }, []);

  const adminSetup = useCallback(async (password: string) => {
    const parsed = validatePasskeyFormat(password);
    if (!parsed.ok) {
      throw new Error(parsed.error);
    }

    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: parsed.value }),
      });
      const json = await parseJsonIfAvailable<{ token?: string; error?: string }>(res);
      if (json) {
        if (!res.ok || !json.token) {
          throw new Error(json.error || 'Could not initialize admin passkey.');
        }
        saveAdminSessionToken(json.token);
        setAdminToken(json.token);
        setBackendStatus({
          envConfigured: false,
          claimed: true,
          authenticated: true,
          backendAvailable: true,
          checking: false,
        });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.message && !/fetch|network|json/i.test(err.message)) {
        throw err;
      }
    }

    const existingLocal = loadLocalAdminAuth();
    if (existingLocal || getViteEnvAdminPassword().length > 0) {
      throw new Error('Admin passkey is already configured. Please enter it to unlock.');
    }
    const record = await hashLocalPasskey(parsed.value);
    saveLocalAdminAuth(record);
    saveAdminSessionToken(LOCAL_SESSION_TOKEN);
    setAdminToken(LOCAL_SESSION_TOKEN);
    setBackendStatus({
      envConfigured: false,
      claimed: true,
      authenticated: true,
      backendAvailable: false,
      checking: false,
    });
  }, []);

  const adminLogin = useCallback(async (password: string) => {
    const rawPass = typeof password === 'string' ? password : '';
    if (!rawPass) {
      throw new Error('Please enter your admin passkey.');
    }

    let sawServerJsonResponse = false;
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: rawPass }),
      });
      const json = await parseJsonIfAvailable<{ token?: string; error?: string }>(res);
      if (json) {
        sawServerJsonResponse = true;
        if (!res.ok || !json.token) {
          throw new Error(json.error || 'Incorrect admin passkey.');
        }
        saveAdminSessionToken(json.token);
        setAdminToken(json.token);
        setBackendStatus((prev) => ({
          ...prev,
          authenticated: true,
          backendAvailable: true,
          checking: false,
        }));
        return;
      }
    } catch (err) {
      if (sawServerJsonResponse) {
        throw err;
      }
    }

    const vitePass = getViteEnvAdminPassword();
    if (vitePass.length > 0) {
      if (!constantTimeEqualStrings(rawPass, vitePass)) {
        throw new Error('Incorrect admin passkey.');
      }
      saveAdminSessionToken(LOCAL_SESSION_TOKEN);
      setAdminToken(LOCAL_SESSION_TOKEN);
      setBackendStatus({
        envConfigured: true,
        claimed: false,
        authenticated: true,
        backendAvailable: false,
        checking: false,
      });
      return;
    }

    const localRecord = loadLocalAdminAuth();
    if (!localRecord) {
      throw new Error('Admin passkey has not been set up yet.');
    }

    const valid = await verifyLocalPasskey(rawPass, localRecord);
    if (!valid) {
      throw new Error('Incorrect admin passkey.');
    }

    saveAdminSessionToken(LOCAL_SESSION_TOKEN);
    setAdminToken(LOCAL_SESSION_TOKEN);
    setBackendStatus({
      envConfigured: false,
      claimed: true,
      authenticated: true,
      backendAvailable: false,
      checking: false,
    });
  }, []);

  const adminLogout = useCallback(async () => {
    const tok = adminToken;
    clearAdminSessionToken();
    setAdminToken(null);
    setBackendStatus((prev) => ({ ...prev, authenticated: false }));
    if (tok && tok !== LOCAL_SESSION_TOKEN) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tok}` },
        });
      } catch {
        // Session cleared locally
      }
    }
  }, [adminToken]);

  const isAdminAuthenticated = Boolean(adminToken);

  const saveSection = useCallback(
    async <K extends CmsSectionKey>(section: K, data: CmsContent[K]): Promise<SaveResult> => {
      if (!adminToken) {
        throw new Error('Admin passkey authentication required.');
      }
      if (!ALLOWED_CMS_SECTIONS.has(section)) {
        throw new Error('Invalid content section key.');
      }
      if (!validateCmsSectionUrls(data)) {
        throw new Error('Invalid URL scheme detected. Only http://, https://, or # links are allowed.');
      }

      // 1. Primary path: publish directly to Firestore so EVERY visitor sees it in real time
      if (isFirebaseAdmin && auth.currentUser) {
        const encoded = encodeCmsSectionForFirestore(section, data);
        const bytes = estimateCmsPayloadBytes(encoded);
        if (bytes > MAX_FIRESTORE_SECTION_BYTES) {
          throw new Error(
            `This section is ${(bytes / 1024).toFixed(0)} KB, which exceeds the 950 KB live cloud limit.`
          );
        }
        const docPath = `cmsSections/${section}`;
        try {
          await setDoc(doc(db, 'cmsSections', section), {
            sectionKey: section,
            data: encoded,
            updatedByUid: auth.currentUser.uid,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, docPath);
        }

        // Remove any local draft shadow for this section so global Firestore stays authoritative
        setLocalDraftOverrides((prev) => omitKey(prev, section));
        const localSaved = loadLocalCmsOverrides();
        if (section in localSaved) {
          saveLocalCmsOverrides(omitKey(localSaved, section));
        }
        return { scope: 'global' };
      }

      // 2. Fallback when admin Google account is not connected yet (local/container only)
      if (adminToken === LOCAL_SESSION_TOKEN) {
        const nextOverrides: CmsOverrides = { ...localDraftOverrides, [section]: data };
        saveLocalCmsOverrides(nextOverrides);
        setLocalDraftOverrides(nextOverrides);
        return { scope: 'local' };
      }

      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ section, data }),
      });
      const json = await parseJsonIfAvailable<{ overrides?: CmsOverrides; error?: string }>(res);
      if (res.status === 401) {
        clearAdminSessionToken();
        setAdminToken(null);
        setBackendStatus((prev) => ({ ...prev, authenticated: false }));
      }
      if (!res.ok || !json?.overrides) {
        throw new Error(json?.error || 'Failed to save changes.');
      }
      setLocalDraftOverrides(json.overrides);
      return { scope: 'local' };
    },
    [adminToken, isFirebaseAdmin, localDraftOverrides]
  );

  const resetSection = useCallback(
    async (section?: CmsSectionKey): Promise<SaveResult> => {
      if (!adminToken) {
        throw new Error('Admin passkey authentication required.');
      }

      // 1. Primary path: remove override document(s) from Firestore so defaults return for EVERYONE
      if (isFirebaseAdmin && auth.currentUser) {
        if (section) {
          const docPath = `cmsSections/${section}`;
          try {
            await deleteDoc(doc(db, 'cmsSections', section));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, docPath);
          }
          setLocalDraftOverrides((prev) => omitKey(prev, section));
          const localSaved = loadLocalCmsOverrides();
          if (section in localSaved) {
            saveLocalCmsOverrides(omitKey(localSaved, section));
          }
        } else {
          const keysToDelete = Object.keys(firestoreOverrides).filter((k) =>
            ALLOWED_CMS_SECTIONS.has(k)
          );
          if (keysToDelete.length > 0) {
            const batch = writeBatch(db);
            for (const key of keysToDelete) {
              batch.delete(doc(db, 'cmsSections', key));
            }
            try {
              await batch.commit();
            } catch (error) {
              handleFirestoreError(error, OperationType.DELETE, 'cmsSections');
            }
          }
          clearLocalCmsOverrides();
          setLocalDraftOverrides({});
        }
        return { scope: 'global' };
      }

      // 2. Fallback when admin Google account is not connected yet
      if (adminToken === LOCAL_SESSION_TOKEN) {
        if (section) {
          const nextOverrides = omitKey(localDraftOverrides, section);
          saveLocalCmsOverrides(nextOverrides);
          setLocalDraftOverrides(nextOverrides);
        } else {
          clearLocalCmsOverrides();
          setLocalDraftOverrides({});
        }
        return { scope: 'local' };
      }

      const res = await fetch('/api/admin/content/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(section ? { section } : {}),
      });
      const json = await parseJsonIfAvailable<{ overrides?: CmsOverrides; error?: string }>(res);
      if (res.status === 401) {
        clearAdminSessionToken();
        setAdminToken(null);
        setBackendStatus((prev) => ({ ...prev, authenticated: false }));
      }
      if (!res.ok || !json?.overrides) {
        throw new Error(json?.error || 'Failed to reset changes.');
      }
      setLocalDraftOverrides(json.overrides);
      return { scope: 'local' };
    },
    [adminToken, firestoreOverrides, isFirebaseAdmin, localDraftOverrides]
  );

  // Firestore overrides are the authoritative global source of truth for all visitors;
  // local draft overrides only layer on top for unsynced local previews inside the admin's own browser.
  const overrides = useMemo<CmsOverrides>(
    () => ({
      ...firestoreOverrides,
      ...localDraftOverrides,
    }),
    [firestoreOverrides, localDraftOverrides]
  );

  const firestoreOverrideCount = useMemo(
    () => Object.keys(firestoreOverrides).length,
    [firestoreOverrides]
  );

  const adminStatus = useMemo<AdminStatus>(
    () => ({
      envConfigured: backendStatus.envConfigured,
      claimed: backendStatus.claimed,
      authenticated: isAdminAuthenticated,
      backendAvailable: backendStatus.backendAvailable,
      checking: backendStatus.checking,
    }),
    [backendStatus, isAdminAuthenticated]
  );

  const content = useMemo(() => mergeCmsContent(overrides), [overrides]);

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      overrides,
      firestoreOverrideCount,
      isLoadingContent,
      isCloudSyncLive,
      adminToken,
      isAdminAuthenticated,
      adminStatus,
      firebaseAdminEmail,
      firebaseAdminSignedIn,
      isFirebaseAdmin,
      firebaseAuthChecking,
      connectFirebaseAdmin,
      disconnectFirebaseAdmin,
      refreshContent,
      refreshAdminStatus,
      adminSetup,
      adminLogin,
      adminLogout,
      saveSection,
      resetSection,
    }),
    [
      content,
      overrides,
      firestoreOverrideCount,
      isLoadingContent,
      isCloudSyncLive,
      adminToken,
      isAdminAuthenticated,
      adminStatus,
      firebaseAdminEmail,
      firebaseAdminSignedIn,
      isFirebaseAdmin,
      firebaseAuthChecking,
      connectFirebaseAdmin,
      disconnectFirebaseAdmin,
      refreshContent,
      refreshAdminStatus,
      adminSetup,
      adminLogin,
      adminLogout,
      saveSection,
      resetSection,
    ]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    return {
      content: getDefaultCmsContent(),
      overrides: {},
      firestoreOverrideCount: 0,
      isLoadingContent: false,
      isCloudSyncLive: false,
      adminToken: null,
      isAdminAuthenticated: false,
      adminStatus: {
        envConfigured: false,
        claimed: false,
        authenticated: false,
        backendAvailable: false,
        checking: false,
      },
      firebaseAdminEmail: null,
      firebaseAdminSignedIn: false,
      isFirebaseAdmin: false,
      firebaseAuthChecking: false,
      connectFirebaseAdmin: async () => {},
      disconnectFirebaseAdmin: async () => {},
      refreshContent: async () => {},
      refreshAdminStatus: async () => ({
        envConfigured: false,
        claimed: false,
        authenticated: false,
        backendAvailable: false,
        checking: false,
      }),
      adminSetup: async () => {},
      adminLogin: async () => {},
      adminLogout: async () => {},
      saveSection: async () => ({ scope: 'local' }),
      resetSection: async () => ({ scope: 'local' }),
    };
  }
  return ctx;
}
