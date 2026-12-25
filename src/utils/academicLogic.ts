import type {
  AttendanceEntry,
  Club,
  FacultyMember,
  GradeCourse,
  Material,
  Subject,
  SubjectUnit,
  Timetable,
  URPortal,
} from '../types/academic';

export const GRADE_POINTS: Record<GradeCourse['grade'], number> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
};

export const TIME_SLOTS = ['08:45', '09:40', '10:50', '11:45', '12:45', '01:40', '02:35', '03:40'] as const;
export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export interface RoomMeta {
  room: string;
  block: string;
  floor: string;
}

export interface RoomAvailabilityResult {
  free: RoomMeta[];
  occupied: Array<RoomMeta & { occupiedBy: string; label: string }>;
  totalRooms: number;
}

export function classifyRoom(roomCode: string): RoomMeta {
  const clean = roomCode.trim().toUpperCase();
  const blockChar = clean[0];
  let block = 'Other Block';
  if (blockChar === 'J') block = 'J BLOCK';
  else if (blockChar === 'N') block = 'N BLOCK';
  else if (blockChar === 'S') block = 'S BLOCK';
  else if (blockChar === 'M') block = 'M BLOCK';

  const digitMatch = clean.match(/^[A-Z](\d)/);
  let floor = 'Ground floor';
  if (digitMatch) {
    const f = parseInt(digitMatch[1], 10);
    if (f === 0) floor = 'Ground floor';
    else if (f === 1) floor = '1st floor';
    else if (f === 2) floor = '2nd floor';
    else if (f === 3) floor = '3rd floor';
    else floor = `${f}th floor`;
  }
  return { room: clean, block, floor };
}

export function extractRoomsFromLabel(label: string): string[] {
  if (!label) return [];
  // Matches typical MIT-ADT SOC room codes like N004, S405, J601B, N118, S014, N612
  const matches = label.match(/\b[JNS]\d{3}[A-Z]?\b/g);
  return matches ? [...new Set(matches)] : [];
}

export function extractAllRooms(timetables: Timetable[]): RoomMeta[] {
  const roomSet = new Set<string>();
  for (const tt of timetables) {
    if (!tt.schedule) continue;
    for (const daySlots of Object.values(tt.schedule)) {
      if (!Array.isArray(daySlots)) continue;
      for (const slot of daySlots) {
        for (const r of extractRoomsFromLabel(slot.label)) {
          roomSet.add(r);
        }
      }
    }
  }
  return [...roomSet]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map(classifyRoom);
}

export function computeRoomAvailability(
  timetables: Timetable[],
  day: string,
  timeSlot: string
): RoomAvailabilityResult {
  const allRooms = extractAllRooms(timetables);
  const occupiedMap = new Map<string, { occupiedBy: string; label: string }>();

  for (const tt of timetables) {
    const daySlots = tt.schedule?.[day];
    if (!Array.isArray(daySlots)) continue;
    for (const slot of daySlots) {
      if (slot.time === timeSlot) {
        const rooms = extractRoomsFromLabel(slot.label);
        for (const r of rooms) {
          if (!occupiedMap.has(r)) {
            occupiedMap.set(r, { occupiedBy: tt.class_code, label: slot.label });
          }
        }
      }
    }
  }

  const free: RoomMeta[] = [];
  const occupied: Array<RoomMeta & { occupiedBy: string; label: string }> = [];

  for (const meta of allRooms) {
    const occ = occupiedMap.get(meta.room);
    if (occ) {
      occupied.push({ ...meta, ...occ });
    } else {
      free.push(meta);
    }
  }

  return {
    free,
    occupied,
    totalRooms: allRooms.length,
  };
}

export function calculateSGPA(courses: GradeCourse[]): {
  sgpa: number;
  totalCredits: number;
  earnedPoints: number;
} {
  let totalCredits = 0;
  let earnedPoints = 0;
  for (const c of courses) {
    const cr = Number(c.credits) || 0;
    if (cr <= 0) continue;
    totalCredits += cr;
    earnedPoints += cr * (GRADE_POINTS[c.grade] ?? 0);
  }
  const sgpa = totalCredits > 0 ? Math.round((earnedPoints / totalCredits) * 100) / 100 : 0;
  return { sgpa, totalCredits, earnedPoints };
}

export function calculateCumulativeCGPA(
  semesters: Array<{ credits: number; sgpa: number }>
): number {
  let totalCredits = 0;
  let weighted = 0;
  for (const s of semesters) {
    if (s.credits > 0 && s.sgpa >= 0) {
      totalCredits += s.credits;
      weighted += s.credits * s.sgpa;
    }
  }
  return totalCredits > 0 ? Math.round((weighted / totalCredits) * 100) / 100 : 0;
}

