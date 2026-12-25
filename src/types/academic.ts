export type MaterialType =
  | 'notes'
  | 'pyq'
  | 'qbank'
  | 'lab'
  | 'reference'
  | 'summary'
  | 'syllabus';

export interface Subject {
  code: string;
  name: string;
  credits: number | null;
  type: string;
  semesters: number[];
  branch: string;
  official_code: string | null;
}

export interface SubjectUnit {
  code: string;
  unit_no: number;
  title: string;
  topics: string | null;
  hours: number | null;
}

export interface Material {
  subject_code: string;
  type: MaterialType | string;
  title: string;
  drive_file_id: string | null;
  drive_folder_id: string | null;
  url: string | null;
  seq: number;
}

export interface FacultyMember {
  name: string;
  dept: string;
  subject: string | null;
  cabin: string | null;
  building: string | null;
  email: string | null;
  phone: string | null;
  designation: string | null;
  irins_url: string | null;
  schedule: Record<string, string[]> | null;
}

export interface Club {
  id: string;
  name: string;
  description: string | null;
  president: string | null;
  faculty_coordinator: string | null;
  contact: string | null;
  category: string | null;
  form_url: string | null;
  is_recruiting: boolean;
  logo_url: string | null;
  instagram: string | null;
}

export interface TimetableSlot {
  kind: 'lecture' | 'lab' | string;
  time: string;
  codes: string[];
  label: string;
  split?: string;
}

export interface Timetable {
  class_code: string;
  division: number | null;
  teacher: string | null;
  schedule: Record<string, TimetableSlot[]>;
}

export interface ExamScheduleItem {
  course_code: string;
  sem: number;
  exam_date: string;
  start_time: string;
  end_time: string;
  kind: 'regular' | 'makeup' | string;
}

export interface Broadcast {
  id: string;
  kind: string;
  version: string | null;
  title: string;
  body: string;
  pinned: boolean;
  author_name: string;
  created_at: string;
}

export type PortalSection = 'study' | 'campus' | 'community';
export type GlowColor =
  | 'white'
  | 'blue'
  | 'babyPink'
  | 'orange'
  | 'purple'
  | 'green'
  | 'yellow'
  | 'beige'
  | 'red'
  | 'crimsonPink'
  | 'cyan'
  | 'pink';

export interface URPortal {
  id: string;
  dimensionCode: string;
  name: string;
  subtitle: string;
  url: string;
  category: string;
  section?: PortalSection;
  glowTheme?: GlowColor;
  accentColor: string;
  description: string;
  highlights: string[];
}

export interface UpcomingProject {
  id: string;
  name: string;
  tagline: string;
  description: string;
  glowTheme: GlowColor;
  accentColor: string;
  eta: string;
}

export interface HiddenBetaPortal {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  url: string;
  glowTheme: GlowColor;
  accentColor: string;
  description: string;
  betaNotice: string;
  highlights: string[];
}

export interface GridEmpire {
  id: string;
  name: string;
  role: string;
  description: string;
  glowTheme: GlowColor;
  accentColor: string;
}

export interface DimensionTheme {
  id: string;
  name: string;
  tagline: string;
  mode: 'night' | 'daylight';
  swatch: string;
}

export type UniverseThemeCategory = 'music' | 'tech' | 'pop-gaming' | 'holiday';

export interface UniverseThemeMeta {
  id: string;
  name: string;
  tagline: string;
  category: UniverseThemeCategory;
  mode: 'night' | 'daylight';
  swatch: string;
  secondarySwatch: string;
  interactionHint: string;
  previewImage?: string;
}

export interface GradeCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  grade: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'P' | 'F';
}

export interface AttendanceEntry {
  code: string;
  name: string;
  attended: number;
  total: number;
  target: number;
}

export interface CustomExamItem {
  id: string;
  title: string;
  code: string;
  date: string;
  time: string;
}

export interface SiteSettings {
  brandPrefix: string;
  brandAccent: string;
  portalSubtitle: string;
  heroEyebrow: string;
  heroSubtitle: string;
  multiverseHeading: string;
  driveBannerTitle: string;
  whatsappUrl: string;
  aboutStory: string;
}

export interface ClubAnnouncementItem {
  id: string;
  type: 'CLUB' | 'EVENT' | string;
  club: string;
  date: string;
  title: string;
  summary: string;
  pinned: boolean;
  linkLabel: string;
}

export interface FacultyAnnouncementItem {
  id: string;
  tag: string;
  division: string;
  date: string;
  title: string;
  body: string;
  author: string;
  pinned: boolean;
}

export interface ScholarshipItem {
  title: string;
  badge: string;
  summary: string;
  details: [string, string][];
  docs: string[];
}

export interface HostelFeesData {
  ay2025: [string, string][];
  iod: [string, string][];
  cancellation: [string, string][];
}

export interface PlacementInfoData {
  headline: string;
  recruiters: string[];
  prepChecklist: string[];
  incubation: string;
}

export interface QuickLinkItem {
  label: string;
  url: string;
  note: string;
  internal?: string;
}

export interface OfficialQuickLinksData {
  academics: QuickLinkItem[];
  campus: QuickLinkItem[];
}

export interface CmsContent {
  siteSettings: SiteSettings;
  urPortals: URPortal[];
  upcomingProjects: UpcomingProject[];
  subjects: Subject[];
  subjectUnits: SubjectUnit[];
  materials: Material[];
  faculty: FacultyMember[];
  clubs: Club[];
  timetables: Timetable[];
  examSchedule: ExamScheduleItem[];
  broadcasts: Broadcast[];
  facultyAnnouncements: FacultyAnnouncementItem[];
  clubAnnouncements: ClubAnnouncementItem[];
  scholarships: ScholarshipItem[];
  hostelFees: HostelFeesData;
  placements: PlacementInfoData;
  quickLinks: OfficialQuickLinksData;
}

export type CmsSectionKey = keyof CmsContent;
export type CmsOverrides = Partial<CmsContent>;

export type ViewId = 'home' | 'multiverse' | 'about' | 'universe-themes' | 'admin';
