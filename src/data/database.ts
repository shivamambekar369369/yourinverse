import subjectsRaw from './subjects.json';
import subjectUnitsRaw from './subject_units.json';
import materialsRaw from './materials.json';
import facultyRaw from './faculty.json';
import clubsRaw from './clubs.json';
import timetablesRaw from './timetables.json';
import examScheduleRaw from './exam_schedule.json';
import broadcastsRaw from './broadcasts.json';
import type {
  Broadcast,
  Club,
  DimensionTheme,
  ExamScheduleItem,
  FacultyMember,
  HiddenBetaPortal,
  Material,
  Subject,
  SubjectUnit,
  Timetable,
  URPortal,
} from '../types/academic';

export const SUBJECTS: Subject[] = subjectsRaw as Subject[];
export const SUBJECT_UNITS: SubjectUnit[] = subjectUnitsRaw as SubjectUnit[];
export const MATERIALS: Material[] = materialsRaw as Material[];
export const FACULTY: FacultyMember[] = facultyRaw as FacultyMember[];
export const CLUBS: Club[] = clubsRaw as Club[];
export const TIMETABLES: Timetable[] = timetablesRaw as Timetable[];
export const EXAM_SCHEDULE: ExamScheduleItem[] = examScheduleRaw as ExamScheduleItem[];
export const BROADCASTS: Broadcast[] = broadcastsRaw as Broadcast[];

export const UR_MULTIVERSE_PORTALS: URPortal[] = [
  {
    id: 'ur-notes',
    dimensionCode: 'DIM-01',
    name: 'UR Notes',
    subtitle: 'FY CSE Notes',
    url: 'https://yournotes.odoo.com/',
    category: 'Study Materials',
    section: 'study',
    glowTheme: 'white',
    accentColor: '#ffffff',
    description:
      'First Year CSE notes, unit blueprints, student council resources, and study guides built for fast revision.',
    highlights: ['FY CSE Notes & PYQs', 'Unit Blueprints', 'Quiz & Study Plans'],
  },
  {
    id: 'ur-seniors',
    dimensionCode: 'DIM-02',
    name: 'UR Seniors',
    subtitle: 'SY CSE Notes',
    url: 'https://yourseniors.odoo.com/',
    category: 'Study Materials',
    section: 'study',
    glowTheme: 'blue',
    accentColor: '#38bdf8',
    description:
      'Second Year CSE notes and exam blueprints from seniors who decoded every paper — M.A.N.U strategies and junior mentorship.',
    highlights: ['SY CSE Notes & Blueprints', 'M.A.N.U Exam Strategies', 'Junior Space'],
  },
  {
    id: 'ur-supers',
    dimensionCode: 'DIM-03',
    name: 'UR Supers',
    subtitle: 'TY CSE & Specialization Notes',
    url: 'https://yoursupers.netlify.app/',
    category: 'Study Materials',
    section: 'study',
    glowTheme: 'babyPink',
    accentColor: '#f9a8d4',
    description:
      'Third Year CSE core and specialization tracks — AI/ML, Cyber Security, Cloud, Data Science, and semester-ready exam material.',
    highlights: ['TY CSE Core Notes', 'Specialization Tracks', 'Exam-Tested Guides'],
  },
  {
    id: 'ur-bionotes',
    dimensionCode: 'DIM-04',
    name: 'UR BioNotes',
    subtitle: 'SBSR Notes',
    url: 'https://ur-notes-bioengineering.vercel.app/',
    category: 'Study Materials',
    section: 'study',
    glowTheme: 'orange',
    accentColor: '#fb923c',
    description:
      'Dedicated School of Bioengineering Sciences & Research (SBSR) notes, lab manuals, and structured unit resources.',
    highlights: ['SBSR Subject Notes', 'Bioengineering Modules', 'Lab & Exam Archives'],
  },
  {
    id: 'ur-mentors',
    dimensionCode: 'DIM-05',
    name: 'UR Mentors',
    subtitle: 'Faculty Finder',
    url: 'https://your-mentors.netlify.app/',
    category: 'Campus Utilities',
    section: 'campus',
    glowTheme: 'blue',
    accentColor: '#38bdf8',
    description:
      'Instant faculty locator and mentor finder across campus cabins, departments, teaching schedules, and academic profiles.',
    highlights: ['Live Cabin Finder', 'Faculty Schedules', 'Department Directory'],
  },
  {
    id: 'ur-stuffs',
    dimensionCode: 'DIM-06',
    name: 'UR Stuffs',
    subtitle: 'Lost & Found',
    url: 'https://your-stuffs.netlify.app/',
    category: 'Campus Utilities',
    section: 'campus',
    glowTheme: 'purple',
    accentColor: '#c084fc',
    description:
      'Live campus lost and found board where students post misplaced ID cards, chargers, notebooks, and gadgets to reunite owners fast.',
    highlights: ['Live Lost & Found Board', 'Category Filtering', 'Instant Reunite Tracking'],
  },
  {
    id: 'ur-exchange',
    dimensionCode: 'DIM-07',
    name: 'UR Exchange',
    subtitle: 'Online Campus Marketplace',
    url: 'https://your-exchange.netlify.app/',
    category: 'Campus Utilities',
    section: 'campus',
    glowTheme: 'yellow',
    accentColor: '#facc15',
    description:
      'Student-only online campus marketplace to buy, sell, lend, or pass on textbooks, lab coats, calculators, cycles, and hostel gear.',
    highlights: ['Textbooks & Lab Gear', 'Hostel Gear & Cycles', 'Direct Student Exchange'],
  },
  {
    id: 'ur-opinions',
    dimensionCode: 'DIM-08',
    name: 'UR Opinions',
    subtitle: 'Grievance Portal',
    url: 'https://your-opinions.netlify.app/',
    category: 'Community & Campus',
    section: 'community',
    glowTheme: 'beige',
    accentColor: '#e6d5b8',
    description:
      'Private anonymous student grievance and opinion portal where real campus issues surface transparently through community consensus.',
    highlights: ['Anonymous Grievance Box', 'Urgency & Category Tags', 'Community Issue Ranking'],
  },
];

