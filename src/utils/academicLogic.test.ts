import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceStats,
  calculateCumulativeCGPA,
  calculateSGPA,
  computeFacultyStatus,
  computeRoomAvailability,
  extractRoomsFromLabel,
  formatMaterialUrl,
  searchEverything,
} from './academicLogic';
import type { FacultyMember, Timetable } from '../types/academic';

test('calculateSGPA computes weighted 10-point grade average accurately', () => {
  const res = calculateSGPA([
    { id: '1', code: '23ASH1103', name: 'Maths I', credits: 3, grade: 'O' }, // 30
    { id: '2', code: '23CSE1102R', name: 'C Prog', credits: 2, grade: 'A+' }, // 18
    { id: '3', code: '23CSE1104', name: 'EEE', credits: 3, grade: 'A' }, // 24
  ]);
  assert.equal(res.totalCredits, 8);
  assert.equal(res.earnedPoints, 72);
  assert.equal(res.sgpa, 9);
});

test('calculateCumulativeCGPA combines multiple semesters proportionally', () => {
  const cgpa = calculateCumulativeCGPA([
    { credits: 20, sgpa: 8.5 },
    { credits: 22, sgpa: 9.0 },
  ]);
  // (170 + 198) / 42 = 368 / 42 = 8.7619 -> 8.76
  assert.equal(cgpa, 8.76);
});

test('calculateAttendanceStats computes safe bunks and required classes for 75% target', () => {
  const safe = calculateAttendanceStats({
    code: '23ASH1103',
    name: 'Maths I',
    attended: 18,
    total: 20,
    target: 75,
  });
  assert.equal(safe.percentage, 90);
  assert.equal(safe.status, 'safe');
  assert.equal(safe.canBunk, 4); // 18 / 24 = 0.75
  assert.equal(safe.mustAttend, 0);

  const shortage = calculateAttendanceStats({
    code: '23CSE1101',
    name: 'CT',
    attended: 10,
    total: 20,
    target: 75,
  });
  assert.equal(shortage.percentage, 50);
  assert.equal(shortage.status, 'shortage');
  assert.equal(shortage.canBunk, 0);
  assert.equal(shortage.mustAttend, 20); // (10+20)/(20+20) = 30/40 = 75%
});

test('extractRoomsFromLabel and computeRoomAvailability find free and occupied rooms', () => {
  assert.deepEqual(
    extractRoomsFromLabel('A:PL-I · VM · N011 / B:EEE · ND · S405 / C:EP · NY · N118'),
    ['N011', 'S405', 'N118']
  );

  const sampleTimetables: Timetable[] = [
    {
      class_code: 'FY-SOC-1',
      division: 1,
      teacher: 'Prof. A',
      schedule: {
        Mon: [
          { kind: 'lecture', time: '08:45', codes: ['C1'], label: 'MFC · N004' },
          { kind: 'lab', time: '10:50', codes: ['C2'], label: 'LAB · S405' },
        ],
      },
    },
  ];

  const at0845 = computeRoomAvailability(sampleTimetables, 'Mon', '08:45');
  assert.equal(at0845.totalRooms, 2);
  assert.equal(at0845.occupied.length, 1);
  assert.equal(at0845.occupied[0].room, 'N004');
  assert.equal(at0845.free.length, 1);
  assert.equal(at0845.free[0].room, 'S405');
});

test('computeFacultyStatus identifies busy, free, and done states correctly', () => {
  const member: FacultyMember = {
    name: 'Prof. Demo',
    dept: 'CSE',
    subject: 'DSA',
    cabin: 'N201',
    building: 'North',
    email: null,
    phone: null,
    designation: 'Assistant Professor',
    irins_url: null,
    schedule: {
      Mon: ['08:45-09:40', '01:40-02:35'],
    },
  };

  assert.equal(computeFacultyStatus(member, 'Mon', 9 * 60).state, 'busy');
  assert.equal(computeFacultyStatus(member, 'Mon', 11 * 60).state, 'free');
  assert.equal(computeFacultyStatus(member, 'Mon', 15 * 60).state, 'done');
});

test('formatMaterialUrl resolves direct url or google drive file id', () => {
  assert.equal(
    formatMaterialUrl({
      subject_code: 'X',
      type: 'notes',
      title: 'T',
      drive_file_id: 'abc123',
      drive_folder_id: null,
      url: null,
      seq: 1,
    }),
    'https://drive.google.com/file/d/abc123/view'
  );
});

test('searchEverything filters across subjects and multiverse portals', () => {
  const res = searchEverything('exchange', {
    subjects: [],
    units: [],
    materials: [],
    faculty: [],
    clubs: [],
    portals: [
      {
        id: 'ur-exchange',
        dimensionCode: 'DIM-05',
        name: 'UR Exchange',
        subtitle: 'Campus Marketplace',
        url: 'https://your-exchange.netlify.app/',
        category: 'Peer-to-Peer Commerce',
        accentColor: '#38bdf8',
        description: 'Campus marketplace',
        highlights: [],
      },
    ],
  });
  assert.equal(res.portals.length, 1);
  assert.equal(res.portals[0].name, 'UR Exchange');
});
