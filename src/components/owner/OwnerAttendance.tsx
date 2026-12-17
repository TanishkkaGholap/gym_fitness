import React, { useState } from 'react';
import { CalendarCheck, Clock, UserX } from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatReadableDate, todayISO } from '../../lib/dateUtils';
import { AttendanceCalendar } from '../member/AttendanceCalendar';

export const OwnerAttendance: React.FC = () => {
  const { sharedDemo } = useFitcore();
  const today = todayISO();

  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    sharedDemo.members[0]?.id || ''
  );

  const todaysCheckIns = sharedDemo.attendance.filter((a) => a.date === today);

  const stoppedAttending = sharedDemo.members.filter((m) => {
    if (!m.lastAttendedDate) return true;
    return daysUntil(today, m.lastAttendedDate) >= 5;
  });

  const selectedMemberDates = sharedDemo.attendance
    .filter((a) => a.memberId === selectedMemberId)
    .map((a) => a.date);

  const selectedMember = sharedDemo.members.find((m) => m.id === selectedMemberId);

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold">Attendance</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Self-reported member check-ins update live here
        </p>
      </div>

      {/* Today's Check-ins */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base flex items-center gap-2">
            <CalendarCheck size={17} style={{ color: 'var(--brand-accent)' }} />
            <span>Today’s Check-Ins ({todaysCheckIns.length})</span>
          </h2>
          <span className="text-xs text-zinc-400">{formatReadableDate(today)}</span>
        </div>

        {todaysCheckIns.length === 0 ? (
          <p className="text-xs text-zinc-400 py-3">No check-ins recorded yet today.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {todaysCheckIns.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0F1013] border border-white/6"
              >
                <span className="text-sm font-medium text-white">{a.memberName}</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-md"
                  style={{
                    backgroundColor: 'rgba(197, 250, 53, 0.14)',
                    color: 'var(--brand-accent)',
                  }}
                >
                  {a.checkInTime}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Individual Member History */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display font-bold text-base">Individual Attendance History</h2>
          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="h-10 px-3 rounded-xl bg-[#15161A] border border-white/12 text-xs text-white"
          >
            {sharedDemo.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName}
              </option>
            ))}
          </select>
        </div>

        <AttendanceCalendar
          attendedDates={selectedMemberDates}
          title={selectedMember ? `${selectedMember.fullName} — This Month` : 'Monthly History'}
        />
      </section>

      {/* Members Who Stopped Attending */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
        <h2 className="font-display font-bold text-base flex items-center gap-2">
          <UserX size={17} className="text-rose-400" />
          <span>Members Absent 5+ Days ({stoppedAttending.length})</span>
        </h2>

        <div className="space-y-2">
          {stoppedAttending.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl bg-[#0F1013] border border-white/6"
            >
              <div>
                <div className="text-sm font-semibold text-white">{m.fullName}</div>
                <div className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                  <Clock size={11} />
                  <span>
                    {m.lastAttendedDate
                      ? `Last seen ${formatReadableDate(m.lastAttendedDate)} (${daysUntil(today, m.lastAttendedDate)}d ago)`
                      : 'No check-ins recorded yet'}
                  </span>
                </div>
              </div>
              <span className="text-xs text-zinc-400">{m.phone}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