export const HIDDEN_BETA_PORTALS: HiddenBetaPortal[] = [
  {
    id: 'ur-clubs',
    code: 'BETA-01',
    name: 'UR Clubs',
    subtitle: 'Campus Clubs & Chapters (Beta)',
    url: 'https://your-clubs.netlify.app/',
    glowTheme: 'green',
    accentColor: '#34d399',
    description:
      'Beta student clubs directory, tech chapters, recruitment boards, and campus crew listings.',
    betaNotice:
      'UR Clubs is currently in BETA VERSION and under active development. Some pages or club feeds may still be incomplete, though you can jump in and preview it now.',
    highlights: ['Club Directory Preview', 'Recruitment Radar', 'BETA Build'],
  },
  {
    id: 'ur-tools',
    code: 'BETA-02',
    name: 'UR Tools',
    subtitle: 'Student Utilities & Calculators (Beta)',
    url: 'https://your-tool.netlify.app/',
    glowTheme: 'red',
    accentColor: '#ef4444',
    description:
      'Beta suite of student GPA calculators, attendance helpers, study timers, and everyday campus utilities.',
    betaNotice:
      'UR Tools is currently in BETA VERSION and still being completed. Core utilities are live for testing, and additional tools are still rolling out.',
    highlights: ['GPA & Attendance Tools', 'Study Utilities', 'BETA Build'],
  },
];

