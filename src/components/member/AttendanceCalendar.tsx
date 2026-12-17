import React from 'react';
import { Calendar } from 'lucide-react';
import { toISODate } from '../../lib/dateUtils';

interface AttendanceCalendarProps {
  attendedDates: string[];
  title?: string;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  attendedDates,
  title = 'Monthly Attendance Calendar',
}) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthLabel = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Mon = 0 .. Sun = 6

  const attendedSet = new Set(attendedDates);
  const todayStr = toISODate(now);

  const cells: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const attendedThisMonth = Array.from({ length: daysInMonth }, (_, i) =>
    toISODate(new Date(year, month, i + 1))
  ).filter((d) => attendedSet.has(d)).length;

  return (
    <div className="bg-[#15161A] border border-white/10 rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={17} style={{ color: 'var(--brand-accent)' }} />
          <div>
            <h3 className="font-display font-bold text-sm">{title}</h3>
            <p className="text-[11px] text-zinc-400">{monthLabel}</p>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/8 text-zinc-200">
          {attendedThisMonth} day{attendedThisMonth === 1 ? '' : 's'}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} className="text-[10px] font-bold text-zinc-500">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="h-9" />;
          const iso = toISODate(new Date(year, month, day));
          const attended = attendedSet.has(iso);
          const isToday = iso === todayStr;

          return (
            <div
              key={iso}
              className={`h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
                attended
                  ? 'shadow-sm'
                  : isToday
                  ? 'border border-white/35 bg-white/5 text-white'
                  : 'bg-[#0F1013] text-zinc-400'
              }`}
              style={
                attended
                  ? {
                      backgroundColor: 'var(--brand-accent)',
                      color: 'var(--brand-accent-contrast)',
                    }
                  : undefined
              }
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
};
