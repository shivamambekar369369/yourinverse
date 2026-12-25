import React, { useMemo, useState } from 'react';
import { Calendar, DoorOpen, Search, User } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import {
  DAYS_OF_WEEK,
  TIME_SLOTS,
  computeRoomAvailability,
} from '../utils/academicLogic';

interface TimetableViewProps {
  selectedDivision: string;
  onChangeDivision: (code: string) => void;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  selectedDivision,
  onChangeDivision,
}) => {
  const { content } = useContent();
  const TIMETABLES = content.timetables;
  const [search, setSearch] = useState('');
  const activeTimetable =
    TIMETABLES.find((t) => t.class_code === selectedDivision) || TIMETABLES[0];

  const matchingDivisions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TIMETABLES.filter(
      (t) =>
        !q ||
        t.class_code.toLowerCase().includes(q) ||
        (t.teacher && t.teacher.toLowerCase().includes(q))
    );
  }, [TIMETABLES, search]);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].filter(
    (d) => activeTimetable.schedule?.[d]?.length
  );

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-mono text-[11px] tracking-[0.18em] mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          YOUR WEEK
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Timetable</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Classes, times, labs, and rooms — straight from all {TIMETABLES.length} department schedules.
        </p>
      </div>

      {/* Division Selector */}
      <div
        className="rounded-xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1">
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter divisions (e.g. FY-SOC-1, SY-CSE, LY-AIA)…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>
          {activeTimetable.teacher && (
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--accent-primary)' }}>
              <User className="w-3.5 h-3.5" />
              <span>Class Coordinator: {activeTimetable.teacher}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-1">
          {matchingDivisions.map((t) => {
            const active = t.class_code === activeTimetable.class_code;
            return (
              <button
                key={t.class_code}
                type="button"
                onClick={() => onChangeDivision(t.class_code)}
                className="px-2.5 py-1 rounded-lg border font-mono text-[11px] cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {t.class_code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {days.map((day) => {
          const slots = activeTimetable.schedule[day] || [];
          return (
            <div
              key={day}
              className="rounded-xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <h2 className="font-display text-base font-bold">{day}</h2>
                </div>
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {slots.length} sessions
                </span>
              </div>

              <div className="space-y-2">
                {slots.map((slot, idx) => (
                  <div
                    key={`${day}-${slot.time}-${idx}`}
                    className="rounded-lg border p-3 space-y-1"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                        {slot.time}
                      </span>
                      <span className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                        {slot.kind} {slot.split ? `· ${slot.split}` : ''}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {slot.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FreeRoomsView: React.FC = () => {
  const { content } = useContent();
  const TIMETABLES = content.timetables;
  const [selectedDay, setSelectedDay] = useState<string>('Mon');
  const [selectedTime, setSelectedTime] = useState<string>('11:45');
  const [viewTab, setViewTab] = useState<'free' | 'occupied'>('free');

  const availability = useMemo(
    () => computeRoomAvailability(TIMETABLES, selectedDay, selectedTime),
    [TIMETABLES, selectedDay, selectedTime]
  );

  const groupedFree = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const r of availability.free) {
      const key = `${r.block} · ${r.floor}`;
      const arr = map.get(key) || [];
      arr.push(r.room);
      map.set(key, arr);
    }
    return [...map.entries()];
  }, [availability.free]);

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-mono text-[11px] tracking-[0.18em] mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          FIND A SEAT
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Free Rooms</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Every room the School of Computing isn't using, computed live across all{' '}
          {TIMETABLES.length} class timetables.
        </p>
      </div>

      {/* Day & Slot Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {DAYS_OF_WEEK.map((d) => {
            const active = selectedDay === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className="px-3.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {d}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((t) => {
            const active = selectedTime === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedTime(t)}
                className="px-3 py-1.5 rounded-lg border font-mono text-xs cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tabular-nums">
              {availability.free.length}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              of {availability.totalRooms} rooms · no SOC class
            </span>
          </div>
          <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {selectedDay} · {selectedTime}
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border p-1 gap-1"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setViewTab('free')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer tabular-nums"
            style={{
              backgroundColor: viewTab === 'free' ? 'var(--accent-soft)' : 'transparent',
              color: viewTab === 'free' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            Free · {availability.free.length}
          </button>
          <button
            type="button"
            onClick={() => setViewTab('occupied')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer tabular-nums"
            style={{
              backgroundColor: viewTab === 'occupied' ? 'var(--accent-soft)' : 'transparent',
              color: viewTab === 'occupied' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            In use · {availability.occupied.length}
          </button>
        </div>
      </div>

      {viewTab === 'free' ? (
        <div className="space-y-3">
          {groupedFree.map(([group, rooms]) => (
            <div
              key={group}
              className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="sm:w-44 shrink-0">
                <p className="font-mono text-xs font-semibold">{group}</p>
                <p className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {rooms.length} free
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {rooms.map((room) => (
                  <span
                    key={room}
                    className="px-3 py-1.5 rounded-lg border font-mono text-xs text-emerald-400"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.08)',
                      borderColor: 'rgba(16, 185, 129, 0.28)',
                    }}
                  >
                    {room}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {availability.occupied.map((occ) => (
            <div
              key={occ.room}
              className="rounded-xl border p-4 flex items-start justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <DoorOpen className="w-4 h-4 text-amber-400" />
                  <span className="font-mono text-sm font-bold">{occ.room}</span>
                  <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                    {occ.block}
                  </span>
                </div>
                <p className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {occ.label}
                </p>
              </div>
              <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--accent-primary)' }}>
                {occ.occupiedBy}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