export const UPCOMING_PROJECTS = [
  {
    id: 'ur-place',
    name: 'UR PLACE',
    tagline: 'Student Housing & Hostel Discovery',
    description:
      'Operating under The GRID for student housing — verified roommates, PGs, shared flats, and campus-side hostels with exclusive student offers.',
    glowTheme: 'red' as const,
    accentColor: '#f87171',
    eta: 'Coming Soon',
  },
  {
    id: 'ur-treat',
    name: 'UR TREAT',
    tagline: 'Campus Food Services & Student Offers',
    description:
      'Operating under The GRID for student food services — daily mess menus, nearby cafes, and exclusive campus dining offers.',
    glowTheme: 'orange' as const,
    accentColor: '#fb923c',
    eta: 'Coming Soon',
  },
  {
    id: 'ur-crush',
    name: 'UR CRUSH',
    tagline: 'Campus Confessions & Sparks',
    description: 'Anonymous campus shoutouts, mutual sparks, and fest matchboards for students.',
    glowTheme: 'crimsonPink' as const,
    accentColor: '#f43f8e',
    eta: 'Forming',
  },
  {
    id: 'ur-invictaa',
    name: 'UR INVICTAA',
    tagline: 'Placements, Internships & Alumni Connections',
    description:
      'Dedicated campus placement hub connecting students with recruiter drives, interview prep tracks, and alumni mentorship.',
    glowTheme: 'cyan' as const,
    accentColor: '#22d3ee',
    eta: 'Coming Soon',
  },
  {
    id: 'ur-love',
    name: 'UR LOVE',
    tagline: 'Custom HTML Pages & Mini-Games for Loved Ones',
    description:
      'Make personalized HTML websites and interactive mini-games for your loved ones — heartfelt apologies, birthday surprises, or random love things.',
    glowTheme: 'pink' as const,
    accentColor: '#f472b6',
    eta: 'Incoming',
  },
  {
    id: 'ur-map',
    name: 'UR MAP',
    tagline: 'An interactive 3D campus navigation system',
    description:
      'An interactive 3D campus navigation system. Find classrooms and laboratories.',
    glowTheme: 'green' as const,
    accentColor: '#34d399',
    eta: 'Coming Soon',
  },
];

export const GRID_EMPIRES: import('../types/academic').GridEmpire[] = [
  {
    id: 'empire-eclipse',
    name: 'ECLIPSE',
    role: 'Gaming Community',
    description:
      'Esports squads, campus gaming tournaments, LAN sessions, and creator communities powered by The GRID.',
    glowTheme: 'purple',
    accentColor: '#c084fc',
  },
  {
    id: 'empire-tech-association',
    name: 'Tech Association',
    role: 'Tech Company & Supplier',
    description:
      'Software engineering studio, hardware & tech supply partner, campus builds, and technical infrastructure support.',
    glowTheme: 'cyan',
    accentColor: '#22d3ee',
  },
  {
    id: 'empire-the-elites',
    name: 'The Elites',
    role: 'Fashion Society',
    description:
      'Campus fashion society uniting style direction, editorial shoots, runway showcases, and student apparel culture.',
    glowTheme: 'pink',
    accentColor: '#f472b6',
  },
  {
    id: 'empire-agenctor',
    name: 'Agenctor',
    role: 'Social Media & Marketing Agency',
    description:
      'Digital growth engine specializing in social media strategy, brand storytelling, campaign production, and creator marketing.',
    glowTheme: 'orange',
    accentColor: '#fb923c',
  },
  {
    id: 'empire-design-company',
    name: 'Design Company',
    role: 'Design Knowledge, Art, Marketplace & Services',
    description:
      'Creative hub for design education, art showcases, a curated creative marketplace, and full-service designing and art commissions.',
    glowTheme: 'yellow',
    accentColor: '#facc15',
  },
];

