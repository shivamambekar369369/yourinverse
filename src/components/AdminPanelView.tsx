import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sliders,
  Trash2,
  Users,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import type {
  Broadcast,
  Club,
  ClubAnnouncementItem,
  CmsSectionKey,
  ExamScheduleItem,
  FacultyAnnouncementItem,
  FacultyMember,
  GlowColor,
  HostelFeesData,
  Material,
  OfficialQuickLinksData,
  PlacementInfoData,
  PortalSection,
  ScholarshipItem,
  SiteSettings,
  Subject,
  SubjectUnit,
  Timetable,
  UpcomingProject,
  URPortal,
} from '../types/academic';

type AdminTabId =
  | 'site'
  | 'portals'
  | 'announcements'
  | 'subjects'
  | 'materials'
  | 'faculty'
  | 'clubs'
  | 'schedules'
  | 'campus';

const ADMIN_TABS: Array<{
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'site', label: 'Site & Hero', icon: Sliders },
  { id: 'portals', label: 'UR Multiverse', icon: Globe },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'subjects', label: 'Subjects & Units', icon: BookOpen },
  { id: 'materials', label: 'Materials', icon: FileText },
  { id: 'faculty', label: 'Faculty', icon: Users },
  { id: 'clubs', label: 'Clubs', icon: Users },
  { id: 'schedules', label: 'Timetables & Exams', icon: Calendar },
  { id: 'campus', label: 'Campus & Links', icon: Building2 },
];

function formatAdminError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      return parsed.error;
    }
  } catch {
    // Plain error string
  }
  return raw || fallback;
}

