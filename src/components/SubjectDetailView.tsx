import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FlaskConical,
  HelpCircle,
  ListChecks,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { formatMaterialDownloadUrl, formatMaterialUrl } from '../utils/academicLogic';
import type { Material } from '../types/academic';

interface SubjectDetailViewProps {
  subjectCode: string;
  onBack: () => void;
  bookmarks: string[];
  onToggleBookmark: (code: string) => void;
  onOpenFacultyDirectory: () => void;
}

const MATERIAL_TABS = [
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'pyq', label: 'PYQs', icon: BookOpen },
  { id: 'qbank', label: 'Question Bank', icon: HelpCircle },
  { id: 'lab', label: 'Lab Manual', icon: FlaskConical },
  { id: 'reference', label: 'References', icon: ListChecks },
  { id: 'summary', label: 'Summary', icon: Sparkles },
] as const;

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subjectCode,
  onBack,
  bookmarks,
  onToggleBookmark,
  onOpenFacultyDirectory,
}) => {
  const { content } = useContent();
  const { subjects: SUBJECTS, subjectUnits: SUBJECT_UNITS, materials: MATERIALS, faculty: FACULTY } = content;

  const subject = SUBJECTS.find((s) => s.code === subjectCode) || SUBJECTS[0];
  const allMats = useMemo(
    () => MATERIALS.filter((m) => m.subject_code === subject.code),
    [MATERIALS, subject.code]
  );

  const firstPopulatedTab =
    MATERIAL_TABS.find((t) => allMats.some((m) => m.type === t.id))?.id || 'notes';

  const [activeTab, setActiveTab] = useState<string>(firstPopulatedTab);
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);

  const units = useMemo(
    () => SUBJECT_UNITS.filter((u) => u.code === subject.code).sort((a, b) => a.unit_no - b.unit_no),
    [SUBJECT_UNITS, subject.code]
  );

  const taughtBy = useMemo(() => {
    const words = subject.name
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length >= 4 && !['with', 'part', 'computing', 'engineering'].includes(w));
    return FACULTY.filter((f) => {
      if (!f.subject) return false;
      const fs = f.subject.toLowerCase();
      return fs.includes(subject.name.toLowerCase()) || words.some((w) => fs.includes(w));
    }).slice(0, 8);
  }, [FACULTY, subject.name]);

  const tabMaterials = useMemo(
    () => allMats.filter((m) => m.type === activeTab).sort((a, b) => a.seq - b.seq),
    [allMats, activeTab]
  );

  const isBookmarked = bookmarks.includes(subject.code);

  const getEmbedUrl = (url: string): string | null => {
    if (url.includes('youtube.com/watch')) {
      const id = new URL(url).searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (url.includes('youtube.com/playlist')) {
      const list = new URL(url).searchParams.get('list');
      return list ? `https://www.youtube.com/embed/videoseries?list=${list}` : null;
    }
    if (url.includes('drive.google.com/file/d/')) {
      const match = url.match(/\/file\/d\/([^/]+)/);
      return match ? `https://drive.google.com/file/d/${match[1]}/preview` : null;
    }
    if (url.toLowerCase().endsWith('.pdf')) {
      return url;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div
        className="rounded-2xl border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Academics</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(subject.code)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: isBookmarked ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                borderColor: isBookmarked ? 'var(--accent-border)' : 'var(--border-subtle)',
                color: isBookmarked ? 'var(--accent-primary)' : 'var(--text-primary)',
              }}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs mb-1.5" style={{ color: 'var(--accent-primary)' }}>
              {subject.code} · {subject.type.toUpperCase()} · SEM {subject.semesters.join(', ')} ·{' '}
              {subject.branch === 'COMMON' ? 'First Year (Common)' : subject.branch}
            </p>
            <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight">
              {subject.name}
            </h1>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <div
              className="font-display text-2xl font-bold tabular-nums"
              style={{ color: 'var(--accent-primary)' }}
            >
              {subject.credits ?? 3}
            </div>
            <div className="font-mono text-[10px] tracking-widest" style={{ color: 'var(--text-muted)' }}>
              CREDITS
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Material Type Tabs */}
          <div className="flex flex-wrap gap-2">
            {MATERIAL_TABS.map((tab) => {
              const count = allMats.filter((m) => m.type === tab.id).length;
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Material List */}
          <div className="space-y-2.5">
            {tabMaterials.length === 0 ? (
              <div
                className="rounded-xl border p-8 text-center text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                No files indexed in this category yet. Check other material tabs or UR Notes / UR
                Seniors.
              </div>
            ) : (
              tabMaterials.map((mat, idx) => {
                const viewUrl = formatMaterialUrl(mat);
                const dlUrl = formatMaterialDownloadUrl(mat);
                return (
                  <div
                    key={`${mat.title}-${idx}`}
                    className="rounded-xl border p-4 flex items-center justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{mat.title}</p>
                        <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {mat.type.toUpperCase()} · UR INVERSE
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {viewUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewMaterial(mat)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      )}
                      {dlUrl && (
                        <a
                          href={dlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg border"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                          aria-label={`Download ${mat.title}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Syllabus Units if available */}
          {units.length > 0 && (
            <div
              className="rounded-xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <p
                className="font-mono text-[11px] tracking-[0.14em]"
                style={{ color: 'var(--text-muted)' }}
              >
                SYLLABUS UNITS ({units.length})
              </p>
              <div className="space-y-2.5">
                {units.map((u) => (
                  <div
                    key={u.unit_no}
                    className="rounded-lg border p-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span>
                        Unit {u.unit_no} — {u.title}
                      </span>
                      {u.hours && (
                        <span className="font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          {u.hours} hrs
                        </span>
                      )}
                    </div>
                    {u.topics && (
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {u.topics}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Subject Info & Taught By */}
        <div className="space-y-4">
          <div
            className="rounded-xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <p
              className="font-mono text-[10px] tracking-[0.16em]"
              style={{ color: 'var(--text-muted)' }}
            >
              SUBJECT INFO
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Credits</span>
                <span className="font-mono font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  {subject.credits ?? 3}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Type</span>
                <span className="font-medium">{subject.type}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Materials</span>
                <span className="font-mono tabular-nums">{allMats.length} files</span>
              </div>
            </div>
          </div>

          <div
            className="rounded-xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between">
              <p
                className="font-mono text-[10px] tracking-[0.16em]"
                style={{ color: 'var(--text-muted)' }}
              >
                TAUGHT BY
              </p>
              <button
                type="button"
                onClick={onOpenFacultyDirectory}
                className="text-[11px] cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                All Faculty →
              </button>
            </div>
            {taughtBy.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Browse the Faculty directory for division-specific instructors.
              </p>
            ) : (
              <div className="space-y-2">
                {taughtBy.map((f) => (
                  <div
                    key={f.name}
                    className="rounded-lg border p-2.5 flex items-center gap-2.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <User className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{f.name}</p>
                      <p className="font-mono text-[10px] truncate" style={{ color: 'var(--accent-primary)' }}>
                        {f.cabin || 'Cabin Pending'} {f.building ? `· ${f.building}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* In-App Material Preview Modal */}
      {previewMaterial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={previewMaterial.title}
        >
          <div
            className="w-full max-w-4xl h-[82vh] rounded-2xl border flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div
              className="px-5 py-3.5 border-b flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{previewMaterial.title}</p>
                <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {previewMaterial.subject_code} · {previewMaterial.type.toUpperCase()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {formatMaterialUrl(previewMaterial) && (
                  <a
                    href={formatMaterialUrl(previewMaterial)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span>Open in new tab</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewMaterial(null)}
                  className="p-1.5 rounded-lg cursor-pointer"
                  aria-label="Close material preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-black/40 flex items-center justify-center">
              {(() => {
                const rawUrl = formatMaterialUrl(previewMaterial);
                const embed = rawUrl ? getEmbedUrl(rawUrl) : null;
                if (embed) {
                  return (
                    <iframe
                      src={embed}
                      title={previewMaterial.title}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  );
                }
                return (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      External link preview: {rawUrl}
                    </p>
                    {rawUrl && (
                      <a
                        href={rawUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-fg)',
                        }}
                      >
                        <span>Launch Resource</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