export const SEMESTER_DIMENSIONS = [
  { sem: 1, code: 'S1', name: 'Origin Core', focus: 'Foundations · C, Python & Discrete Math', x: 640, y: 185 },
  { sem: 2, code: 'S2', name: 'Logic Gate', focus: 'Digital Logic, Data Structures & Applied Sciences', x: 795, y: 155 },
  { sem: 3, code: 'S3', name: 'Systems Orbit', focus: 'COA, DBMS, Microprocessors & Economics', x: 725, y: 88 },
  { sem: 4, code: 'S4', name: 'Kernel Drift', focus: 'OS, Computer Networks & Algorithm Design', x: 565, y: 148 },
  { sem: 5, code: 'S5', name: 'Neural Rift', focus: 'Machine Learning, Software Engg & Electives', x: 430, y: 120 },
  { sem: 6, code: 'S6', name: 'Cloud Horizon', focus: 'Distributed Systems, Security & Specializations', x: 320, y: 82 },
  { sem: 7, code: 'S7', name: 'Scale Nexus', focus: 'Big Data, Capstone I & Industry Tracks', x: 295, y: 142 },
  { sem: 8, code: 'S8', name: 'Apex Prime', focus: 'Major Project, Internship & Graduation', x: 175, y: 78 },
];

export const DIMENSION_THEMES: DimensionTheme[] = [
  { id: 'obsidian-black', name: 'Obsidian Void', tagline: 'Pure pitch-black glowing multiverse', mode: 'night', swatch: '#ffffff' },
  { id: 'obsidian-gold', name: 'Obsidian Gold', tagline: 'Solar gold on void black', mode: 'night', swatch: '#f5b731' },
  { id: 'multiverse-violet', name: 'Multiverse Blue', tagline: 'Electric blue core', mode: 'night', swatch: '#38bdf8' },
  { id: 'quantum-emerald', name: 'Quantum Green', tagline: 'Emerald matrix glow', mode: 'night', swatch: '#34d399' },
  { id: 'crimson-rift', name: 'Crimson Red', tagline: 'Ruby flare glow', mode: 'night', swatch: '#f87171' },
  { id: 'sakura-pulse', name: 'Sakura Pink', tagline: 'Neon rose glow', mode: 'night', swatch: '#f472b6' },
  { id: 'deep-abyss', name: 'Deep Abyss', tagline: 'Trench cyan', mode: 'night', swatch: '#60a5fa' },
  { id: 'daybreak', name: 'Daybreak', tagline: 'Daylight, warm', mode: 'daylight', swatch: '#c27803' },
  { id: 'parchment', name: 'Parchment', tagline: 'Daylight, paper', mode: 'daylight', swatch: '#9a5b13' },
  { id: 'meadow', name: 'Meadow', tagline: 'Daylight, green', mode: 'daylight', swatch: '#059669' },
  { id: 'orchid', name: 'Orchid', tagline: 'Daylight, violet', mode: 'daylight', swatch: '#7c3aed' },
  { id: 'horizon', name: 'Horizon', tagline: 'Daylight, blue', mode: 'daylight', swatch: '#0284c7' },
  { id: 'terracotta', name: 'Terracotta', tagline: 'Daylight, clay', mode: 'daylight', swatch: '#c2410c' },
];

export const CLUB_ANNOUNCEMENTS = [
  {
    id: 'ca-1',
    type: 'EVENT',
    club: 'Ted-X',
    date: 'Nov 26',
    title: 'TEDxMITADT — "Locking In"',
    summary: 'Held 13 August 2025 at the Urmila Tai Karad Auditorium, MIT ADT University, Loni Kalbhor.',
    pinned: true,
    linkLabel: 'TEDx event listing',
  },
  {
    id: 'ca-2',
    type: 'CLUB',
    club: 'IEEE MIT-ADTU Student Branch',
    date: 'Nov 26',
    title: 'IEEE Affordable Healthcare Lab inaugurated',
    summary: 'Inaugurated 24 July 2023, with representatives from IEEE Pune Section, EMBS Pune Section, and BITS Pilani Goa in attendance.',
    pinned: false,
    linkLabel: 'IEEE MIT-ADTU',
  },
  {
    id: 'ca-3',
    type: 'CLUB',
    club: 'IEEE MIT-ADTU Student Branch',
    date: 'Nov 26',
    title: 'Executive committee handover ceremony',
    summary: 'The outgoing executive committee handed over to the incoming team on 22 January 2025.',
    pinned: false,
    linkLabel: 'IEEE MIT-ADTU',
  },
  {
    id: 'ca-4',
    type: 'EVENT',
    club: 'ACM-W & Coding Communities',
    date: 'Nov 24',
    title: 'Annual Tech Association & Hackathon Kickoff',
    summary: 'Open workshops across Web Development, AI/ML, Systems, and Competitive Programming across SOC labs.',
    pinned: false,
    linkLabel: 'Explore Clubs',
  },
  {
    id: 'ca-5',
    type: 'CLUB',
    club: 'UR Multiverse Creators',
    date: 'Dec 02',
    title: 'UR Notes, UR Seniors & UR Exchange unified in UR INVERSE',
    summary: 'All five UR student ecosystem platforms now link directly from the Multiverse Nexus.',
    pinned: false,
    linkLabel: 'Open UR Multiverse',
  },
];