export function calculateAttendanceStats(entry: AttendanceEntry): {
  percentage: number;
  status: 'safe' | 'borderline' | 'shortage';
  canBunk: number;
  mustAttend: number;
} {
  const { attended, total, target } = entry;
  const pct = total > 0 ? (attended / total) * 100 : 100;
  const roundedPct = Math.round(pct * 10) / 10;
  const targetRatio = Math.min(Math.max(target, 1), 99) / 100;

  let canBunk = 0;
  let mustAttend = 0;

  if (total === 0) {
    return { percentage: 100, status: 'safe', canBunk: 0, mustAttend: 0 };
  }

  if (attended / total >= targetRatio) {
    canBunk = Math.max(0, Math.floor(attended / targetRatio - total));
  } else {
    mustAttend = Math.max(
      0,
      Math.ceil((targetRatio * total - attended) / (1 - targetRatio))
    );
  }

  const status: 'safe' | 'borderline' | 'shortage' =
    roundedPct >= target + 5 ? 'safe' : roundedPct >= target ? 'borderline' : 'shortage';

  return {
    percentage: roundedPct,
    status,
    canBunk,
    mustAttend,
  };
}

function parseSlotTimeMinutes(range: string): { start: number; end: number } | null {
  const parts = range.split('-');
  if (parts.length !== 2) return null;
  const toMins = (t: string) => {
    const [hStr, mStr] = t.trim().split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return NaN;
    // School day runs 08:00 to 17:00; 01:xx..05:xx are afternoon PM slots
    if (h >= 1 && h <= 6) h += 12;
    return h * 60 + m;
  };
  const start = toMins(parts[0]);
  const end = toMins(parts[1]);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return { start, end };
}

export function computeFacultyStatus(
  member: FacultyMember,
  day: string,
  currentMinutes: number
): { state: 'free' | 'busy' | 'done' | 'unscheduled'; label: string } {
  if (!member.schedule) {
    return { state: 'unscheduled', label: 'Schedule not listed' };
  }
  const daySlots = member.schedule[day];
  if (!daySlots || daySlots.length === 0) {
    return { state: 'free', label: 'No classes on ' + day };
  }

  const parsed = daySlots
    .map((raw) => ({ raw, range: parseSlotTimeMinutes(raw) }))
    .filter((x): x is { raw: string; range: { start: number; end: number } } => x.range !== null)
    .sort((a, b) => a.range.start - b.range.start);

  if (parsed.length === 0) {
    return { state: 'unscheduled', label: 'Schedule not listed' };
  }

  for (const slot of parsed) {
    if (currentMinutes >= slot.range.start && currentMinutes <= slot.range.end) {
      return { state: 'busy', label: `In class · ends ${slot.raw.split('-')[1]}` };
    }
  }

  const upcoming = parsed.find((s) => s.range.start > currentMinutes);
  if (upcoming) {
    return { state: 'free', label: `Free now · next ${upcoming.raw.split('-')[0]}` };
  }

  return { state: 'done', label: 'Done for today' };
}

export function formatMaterialUrl(mat: Material): string | null {
  if (mat.url) return mat.url;
  if (mat.drive_file_id) return `https://drive.google.com/file/d/${mat.drive_file_id}/view`;
  if (mat.drive_folder_id) return `https://drive.google.com/drive/folders/${mat.drive_folder_id}`;
  return null;
}

export function formatMaterialDownloadUrl(mat: Material): string | null {
  if (mat.drive_file_id) {
    return `https://drive.google.com/uc?export=download&id=${mat.drive_file_id}`;
  }
  return mat.url;
}

export interface SearchResults {
  subjects: Subject[];
  units: SubjectUnit[];
  materials: Material[];
  faculty: FacultyMember[];
  clubs: Club[];
  portals: URPortal[];
}

export function searchEverything(
  query: string,
  datasets: {
    subjects: Subject[];
    units: SubjectUnit[];
    materials: Material[];
    faculty: FacultyMember[];
    clubs: Club[];
    portals: URPortal[];
  }
): SearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { subjects: [], units: [], materials: [], faculty: [], clubs: [], portals: [] };
  }

  return {
    subjects: datasets.subjects
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.branch.toLowerCase().includes(q)
      )
      .slice(0, 8),
    units: datasets.units
      .filter(
        (u) =>
          u.title.toLowerCase().includes(q) ||
          (u.topics && u.topics.toLowerCase().includes(q)) ||
          u.code.toLowerCase().includes(q)
      )
      .slice(0, 6),
    materials: datasets.materials
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) || m.subject_code.toLowerCase().includes(q)
      )
      .slice(0, 8),
    faculty: datasets.faculty
      .filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          (f.subject && f.subject.toLowerCase().includes(q)) ||
          (f.cabin && f.cabin.toLowerCase().includes(q))
      )
      .slice(0, 6),
    clubs: datasets.clubs
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.category && c.category.toLowerCase().includes(q)) ||
          (c.description && c.description.toLowerCase().includes(q))
      )
      .slice(0, 6),
    portals: datasets.portals.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ),
  };
}
