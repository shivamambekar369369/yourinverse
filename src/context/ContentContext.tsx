import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../firebase';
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
  decodeCmsSectionFromFirestore,
  getDefaultCmsContent,
  mergeCmsContent,
} from '../utils/cmsContent';

export interface AdminStatus {
  envConfigured: boolean;
  claimed: boolean;
  authenticated: boolean;
  backendAvailable: boolean;
  checking: boolean;
}

interface ContentContextValue {
  content: CmsContent;
  overrides: CmsOverrides;
  isLoadingContent: boolean;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  adminStatus: AdminStatus;
  refreshContent: () => Promise<void>;
  refreshAdminStatus: (tokenOverride?: string | null) => Promise<AdminStatus>;
  adminSetup: (password: string) => Promise<void>;
  adminLogin: (password: string) => Promise<void>;
  adminLogout: () => Promise<void>;
  saveSection: <K extends CmsSectionKey>(section: K, data: CmsContent[K]) => Promise<void>;
  resetSection: (section?: CmsSectionKey) => Promise<void>;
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

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overrides, setOverrides] = useState<CmsOverrides>({});
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  const [adminToken, setAdminToken] = useState<string | null>(() => loadAdminSessionToken());
  const [backendStatus, setBackendStatus] = useState<AdminStatus>({
    envConfigured: false,
    claimed: false,
    authenticated: false,
    backendAvailable: false,
    checking: true,
  });

  const refreshContent = useCallback(async () => {
    const mergedOverrides: CmsOverrides = {};

    // 1. Load optional baseline CMS overrides from Firestore (/cmsSections)
    try {
      const cmsQuery = query(collection(db, 'cmsSections'), limit(25));
      const snapshot = await getDocs(cmsQuery);
      snapshot.forEach((docSnap) => {
        const key = docSnap.id;
        if (!ALLOWED_CMS_SECTIONS.has(key)) return;
        const typedKey = key as CmsSectionKey;
        const payload = docSnap.data() as { data?: unknown };
        const decoded = decodeCmsSectionFromFirestore(typedKey, payload?.data);
        if (decoded !== undefined) {
          (mergedOverrides as Record<string, unknown>)[typedKey] = decoded;
        }
      });
    } catch {
      // Keep bundled defaults if Firestore is unreachable
    }

    // 2. Merge Express CMS overrides or browser fallback overrides on top
    let loadedFromServer = false;
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (res.ok) {
        const json = await parseJsonIfAvailable<{ overrides?: CmsOverrides }>(res);
        if (json?.overrides && typeof json.overrides === 'object') {
          Object.assign(mergedOverrides, json.overrides);
          loadedFromServer = true;
        }
      }
    } catch {
      // Fall back to local static-deploy overrides below
    }

    if (!loadedFromServer) {
      Object.assign(mergedOverrides, loadLocalCmsOverrides());
    }

    setOverrides(mergedOverrides);
    setIsLoadingContent(false);
  }, []);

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
        // Server admin API unavailable (e.g., static / Vercel / CDN deploy)
      }

      // Static deployment fallback status (local browser vault / VITE_ADMIN_PASSWORD)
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
    void refreshContent();
    void refreshAdminStatus();
  }, [refreshContent, refreshAdminStatus]);

  const adminSetup = useCallback(
    async (password: string) => {
      const parsed = validatePasskeyFormat(password);
      if (!parsed.ok) {
        throw new Error(parsed.error);
      }

      // Try live backend API first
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

      // Static/serverless deploy fallback: create local salted passkey record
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
    },
    []
  );

  const adminLogin = useCallback(async (password: string) => {
    const rawPass = typeof password === 'string' ? password : '';
    if (!rawPass) {
      throw new Error('Please enter your admin passkey.');
    }

    // Try live backend API first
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

    // Static/serverless deploy fallback: check VITE_ADMIN_PASSWORD or local browser passkey vault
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
    async <K extends CmsSectionKey>(section: K, data: CmsContent[K]) => {
      if (!adminToken) {
        throw new Error('Admin passkey authentication required.');
      }

      if (adminToken === LOCAL_SESSION_TOKEN) {
        const nextOverrides: CmsOverrides = { ...overrides, [section]: data };
        saveLocalCmsOverrides(nextOverrides);
        setOverrides(nextOverrides);
        return;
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
      setOverrides(json.overrides);
    },
    [adminToken, overrides]
  );

  const resetSection = useCallback(
    async (section?: CmsSectionKey) => {
      if (!adminToken) {
        throw new Error('Admin passkey authentication required.');
      }

      if (adminToken === LOCAL_SESSION_TOKEN) {
        if (section) {
          const nextOverrides: CmsOverrides = { ...overrides };
          delete nextOverrides[section];
          saveLocalCmsOverrides(nextOverrides);
          setOverrides(nextOverrides);
        } else {
          clearLocalCmsOverrides();
          setOverrides({});
        }
        return;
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
      setOverrides(json.overrides);
    },
    [adminToken, overrides]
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
      isLoadingContent,
      adminToken,
      isAdminAuthenticated,
      adminStatus,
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
      isLoadingContent,
      adminToken,
      isAdminAuthenticated,
      adminStatus,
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
      isLoadingContent: false,
      adminToken: null,
      isAdminAuthenticated: false,
      adminStatus: {
        envConfigured: false,
        claimed: false,
        authenticated: false,
        backendAvailable: false,
        checking: false,
      },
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
      saveSection: async () => {},
      resetSection: async () => {},
    };
  }
  return ctx;
}