export const FACULTY_ANNOUNCEMENTS = [
  {
    id: 'fa-1',
    tag: 'ACADEMICS',
    division: 'All Semesters',
    date: 'Dec 2026',
    title: 'End-Semester & Makeup Examination Schedule Published',
    body: 'All 220 course examination slots for Semesters 3 through 7 are live in Exam Countdown. Verify your course code and reporting slot.',
    author: 'School of Computing Examination Cell',
    pinned: true,
  },
  {
    id: 'fa-2',
    tag: 'CURRICULUM',
    division: 'FY · SY · TY',
    date: 'Dec 2026',
    title: 'Exam-Tested Summaries & Predicted Papers Updated',
    body: '76 exam-tested summaries across Core CSE, IT, AI & Analytics, Cloud Computing, and First Year subjects are now available under Summaries.',
    author: 'UR INVERSE Academic Curators',
    pinned: false,
  },
  {
    id: 'fa-3',
    tag: 'TIMETABLE',
    division: '97 Divisions',
    date: 'Nov 2026',
    title: 'Division Timetables & Live Free Rooms Synced',
    body: 'All 97 department timetables across FY, SY, TY, and LY divisions are loaded. Free Rooms calculates vacant classrooms across J, N, and S blocks.',
    author: 'Department Schedule Desk',
    pinned: false,
  },
  {
    id: 'fa-4',
    tag: 'MULTIVERSE',
    division: 'Campus-wide',
    date: 'Dec 2026',
    title: 'UR Multiverse Portal Live — 5 Connected Student Platforms',
    body: 'Jump seamlessly between UR Notes, UR Seniors, UR Stuffs (Lost & Found), UR Opinions, and UR Exchange directly from the sidebar.',
    author: 'UR INVERSE Core Team',
    pinned: false,
  },
];

export const SCHOLARSHIP_ITEMS = [
  {
    title: 'Maharashtra EWS Concession (50% Total Fees)',
    badge: 'MAHARASHTRA EWS',
    summary:
      'Government of Maharashtra GR Misc-2022/pk.91/vishi-4 (22 June 2023). Given to the top 10% of admitted students by merit in each programme, regardless of caste or category, and held for the whole degree.',
    details: [
      ['Family income ceiling', 'Under ₹8,00,000 a year'],
      ['Domicile', 'Maharashtra'],
      ['How the 10% is split', 'Half from JEE list, half from MHT-CET'],
      ['When you apply', 'At admission, in the prescribed format'],
    ],
    docs: [
      'Income certificate from the Tahasildar (reserved category)',
      'EWS certificate from the Tahasildar (non-reserved category)',
      'Form 16 if anyone in the family is in service',
      'Income tax and GST filings if the family runs a business',
      '7/12 and 8-A extracts if the family owns land',
      'Bank certificate or statement and ITR if anyone is retired',
    ],
  },
  {
    title: 'Central Government & National Scholarship Portal Schemes',
    badge: 'CENTRAL SCHEMES',
    summary:
      'National Scholarship Portal (NSP) and MahaDBT schemes open annually for eligible undergraduate engineering and computing students.',
    details: [
      ['Students with disabilities', 'Post-matric scholarship & top-class education scholarships'],
      ['Minority affairs', 'Post-matric & merit-cum-means for professional/technical courses'],
      ['SC / ST / OBC students', 'Central Sector & Post-Matric scholarship programmes via MahaDBT / NSP'],
      ['Verification office', 'MIT-ADT Registrar Office & School of Computing Student Desk'],
    ],
    docs: [
      'Aadhaar-linked bank passbook & Bonafide certificate',
      'Previous semester mark sheets & fee receipt',
      'Valid caste / non-creamy layer / income certificate',
    ],
  },
];