export const AdminPanelView: React.FC = () => {
  const {
    content,
    overrides,
    firestoreOverrideCount,
    isAdminAuthenticated,
    adminStatus,
    isCloudSyncLive,
    firebaseAdminEmail,
    firebaseAdminSignedIn,
    isFirebaseAdmin,
    firebaseAuthChecking,
    connectFirebaseAdmin,
    disconnectFirebaseAdmin,
    refreshAdminStatus,
    adminSetup,
    adminLogin,
    adminLogout,
    saveSection,
    resetSection,
  } = useContent();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudConnecting, setCloudConnecting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTabId>('site');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'warn' | 'err'; text: string } | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Editable drafts synced from live content
  const [siteDraft, setSiteDraft] = useState<SiteSettings>(content.siteSettings);
  const [portalsDraft, setPortalsDraft] = useState<URPortal[]>(content.urPortals);
  const [upcomingDraft, setUpcomingDraft] = useState<UpcomingProject[]>(content.upcomingProjects);
  const [broadcastsDraft, setBroadcastsDraft] = useState<Broadcast[]>(content.broadcasts);
  const [facultyAnnDraft, setFacultyAnnDraft] = useState<FacultyAnnouncementItem[]>(
    content.facultyAnnouncements
  );
  const [clubAnnDraft, setClubAnnDraft] = useState<ClubAnnouncementItem[]>(
    content.clubAnnouncements
  );
  const [subjectsDraft, setSubjectsDraft] = useState<Subject[]>(content.subjects);
  const [unitsDraft, setUnitsDraft] = useState<SubjectUnit[]>(content.subjectUnits);
  const [materialsDraft, setMaterialsDraft] = useState<Material[]>(content.materials);
  const [facultyDraft, setFacultyDraft] = useState<FacultyMember[]>(content.faculty);
  const [clubsDraft, setClubsDraft] = useState<Club[]>(content.clubs);
  const [timetablesDraft, setTimetablesDraft] = useState<Timetable[]>(content.timetables);
  const [examsDraft, setExamsDraft] = useState<ExamScheduleItem[]>(content.examSchedule);
  const [scholarshipsDraft, setScholarshipsDraft] = useState<ScholarshipItem[]>(
    content.scholarships
  );
  const [hostelDraft, setHostelDraft] = useState<HostelFeesData>(content.hostelFees);
  const [placementsDraft, setPlacementsDraft] = useState<PlacementInfoData>(content.placements);
  const [quickLinksDraft, setQuickLinksDraft] = useState<OfficialQuickLinksData>(content.quickLinks);

  // Filters & item creation state
  const [subjectSearch, setSubjectSearch] = useState('');
  const [materialSearch, setMaterialSearch] = useState('');
  const [facultySearch, setFacultySearch] = useState('');
  const [clubSearch, setClubSearch] = useState('');
  const [examSearch, setExamSearch] = useState('');
  const [timetableSearch, setTimetableSearch] = useState('');
  const [selectedTimetableIdx, setSelectedTimetableIdx] = useState(0);

  useEffect(() => {
    setSiteDraft(content.siteSettings);
    setPortalsDraft(content.urPortals);
    setUpcomingDraft(content.upcomingProjects);
    setBroadcastsDraft(content.broadcasts);
    setFacultyAnnDraft(content.facultyAnnouncements);
    setClubAnnDraft(content.clubAnnouncements);
    setSubjectsDraft(content.subjects);
    setUnitsDraft(content.subjectUnits);
    setMaterialsDraft(content.materials);
    setFacultyDraft(content.faculty);
    setClubsDraft(content.clubs);
    setTimetablesDraft(content.timetables);
    setExamsDraft(content.examSchedule);
    setScholarshipsDraft(content.scholarships);
    setHostelDraft(content.hostelFees);
    setPlacementsDraft(content.placements);
    setQuickLinksDraft(content.quickLinks);
  }, [content]);

  useEffect(() => {
    if (!isAdminAuthenticated) {
      void refreshAdminStatus();
    }
  }, [isAdminAuthenticated, refreshAdminStatus]);

  const needsInitialSetup =
    !adminStatus.checking && !adminStatus.envConfigured && !adminStatus.claimed;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const liveStatus = adminStatus.checking ? await refreshAdminStatus() : adminStatus;
    const isSetupFlow = !liveStatus.envConfigured && !liveStatus.claimed;

    if (isSetupFlow && password !== confirmPassword) {
      setAuthError('Passkeys do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      if (isSetupFlow) {
        await adminSetup(password);
      } else {
        await adminLogin(password);
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setAuthError(formatAdminError(err, 'Authentication failed.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConnectCloud = async () => {
    setCloudConnecting(true);
    setStatusMsg(null);
    try {
      await connectFirebaseAdmin();
      setStatusMsg({
        kind: 'ok',
        text: 'Global Live Publishing connected. Every Save now updates the website for all visitors in real time.',
      });
    } catch (err: unknown) {
      setStatusMsg({
        kind: 'err',
        text: formatAdminError(err, 'Could not connect admin Google account.'),
      });
    } finally {
      setCloudConnecting(false);
    }
  };

  const handleDisconnectCloud = async () => {
    setCloudConnecting(true);
    try {
      await disconnectFirebaseAdmin();
      setStatusMsg({
        kind: 'warn',
        text: 'Disconnected from Global Live Publishing. Edits will save locally until you reconnect.',
      });
    } catch (err: unknown) {
      setStatusMsg({
        kind: 'err',
        text: formatAdminError(err, 'Could not sign out of Google account.'),
      });
    } finally {
      setCloudConnecting(false);
    }
  };

  const runSave = async <K extends CmsSectionKey>(
    section: K,
    data: typeof content[K],
    label: string
  ) => {
    setSavingKey(section);
    setStatusMsg(null);
    try {
      const result = await saveSection(section, data);
      if (result.scope === 'global') {
        setStatusMsg({
          kind: 'ok',
          text: `${label} saved and published live to all visitors.`,
        });
      } else {
        setStatusMsg({
          kind: 'warn',
          text: `${label} saved locally only. Connect your admin Google account above to publish it live to all visitors.`,
        });
      }
    } catch (err: unknown) {
      setStatusMsg({
        kind: 'err',
        text: formatAdminError(err, `Failed to save ${label}.`),
      });
    } finally {
      setSavingKey(null);
    }
  };

  const runReset = async (section?: CmsSectionKey, label = 'All sections') => {
    setSavingKey(section || 'all');
    setStatusMsg(null);
    try {
      const result = await resetSection(section);
      if (result.scope === 'global') {
        setStatusMsg({
          kind: 'ok',
          text: `${label} restored to defaults for all visitors.`,
        });
      } else {
        setStatusMsg({
          kind: 'warn',
          text: `${label} reset locally only. Connect your admin Google account above to reset it for all visitors.`,
        });
      }
    } catch (err: unknown) {
      setStatusMsg({
        kind: 'err',
        text: formatAdminError(err, `Failed to reset ${label}.`),
      });
    } finally {
      setSavingKey(null);
    }
  };

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjectsDraft
      .map((s, idx) => ({ item: s, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.code ?? '').toLowerCase().includes(q) ||
          (item.name ?? '').toLowerCase().includes(q) ||
          (item.branch ?? '').toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [subjectsDraft, subjectSearch]);

  const filteredMaterials = useMemo(() => {
    const q = materialSearch.trim().toLowerCase();
    return materialsDraft
      .map((m, idx) => ({ item: m, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.subject_code ?? '').toLowerCase().includes(q) ||
          (item.title ?? '').toLowerCase().includes(q) ||
          (item.type ?? '').toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [materialsDraft, materialSearch]);

  const filteredFaculty = useMemo(() => {
    const q = facultySearch.trim().toLowerCase();
    return facultyDraft
      .map((f, idx) => ({ item: f, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.name ?? '').toLowerCase().includes(q) ||
          (item.dept ?? '').toLowerCase().includes(q) ||
          (item.cabin ?? '').toLowerCase().includes(q)
      )
      .slice(0, 35);
  }, [facultyDraft, facultySearch]);

  const filteredClubs = useMemo(() => {
    const q = clubSearch.trim().toLowerCase();
    return clubsDraft
      .map((c, idx) => ({ item: c, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.name ?? '').toLowerCase().includes(q) ||
          (item.category ?? '').toLowerCase().includes(q)
      );
  }, [clubsDraft, clubSearch]);

  const filteredExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    return examsDraft
      .map((ex, idx) => ({ item: ex, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.course_code ?? '').toLowerCase().includes(q) ||
          (item.exam_date ?? '').toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [examsDraft, examSearch]);

  const filteredTimetables = useMemo(() => {
    const q = timetableSearch.trim().toLowerCase();
    return timetablesDraft
      .map((t, idx) => ({ item: t, idx }))
      .filter(
        ({ item }) =>
          !q ||
          (item.class_code ?? '').toLowerCase().includes(q) ||
          (item.teacher ?? '').toLowerCase().includes(q)
      );
  }, [timetablesDraft, timetableSearch]);

  // Auth Gate Screen
  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-lg mx-auto py-8 space-y-6">
        <div className="text-center space-y-2">
          <div
            className="w-12 h-12 rounded-2xl border mx-auto flex items-center justify-center"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Shield className="w-6 h-6" />
          </div>
          <p className="font-mono text-[11px] tracking-[0.2em]" style={{ color: 'var(--accent-primary)' }}>
            ADMIN PASSKEY ACCESS
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Unlock Admin Panel
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Enter your admin passkey to edit UR Multiverse portals, announcements, subjects, faculty, and campus guides.
          </p>
        </div>

        <div
          className="rounded-2xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password-input"
                className="block font-mono text-[10px] tracking-widest mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                {needsInitialSetup ? 'SET ADMIN PASSKEY' : 'ADMIN PASSKEY'}
              </label>
              <div
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-violet-400/70 transition-colors"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <KeyRound className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsInitialSetup ? 'Create admin passkey (min 4 chars)' : 'Enter admin passkey'}
                  className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
                  autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide passkey' : 'Show passkey'}
                  className="p-1 text-neutral-400 hover:text-white cursor-pointer shrink-0"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsInitialSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block font-mono text-[10px] tracking-widest mb-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  CONFIRM PASSKEY
                </label>
                <div
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-violet-400/70 transition-colors"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm admin passkey"
                    className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            {authError && (
              <div className="flex items-start gap-2 text-xs text-rose-400" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-primary)',
              }}
            >
              {authLoading
                ? 'Verifying...'
                : needsInitialSetup
                ? 'Save Passkey & Unlock'
                : 'Unlock Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const inputStyle = {
    backgroundColor: 'var(--bg-canvas)',
    borderColor: 'var(--border-subtle)',
    color: 'var(--text-primary)',
  };

  const activeOverrideCount = Object.keys(overrides).length;
  const activeTimetable = timetablesDraft[selectedTimetableIdx] || timetablesDraft[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-emerald-400 mb-1">
            ADMIN MODE LIVE · {firestoreOverrideCount} GLOBAL / {activeOverrideCount} ACTIVE SECTIONS
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Background Content Studio
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Edit every section of UR INVERSE. When connected to Global Live Publishing, every save updates all visitors in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => runReset(undefined, 'All sections')}
            disabled={savingKey !== null || activeOverrideCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer disabled:opacity-45"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          <button
            type="button"
            onClick={() => void adminLogout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold text-rose-400 cursor-pointer"
            style={{
              backgroundColor: 'rgba(244, 63, 94, 0.08)',
              borderColor: 'rgba(244, 63, 94, 0.35)',
            }}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Admin</span>
          </button>
        </div>
      </div>

      {/* Global Live Sync Connection Bar */}
      <div
        data-testid="admin-global-sync-bar"
        className="rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          backgroundColor: isFirebaseAdmin
            ? 'rgba(16, 185, 129, 0.08)'
            : 'rgba(245, 158, 11, 0.08)',
          borderColor: isFirebaseAdmin
            ? 'rgba(16, 185, 129, 0.38)'
            : 'rgba(245, 158, 11, 0.42)',
        }}
      >
        <div className="flex items-start gap-3 min-w-0">
          {isFirebaseAdmin ? (
            <Cloud className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <CloudOff className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <p
              className={`text-xs font-semibold ${isFirebaseAdmin ? 'text-emerald-300' : 'text-amber-200'}`}
            >
              {firebaseAuthChecking
                ? 'Checking Global Live Publishing status...'
                : isFirebaseAdmin
                  ? `Global Live Publishing Connected${isCloudSyncLive ? ' · Real-Time Feed Active' : ''}`
                  : 'Connect Admin Google Account to Publish to All Visitors'}
            </p>
            <p className="text-[11px] text-neutral-300 mt-0.5">
              {isFirebaseAdmin
                ? `Signed in as ${firebaseAdminEmail}. Every Save and Reset syncs immediately to Firestore for every visitor.`
                : firebaseAdminSignedIn && firebaseAdminEmail
                  ? `Signed in as ${firebaseAdminEmail}, which cannot publish globally. Switch to an authorized admin Google account.`
                  : 'Your passkey unlocks editing. Connect your verified admin Google account once so changes publish globally instead of staying local.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isFirebaseAdmin ? (
            <button
              type="button"
              onClick={() => void handleDisconnectCloud()}
              disabled={cloudConnecting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium text-neutral-200 cursor-pointer disabled:opacity-60"
              style={{ borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(0,0,0,0.45)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleConnectCloud()}
              disabled={cloudConnecting}
              data-testid="admin-connect-cloud-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold text-amber-200 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              style={{
                borderColor: 'rgba(245, 158, 11, 0.55)',
                backgroundColor: 'rgba(245, 158, 11, 0.16)',
              }}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>
                {cloudConnecting
                  ? 'Connecting...'
                  : firebaseAdminSignedIn
                    ? 'Switch Google Account'
                    : 'Connect Google to Publish'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Status Toast */}
      {statusMsg && (
        <div
          className="rounded-xl border px-4 py-3 flex items-center gap-2.5 text-xs font-medium"
          role="status"
          style={{
            backgroundColor:
              statusMsg.kind === 'ok'
                ? 'rgba(16, 185, 129, 0.08)'
                : statusMsg.kind === 'warn'
                  ? 'rgba(245, 158, 11, 0.08)'
                  : 'rgba(244, 63, 94, 0.08)',
            borderColor:
              statusMsg.kind === 'ok'
                ? 'rgba(16, 185, 129, 0.35)'
                : statusMsg.kind === 'warn'
                  ? 'rgba(245, 158, 11, 0.38)'
                  : 'rgba(244, 63, 94, 0.35)',
            color:
              statusMsg.kind === 'ok'
                ? '#34d399'
                : statusMsg.kind === 'warn'
                  ? '#fcd34d'
                  : '#fb7185',
          }}
        >
          {statusMsg.kind === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SITE & HERO */}
      {activeTab === 'site' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">Site Brand, Hero & Community Copy</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => runReset('siteSettings', 'Site & Hero')}
                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => runSave('siteSettings', siteDraft, 'Site & Hero Settings')}
                disabled={savingKey === 'siteSettings'}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingKey === 'siteSettings' ? 'Saving...' : 'Save Site Settings'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                BRAND PREFIX
              </label>
              <input
                type="text"
                value={siteDraft.brandPrefix ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, brandPrefix: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                BRAND ACCENT
              </label>
              <input
                type="text"
                value={siteDraft.brandAccent ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, brandAccent: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                SIDEBAR SUBTITLE
              </label>
              <input
                type="text"
                value={siteDraft.portalSubtitle ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, portalSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                HERO EYEBROW
              </label>
              <input
                type="text"
                value={siteDraft.heroEyebrow ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, heroEyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                MULTIVERSE STRIP HEADING
              </label>
              <input
                type="text"
                value={siteDraft.multiverseHeading ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, multiverseHeading: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
              HERO SUBTITLE
            </label>
            <textarea
              rows={2}
              value={siteDraft.heroSubtitle ?? ''}
              onChange={(e) => setSiteDraft({ ...siteDraft, heroSubtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                DRIVE BANNER TITLE
              </label>
              <input
                type="text"
                value={siteDraft.driveBannerTitle ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, driveBannerTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                WHATSAPP COMMUNITY URL
              </label>
              <input
                type="url"
                value={siteDraft.whatsappUrl ?? ''}
                onChange={(e) => setSiteDraft({ ...siteDraft, whatsappUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
              ABOUT STORY DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={siteDraft.aboutStory ?? ''}
              onChange={(e) => setSiteDraft({ ...siteDraft, aboutStory: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
          </div>
        </div>
      )}

      {/* TAB 2: UR MULTIVERSE PORTALS */}
      {activeTab === 'portals' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              UR Multiverse Portals ({portalsDraft.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setPortalsDraft((prev) => [
                    ...prev,
                    {
                      id: `ur-portal-${Date.now()}`,
                      dimensionCode: `DIM-0${prev.length + 1}`,
                      name: 'New UR Portal',
                      subtitle: 'Student Ecosystem Node',
                      url: 'https://example.com/',
                      category: 'Campus Utilities',
                      section: 'campus',
                      glowTheme: 'blue',
                      accentColor: '#38bdf8',
                      description: 'Describe this UR website dimension.',
                      highlights: ['Fast Access'],
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Portal</span>
              </button>
              <button
                type="button"
                onClick={() => runReset('urPortals', 'UR Multiverse Portals')}
                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => runSave('urPortals', portalsDraft, 'UR Multiverse Portals')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Portals</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {portalsDraft.map((portal, idx) => (
              <div
                key={portal.id}
                className="rounded-xl border p-4 space-y-3"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold" style={{ color: portal.accentColor }}>
                    {portal.dimensionCode} · {portal.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPortalsDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-400 cursor-pointer"
                    aria-label={`Delete ${portal.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={portal.name ?? ''}
                    onChange={(e) =>
                      setPortalsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                      )
                    }
                    placeholder="Portal Name"
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={portal.subtitle ?? ''}
                    onChange={(e) =>
                      setPortalsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, subtitle: e.target.value } : x))
                      )
                    }
                    placeholder="Subtitle"
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="url"
                    value={portal.url ?? ''}
                    onChange={(e) =>
                      setPortalsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x))
                      )
                    }
                    placeholder="https://..."
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={portal.dimensionCode ?? ''}
                      onChange={(e) =>
                        setPortalsDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, dimensionCode: e.target.value } : x
                          )
                        )
                      }
                      placeholder="DIM-01"
                      className="flex-1 px-3 py-1.5 rounded-lg border font-mono text-xs outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="color"
                      value={portal.accentColor || '#f5b731'}
                      onChange={(e) =>
                        setPortalsDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, accentColor: e.target.value } : x
                          )
                        )
                      }
                      aria-label={`${portal.name} accent color`}
                      className="w-10 h-8 rounded cursor-pointer bg-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={portal.section ?? 'study'}
                    onChange={(e) =>
                      setPortalsDraft((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, section: e.target.value as PortalSection } : x
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  >
                    <option value="study">Section: Study Materials</option>
                    <option value="campus">Section: Campus Utilities</option>
                    <option value="community">Section: Community & Campus</option>
                  </select>
                  <select
                    value={portal.glowTheme ?? 'blue'}
                    onChange={(e) =>
                      setPortalsDraft((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, glowTheme: e.target.value as GlowColor } : x
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  >
                    <option value="white">Glow: White</option>
                    <option value="blue">Glow: Blue</option>
                    <option value="babyPink">Glow: Baby Pink</option>
                    <option value="orange">Glow: Orange</option>
                    <option value="purple">Glow: Purple</option>
                    <option value="green">Glow: Green</option>
                    <option value="yellow">Glow: Yellow</option>
                    <option value="beige">Glow: Beige</option>
                    <option value="red">Glow: Red</option>
                    <option value="crimsonPink">Glow: Crimson Pink</option>
                    <option value="cyan">Glow: Cyan</option>
                    <option value="pink">Glow: Pink</option>
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={portal.description ?? ''}
                  onChange={(e) =>
                    setPortalsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                    )
                  }
                  placeholder="Portal Description"
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>

          {/* Upcoming Projects CMS Section */}
          <div className="pt-6 border-t space-y-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base font-bold">
                Upcoming Projects ({upcomingDraft.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setUpcomingDraft((prev) => [
                      ...prev,
                      {
                        id: `ur-upcoming-${Date.now()}`,
                        name: 'UR NEXT',
                        tagline: 'Upcoming Campus Module',
                        description: 'Describe this upcoming universe.',
                        glowTheme: 'pink',
                        accentColor: '#f472b6',
                        eta: 'Forming',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Upcoming</span>
                </button>
                <button
                  type="button"
                  onClick={() => runReset('upcomingProjects', 'Upcoming Projects')}
                  className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => runSave('upcomingProjects', upcomingDraft, 'Upcoming Projects')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Upcoming</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {upcomingDraft.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="rounded-xl border p-4 space-y-3"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold" style={{ color: proj.accentColor }}>
                      {proj.name} · {proj.eta}
                    </span>
                    <button
                      type="button"
                      onClick={() => setUpcomingDraft((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-rose-400 cursor-pointer"
                      aria-label={`Delete ${proj.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={proj.name ?? ''}
                      onChange={(e) =>
                        setUpcomingDraft((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                        )
                      }
                      placeholder="Project Name"
                      className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={proj.tagline ?? ''}
                      onChange={(e) =>
                        setUpcomingDraft((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, tagline: e.target.value } : x))
                        )
                      }
                      placeholder="Tagline"
                      className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={proj.eta ?? ''}
                      onChange={(e) =>
                        setUpcomingDraft((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, eta: e.target.value } : x))
                        )
                      }
                      placeholder="Status (e.g. Forming)"
                      className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                    <select
                      value={proj.glowTheme ?? 'blue'}
                      onChange={(e) =>
                        setUpcomingDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, glowTheme: e.target.value as GlowColor } : x
                          )
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    >
                      <option value="red">Glow: Red</option>
                      <option value="orange">Glow: Orange</option>
                      <option value="crimsonPink">Glow: Crimson Pink</option>
                      <option value="cyan">Glow: Cyan</option>
                      <option value="blue">Glow: Blue</option>
                      <option value="white">Glow: White</option>
                      <option value="babyPink">Glow: Baby Pink</option>
                      <option value="purple">Glow: Purple</option>
                      <option value="green">Glow: Green</option>
                      <option value="yellow">Glow: Yellow</option>
                      <option value="beige">Glow: Beige</option>
                      <option value="pink">Glow: Pink</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={proj.description ?? ''}
                    onChange={(e) =>
                      setUpcomingDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                      )
                    }
                    placeholder="Upcoming project description"
                    className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="space-y-6">
          {/* Broadcasts */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Platform Broadcasts ({broadcastsDraft.length})
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setBroadcastsDraft((prev) => [
                      {
                        id: `bc-${Date.now()}`,
                        kind: 'release',
                        version: 'v2.0',
                        title: 'New Platform Announcement',
                        body: 'Enter broadcast message...',
                        pinned: true,
                        author_name: 'Admin',
                        created_at: new Date().toISOString(),
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Broadcast</span>
                </button>
                <button
                  type="button"
                  onClick={() => runSave('broadcasts', broadcastsDraft, 'Platform Broadcasts')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Broadcasts</span>
                </button>
              </div>
            </div>

            {broadcastsDraft.map((b, idx) => (
              <div
                key={b.id}
                className="rounded-xl border p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={b.title ?? ''}
                    onChange={(e) =>
                      setBroadcastsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={b.author_name ?? ''}
                    onChange={(e) =>
                      setBroadcastsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, author_name: e.target.value } : x))
                      )
                    }
                    placeholder="Author"
                    className="w-36 px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setBroadcastsDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-400 cursor-pointer"
                    aria-label={`Delete ${b.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={b.body ?? ''}
                  onChange={(e) =>
                    setBroadcastsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, body: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>

          {/* Academic Notices */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Academic Notices ({facultyAnnDraft.length})
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFacultyAnnDraft((prev) => [
                      {
                        id: `fa-${Date.now()}`,
                        tag: 'NOTICE',
                        division: 'All Semesters',
                        date: 'Dec 2026',
                        title: 'New Academic Notice',
                        body: 'Enter notice details...',
                        author: 'Admin Desk',
                        pinned: false,
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Notice</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runSave('facultyAnnouncements', facultyAnnDraft, 'Academic Notices')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Notices</span>
                </button>
              </div>
            </div>

            {facultyAnnDraft.map((fa, idx) => (
              <div
                key={fa.id}
                className="rounded-xl border p-4 space-y-2"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={fa.tag ?? ''}
                    onChange={(e) =>
                      setFacultyAnnDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, tag: e.target.value } : x))
                      )
                    }
                    className="w-28 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={fa.title ?? ''}
                    onChange={(e) =>
                      setFacultyAnnDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setFacultyAnnDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={fa.body ?? ''}
                  onChange={(e) =>
                    setFacultyAnnDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, body: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>

          {/* Club Announcements */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Club & Event Announcements ({clubAnnDraft.length})
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setClubAnnDraft((prev) => [
                      {
                        id: `ca-${Date.now()}`,
                        type: 'EVENT',
                        club: 'MIT-ADT Tech',
                        date: 'Dec 2026',
                        title: 'New Event Announcement',
                        summary: 'Enter event summary...',
                        pinned: false,
                        linkLabel: 'Explore Clubs',
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Event</span>
                </button>
                <button
                  type="button"
                  onClick={() => runSave('clubAnnouncements', clubAnnDraft, 'Club Announcements')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Events</span>
                </button>
              </div>
            </div>

            {clubAnnDraft.map((ca, idx) => (
              <div
                key={ca.id}
                className="rounded-xl border p-4 space-y-2"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap gap-2">
                  <select
                    value={ca.type ?? 'EVENT'}
                    onChange={(e) =>
                      setClubAnnDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, type: e.target.value } : x))
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border font-mono text-xs"
                    style={inputStyle}
                  >
                    <option value="EVENT">EVENT</option>
                    <option value="CLUB">CLUB</option>
                  </select>
                  <input
                    type="text"
                    value={ca.club ?? ''}
                    onChange={(e) =>
                      setClubAnnDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, club: e.target.value } : x))
                      )
                    }
                    className="w-40 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={ca.title ?? ''}
                    onChange={(e) =>
                      setClubAnnDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setClubAnnDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={ca.summary ?? ''}
                  onChange={(e) =>
                    setClubAnnDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, summary: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SUBJECTS & SYLLABUS UNITS */}
      {activeTab === 'subjects' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              Subjects ({subjectsDraft.length}) & Units ({unitsDraft.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setSubjectsDraft((prev) => [
                    {
                      code: `CUSTOM-${prev.length + 1}`,
                      name: 'New Subject',
                      credits: 3,
                      type: 'Core',
                      semesters: [1],
                      branch: 'COMMON',
                      official_code: null,
                    },
                    ...prev,
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Subject</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await runSave('subjects', subjectsDraft, 'Subjects');
                  await runSave('subjectUnits', unitsDraft, 'Syllabus Units');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Subjects & Units</span>
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border"
            style={inputStyle}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              placeholder="Search subjects by code, title, or branch (showing top 40)…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredSubjects.map(({ item, idx }) => (
              <div
                key={`${item.code}-${idx}`}
                className="rounded-xl border p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <input
                  type="text"
                  value={item.code ?? ''}
                  onChange={(e) =>
                    setSubjectsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, code: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={item.name ?? ''}
                  onChange={(e) =>
                    setSubjectsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border text-xs font-medium outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={item.branch ?? ''}
                  onChange={(e) =>
                    setSubjectsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, branch: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={(item.semesters ?? []).join(',')}
                  onChange={(e) => {
                    const sems = e.target.value
                      .split(',')
                      .map((n) => Number(n.trim()))
                      .filter((n) => n >= 1 && n <= 8);
                    setSubjectsDraft((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, semesters: sems.length ? sems : [1] } : x
                      )
                    );
                  }}
                  placeholder="1,2"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="number"
                  value={item.credits ?? 3}
                  onChange={(e) =>
                    setSubjectsDraft((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, credits: Number(e.target.value) || 0 } : x
                      )
                    )
                  }
                  className="sm:col-span-1 px-2 py-1.5 rounded-lg border font-mono text-xs text-center outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setSubjectsDraft((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 p-1.5 text-rose-400 cursor-pointer justify-self-end"
                  aria-label={`Delete ${item.code}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
                SYLLABUS UNITS ({unitsDraft.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  setUnitsDraft((prev) => [
                    {
                      code: '23ASH1103',
                      unit_no: 1,
                      title: 'New Syllabus Unit',
                      topics: 'Topics covered in this module',
                      hours: 8,
                    },
                    ...prev,
                  ])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3 h-3" />
                <span>Add Unit</span>
              </button>
            </div>
            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {unitsDraft
                .filter(
                  (u) =>
                    !subjectSearch.trim() ||
                    (u.code ?? '').toLowerCase().includes(subjectSearch.trim().toLowerCase()) ||
                    (u.title ?? '').toLowerCase().includes(subjectSearch.trim().toLowerCase())
                )
                .slice(0, 30)
                .map((u, idx) => (
                  <div
                    key={`${u.code}-${u.unit_no}-${idx}`}
                    className="rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <input
                      type="text"
                      value={u.code ?? ''}
                      onChange={(e) =>
                        setUnitsDraft((prev) =>
                          prev.map((x) => (x === u ? { ...x, code: e.target.value } : x))
                        )
                      }
                      className="sm:col-span-2 px-2 py-1 rounded-lg border font-mono text-xs outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="number"
                      value={u.unit_no ?? 1}
                      onChange={(e) =>
                        setUnitsDraft((prev) =>
                          prev.map((x) =>
                            x === u ? { ...x, unit_no: Number(e.target.value) || 1 } : x
                          )
                        )
                      }
                      className="sm:col-span-1 px-2 py-1 rounded-lg border font-mono text-xs text-center outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={u.title ?? ''}
                      onChange={(e) =>
                        setUnitsDraft((prev) =>
                          prev.map((x) => (x === u ? { ...x, title: e.target.value } : x))
                        )
                      }
                      className="sm:col-span-3 px-2 py-1 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                    <input
                      type="text"
                      value={u.topics ?? ''}
                      onChange={(e) =>
                        setUnitsDraft((prev) =>
                          prev.map((x) => (x === u ? { ...x, topics: e.target.value || null } : x))
                        )
                      }
                      placeholder="Unit topics"
                      className="sm:col-span-5 px-2 py-1 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setUnitsDraft((prev) => prev.filter((x) => x !== u))}
                      className="sm:col-span-1 p-1 text-rose-400 cursor-pointer justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MATERIALS */}
      {activeTab === 'materials' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              Study Materials ({materialsDraft.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setMaterialsDraft((prev) => [
                    {
                      subject_code: '23ASH1103',
                      type: 'notes',
                      title: 'New Study Material',
                      drive_file_id: null,
                      drive_folder_id: null,
                      url: 'https://yournotes.odoo.com/',
                      seq: 1,
                    },
                    ...prev,
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Material</span>
              </button>
              <button
                type="button"
                onClick={() => runSave('materials', materialsDraft, 'Study Materials')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Materials</span>
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border"
            style={inputStyle}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={materialSearch}
              onChange={(e) => setMaterialSearch(e.target.value)}
              placeholder="Filter materials by subject code, title, or type (notes/pyq/summary)…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredMaterials.map(({ item, idx }) => (
              <div
                key={`${item.subject_code}-${idx}`}
                className="rounded-xl border p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <input
                  type="text"
                  value={item.subject_code ?? ''}
                  onChange={(e) =>
                    setMaterialsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, subject_code: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                  style={inputStyle}
                />
                <select
                  value={item.type ?? 'notes'}
                  onChange={(e) =>
                    setMaterialsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, type: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-2 px-2 py-1.5 rounded-lg border font-mono text-xs"
                  style={inputStyle}
                >
                  <option value="notes">notes</option>
                  <option value="pyq">pyq</option>
                  <option value="qbank">qbank</option>
                  <option value="lab">lab</option>
                  <option value="reference">reference</option>
                  <option value="summary">summary</option>
                  <option value="syllabus">syllabus</option>
                </select>
                <input
                  type="text"
                  value={item.title ?? ''}
                  onChange={(e) =>
                    setMaterialsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="url"
                  value={item.url ?? ''}
                  onChange={(e) =>
                    setMaterialsDraft((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, url: e.target.value || null } : x
                      )
                    )
                  }
                  placeholder="https://... or blank if Drive ID"
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setMaterialsDraft((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 p-1.5 text-rose-400 cursor-pointer justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: FACULTY */}
      {activeTab === 'faculty' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">
              Faculty Directory ({facultyDraft.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setFacultyDraft((prev) => [
                    {
                      name: 'Prof. New Faculty',
                      dept: 'SOC',
                      designation: 'Assistant Professor',
                      subject: 'Core Computing',
                      cabin: 'IT-401',
                      building: 'IT Building',
                      email: null,
                      phone: null,
                      irins_url: null,
                      schedule: null,
                    },
                    ...prev,
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Faculty</span>
              </button>
              <button
                type="button"
                onClick={() => runSave('faculty', facultyDraft, 'Faculty Directory')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Faculty</span>
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border"
            style={inputStyle}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={facultySearch}
              onChange={(e) => setFacultySearch(e.target.value)}
              placeholder="Search faculty by name, dept, or cabin…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredFaculty.map(({ item, idx }) => (
              <div
                key={`${item.name}-${idx}`}
                className="rounded-xl border p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <input
                  type="text"
                  value={item.name ?? ''}
                  onChange={(e) =>
                    setFacultyDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={item.dept ?? ''}
                  onChange={(e) =>
                    setFacultyDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, dept: e.target.value } : x))
                    )
                  }
                  placeholder="Dept"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={item.subject ?? ''}
                  onChange={(e) =>
                    setFacultyDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, subject: e.target.value || null } : x))
                    )
                  }
                  placeholder="Subject"
                  className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={item.cabin ?? ''}
                  onChange={(e) =>
                    setFacultyDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, cabin: e.target.value || null } : x))
                    )
                  }
                  placeholder="Cabin"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setFacultyDraft((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 p-1.5 text-rose-400 cursor-pointer justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: CLUBS */}
      {activeTab === 'clubs' && (
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">Clubs Directory ({clubsDraft.length})</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setClubsDraft((prev) => [
                    {
                      id: `club-${Date.now()}`,
                      name: 'New Campus Club',
                      category: 'Technical',
                      description: 'Student organization at MIT-ADT.',
                      president: 'Lead Name',
                      faculty_coordinator: null,
                      contact: null,
                      form_url: null,
                      is_recruiting: true,
                      logo_url: null,
                      instagram: null,
                    },
                    ...prev,
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Club</span>
              </button>
              <button
                type="button"
                onClick={() => runSave('clubs', clubsDraft, 'Clubs Directory')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Clubs</span>
              </button>
            </div>
          </div>

          <div
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border"
            style={inputStyle}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={clubSearch}
              onChange={(e) => setClubSearch(e.target.value)}
              placeholder="Search clubs…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredClubs.map(({ item, idx }) => (
              <div
                key={item.id}
                className="rounded-xl border p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    value={item.name ?? ''}
                    onChange={(e) =>
                      setClubsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={item.category ?? ''}
                    onChange={(e) =>
                      setClubsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, category: e.target.value || null } : x))
                      )
                    }
                    placeholder="Category"
                    className="w-32 px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(item.is_recruiting)}
                      onChange={(e) =>
                        setClubsDraft((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, is_recruiting: e.target.checked } : x
                          )
                        )
                      }
                    />
                    <span>Recruiting</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setClubsDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.description ?? ''}
                  onChange={(e) =>
                    setClubsDraft((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, description: e.target.value || null } : x
                      )
                    )
                  }
                  placeholder="Club description"
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: TIMETABLES & EXAMS */}
      {activeTab === 'schedules' && (
        <div className="space-y-6">
          {/* Exam Schedule */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Exam Schedule ({examsDraft.length} slots)
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setExamsDraft((prev) => [
                      {
                        course_code: '23ASH1103',
                        sem: 1,
                        exam_date: '2026-12-20',
                        start_time: '09:30',
                        end_time: '12:30',
                        kind: 'regular',
                      },
                      ...prev,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Exam Slot</span>
                </button>
                <button
                  type="button"
                  onClick={() => runSave('examSchedule', examsDraft, 'Exam Schedule')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Exam Schedule</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border" style={inputStyle}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={examSearch}
                onChange={(e) => setExamSearch(e.target.value)}
                placeholder="Search exam schedule by course code or date…"
                className="flex-1 bg-transparent text-xs outline-none"
              />
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {filteredExams.map(({ item, idx }) => (
                <div
                  key={`${item.course_code}-${idx}`}
                  className="rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  <input
                    type="text"
                    value={item.course_code ?? ''}
                    onChange={(e) =>
                      setExamsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, course_code: e.target.value } : x))
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1 rounded-lg border font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={item.sem ?? 1}
                    onChange={(e) =>
                      setExamsDraft((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, sem: Number(e.target.value) || 1 } : x
                        )
                      )
                    }
                    className="sm:col-span-1 px-2 py-1 rounded-lg border font-mono text-xs text-center outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={item.exam_date ?? ''}
                    onChange={(e) =>
                      setExamsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, exam_date: e.target.value } : x))
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1 rounded-lg border font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={item.start_time ?? ''}
                    onChange={(e) =>
                      setExamsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, start_time: e.target.value } : x))
                      )
                    }
                    className="sm:col-span-2 px-2 py-1 rounded-lg border font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                  <select
                    value={item.kind ?? 'regular'}
                    onChange={(e) =>
                      setExamsDraft((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, kind: e.target.value } : x))
                      )
                    }
                    className="sm:col-span-2 px-2 py-1 rounded-lg border text-xs"
                    style={inputStyle}
                  >
                    <option value="regular">regular</option>
                    <option value="makeup">makeup</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setExamsDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 p-1 text-rose-400 cursor-pointer justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Division Timetables */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Division Timetables ({timetablesDraft.length})
              </h2>
              <button
                type="button"
                onClick={() => runSave('timetables', timetablesDraft, 'Division Timetables')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Timetables</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border" style={inputStyle}>
              <Search className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={timetableSearch}
                onChange={(e) => setTimetableSearch(e.target.value)}
                placeholder="Find division (e.g. FY-SOC-1)…"
                className="flex-1 bg-transparent text-xs outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {filteredTimetables.map(({ item, idx }) => (
                <button
                  key={item.class_code}
                  type="button"
                  onClick={() => setSelectedTimetableIdx(idx)}
                  className="px-2.5 py-1 rounded-lg border font-mono text-[11px] cursor-pointer"
                  style={{
                    backgroundColor:
                      selectedTimetableIdx === idx ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor:
                      selectedTimetableIdx === idx
                        ? 'var(--accent-border)'
                        : 'var(--border-subtle)',
                    color:
                      selectedTimetableIdx === idx
                        ? 'var(--accent-primary)'
                        : 'var(--text-secondary)',
                  }}
                >
                  {item.class_code}
                </button>
              ))}
            </div>

            {activeTimetable && (
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                      DIVISION CODE
                    </label>
                    <input
                      type="text"
                      value={activeTimetable.class_code ?? ''}
                      onChange={(e) =>
                        setTimetablesDraft((prev) =>
                          prev.map((x, i) =>
                            i === selectedTimetableIdx ? { ...x, class_code: e.target.value } : x
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg border font-mono text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>
                      CLASS COORDINATOR
                    </label>
                    <input
                      type="text"
                      value={activeTimetable.teacher ?? ''}
                      onChange={(e) =>
                        setTimetablesDraft((prev) =>
                          prev.map((x, i) =>
                            i === selectedTimetableIdx
                              ? { ...x, teacher: e.target.value || null }
                              : x
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 9: CAMPUS INFO & QUICK LINKS */}
      {activeTab === 'campus' && (
        <div className="space-y-6">
          {/* Placements */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Placements Section</h2>
              <button
                type="button"
                onClick={() => runSave('placements', placementsDraft, 'Placements Info')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Placements</span>
              </button>
            </div>
            <input
              type="text"
              value={placementsDraft.headline ?? ''}
              onChange={(e) =>
                setPlacementsDraft({ ...placementsDraft, headline: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
              style={inputStyle}
            />
            <input
              type="text"
              value={(placementsDraft.recruiters ?? []).join(', ')}
              onChange={(e) =>
                setPlacementsDraft({
                  ...placementsDraft,
                  recruiters: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="Comma-separated recruiters"
              className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
              style={inputStyle}
            />
            <textarea
              rows={2}
              value={placementsDraft.incubation ?? ''}
              onChange={(e) =>
                setPlacementsDraft({ ...placementsDraft, incubation: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border text-xs outline-none"
              style={inputStyle}
            />
          </div>

          {/* Scholarships */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Scholarships ({scholarshipsDraft.length})
              </h2>
              <button
                type="button"
                onClick={() => runSave('scholarships', scholarshipsDraft, 'Scholarships')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Scholarships</span>
              </button>
            </div>
            {scholarshipsDraft.map((sc, idx) => (
              <div
                key={`${sc.badge}-${idx}`}
                className="rounded-xl border p-4 space-y-2"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <input
                  type="text"
                  value={sc.title ?? ''}
                  onChange={(e) =>
                    setScholarshipsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg border text-xs font-semibold outline-none"
                  style={inputStyle}
                />
                <textarea
                  rows={2}
                  value={sc.summary ?? ''}
                  onChange={(e) =>
                    setScholarshipsDraft((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, summary: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            ))}
          </div>

          {/* Hostel Fees */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Hostel Fees</h2>
              <button
                type="button"
                onClick={() => runSave('hostelFees', hostelDraft, 'Hostel Fees')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Hostel Fees</span>
              </button>
            </div>
            <div className="space-y-2">
              {hostelDraft.ay2025.map(([k, v], idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={k ?? ''}
                    onChange={(e) =>
                      setHostelDraft((prev) => ({
                        ...prev,
                        ay2025: prev.ay2025.map((row, i) =>
                          i === idx ? [e.target.value, row[1]] : row
                        ),
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={v ?? ''}
                    onChange={(e) =>
                      setHostelDraft((prev) => ({
                        ...prev,
                        ay2025: prev.ay2025.map((row, i) =>
                          i === idx ? [row[0], e.target.value] : row
                        ),
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Official Quick Links</h2>
              <button
                type="button"
                onClick={() => runSave('quickLinks', quickLinksDraft, 'Official Quick Links')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Quick Links</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['academics', 'campus'] as const).map((groupKey) => (
                <div key={groupKey} className="space-y-2">
                  <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                    {groupKey} Links
                  </p>
                  {quickLinksDraft[groupKey].map((lnk, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={lnk.label ?? ''}
                        onChange={(e) =>
                          setQuickLinksDraft((prev) => ({
                            ...prev,
                            [groupKey]: prev[groupKey].map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            ),
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg border text-xs outline-none"
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        value={lnk.url ?? ''}
                        onChange={(e) =>
                          setQuickLinksDraft((prev) => ({
                            ...prev,
                            [groupKey]: prev[groupKey].map((item, i) =>
                              i === idx ? { ...item, url: e.target.value } : item
                            ),
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg border font-mono text-xs outline-none"
                        style={inputStyle}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