export const HOSTEL_FEES = {
  ay2025: [
    ['In-campus hostels (boys / girls)', '₹1,65,000'],
    ['Out-campus hostels (boys / girls)', '₹1,65,000'],
    ['Sangeet Kala Academy students', '₹1,07,500'],
  ],
  iod: [
    ['Hostel charges', '₹1,01,000 · ₹50,500 a semester'],
    ['Mess charges', '₹98,000 · ₹49,000 a semester'],
    ['Laundry charges', '₹13,000 · ₹6,500 a semester'],
    ['Total', '₹2,12,000 · ₹1,06,000 a semester'],
  ],
  cancellation: [
    ['15+ days before reporting', 'Everything except ₹5,000 processing fee'],
    ['Under 15 days before reporting', '90% refund'],
    ['Up to 15 days after reporting', '80% refund'],
    ['16–30 days after reporting', '70% refund'],
    ['31–60 days after reporting', '50% refund'],
    ['After 60 days', 'No refund'],
  ],
};

export const PLACEMENT_INFO = {
  headline: '1,200+ offers made in a placement season',
  recruiters: [
    'Microsoft',
    'Google',
    'Amazon',
    'Apple',
    'IBM',
    'Cognizant',
    'Honeywell',
    'Tata Motors',
    'Mercedes-Benz',
    'L&T',
    'HAL',
    'Shapoorji Pallonji',
  ],
  prepChecklist: [
    'Aptitude and reasoning — the first cut at most companies.',
    'Data structures and algorithms — full DSA notes and 11 past papers are inside Academics.',
    'DBMS, Operating Systems and Computer Networks — the three subjects interviewers return to.',
    'One project you can defend line by line, and a crisp one-page CV.',
    'Mock interviews with peers beat another passive hour of theory.',
  ],
  incubation:
    'The Atal Incubation Centre (AIC-MITADTU) and the campus Makerspace are NITI Aayog funded and back student startups from B.Tech, B.Des and MBA.',
};

export const OFFICIAL_QUICK_LINKS = {
  academics: [
    { label: 'Student Portal (ERP)', url: 'https://mitadt.erpx.in/', note: 'Attendance, timetable & notices' },
    { label: 'Exam Results', url: 'https://mituniversity.ac.in/', note: 'Semester grade cards' },
    { label: 'Exam Schedules', url: 'https://mituniversity.ac.in/', note: 'Official exam timetables' },
    { label: 'Question Papers', url: 'https://yournotes.odoo.com/', note: 'PYQs inside UR Notes' },
    { label: 'Exam Circulars', url: 'https://mituniversity.ac.in/', note: 'Examination cell updates' },
  ],
  campus: [
    { label: 'Student Email', url: 'https://mail.google.com/', note: 'MIT-ADT Workspace mail' },
    { label: 'Fees & Payments', url: 'https://mituniversity.ac.in/', note: 'Online fee portal' },
    { label: 'Library — Knowledge Resource Centre', url: 'https://mituniversity.ac.in/', note: 'Digital journals & e-books' },
    { label: 'University Login', url: 'https://mituniversity.ac.in/', note: 'MIT-ADT University portal' },
    { label: 'TCS iON — Course Registration', url: 'https://www.tcsion.com/', note: 'Electives & registration' },
  ],
};
