import React from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  Clock,
  CreditCard,
  IndianRupee,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useFitcore } from '../../context/FitcoreContext';
import { addDaysISO, daysUntil, formatInr, todayISO } from '../../lib/dateUtils';

interface OwnerOverviewProps {
  onNavigateSection: (section: 'overview' | 'members' | 'attendance' | 'plans' | 'payments' | 'insights' | 'branding') => void;
}

export const OwnerOverview: React.FC<OwnerOverviewProps> = ({ onNavigateSection }) => {
  const { sharedDemo } = useFitcore();
  const today = todayISO();

  const totalMembers = sharedDemo.members.length;
  const activeMembers = sharedDemo.members.filter((m) => daysUntil(m.expiryDate, today) >= 0).length;
  const todaysAttendance = sharedDemo.attendance.filter((a) => a.date === today);

  const currentMonthPrefix = today.slice(0, 7);
  const monthlyRevenue = sharedDemo.payments
    .filter((p) => p.status === 'paid' && p.date.startsWith(currentMonthPrefix))
    .reduce((sum, p) => sum + p.amountInr, 0);

  const pendingPayments = sharedDemo.payments.filter((p) => p.status === 'pending');
  const pendingAmount = pendingPayments.reduce((sum, p) => sum + p.amountInr, 0);

  const upcomingRenewals = sharedDemo.members.filter((m) => {
    const left = daysUntil(m.expiryDate, today);
    return left >= -5 && left <= 14;
  });

  const pendingRenewalRequests = sharedDemo.renewalRequests.filter((r) => r.status === 'pending');

  // Inactive members (no check-in in last 5 days)
  const inactiveMembers = sharedDemo.members.filter((m) => {
    if (!m.lastAttendedDate) return true;
    return daysUntil(today, m.lastAttendedDate) >= 5;
  });

  // 7-day attendance chart calculated directly from attendance records
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const iso = addDaysISO(today, i - 6);
    const label = new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' });
    const count = sharedDemo.attendance.filter((a) => a.date === iso).length;
    return { day: label, checkIns: count };
  });

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold">Gym Snapshot</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Everything important about {sharedDemo.branding.gymName} at a glance
        </p>
      </div>

      {/* 6 Core KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigateSection('members')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Members</span>
            <Users size={15} className="text-zinc-400" />
          </div>
          <div className="font-display text-2xl font-bold mt-2">{totalMembers}</div>
          <p className="text-[11px] text-zinc-500 mt-1">All registered profiles</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('members')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Active Members</span>
            <UserCheck size={15} style={{ color: 'var(--brand-accent)' }} />
          </div>
          <div className="font-display text-2xl font-bold mt-2" style={{ color: 'var(--brand-accent)' }}>
            {activeMembers}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Valid current plans</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('attendance')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Today’s Attendance</span>
            <CalendarCheck size={15} style={{ color: 'var(--brand-accent)' }} />
          </div>
          <div className="font-display text-2xl font-bold mt-2">{todaysAttendance.length}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Checked in today</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('payments')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Monthly Revenue</span>
            <IndianRupee size={15} style={{ color: 'var(--brand-accent)' }} />
          </div>
          <div className="font-display text-2xl font-bold mt-2">{formatInr(monthlyRevenue)}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Collected this month</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('payments')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Pending Payments</span>
            <CreditCard size={15} className="text-amber-300" />
          </div>
          <div className="font-display text-2xl font-bold mt-2 text-amber-300">
            {pendingPayments.length}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">{formatInr(pendingAmount)} due</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('payments')}
          className="text-left bg-[#15161A] border border-white/10 hover:border-white/25 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Upcoming Renewals</span>
            <RefreshCw size={15} className="text-sky-300" />
          </div>
          <div className="font-display text-2xl font-bold mt-2 text-sky-300">
            {upcomingRenewals.length}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            {pendingRenewalRequests.length} member request{pendingRenewalRequests.length === 1 ? '' : 's'}
          </p>
        </button>
      </div>

      {/* Attendance Trend Chart + Priority Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-base">7-Day Gym Footfall</h2>
            <span className="text-xs text-zinc-400">Daily check-ins</span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15161A',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="checkIns" fill={sharedDemo.branding.accentColor || '#C5FA35'} radius={[8, 8, 8, 8]} barSize={26} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Actionable Insights Preview */}
        <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-300" />
              <span>Who Needs Attention</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('insights')}
              className="text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--brand-accent)' }}
            >
              View all
            </button>
          </div>

          <div className="space-y-2">
            {inactiveMembers.slice(0, 2).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0F1013] border border-white/6"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{m.fullName}</div>
                  <div className="text-xs text-zinc-400 flex items-center gap-1">
                    <Clock size={11} />
                    <span>
                      {m.lastAttendedDate
                        ? `Last visited ${daysUntil(today, m.lastAttendedDate)} days ago`
                        : 'Has not visited yet'}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 shrink-0">
                  Follow up
                </span>
              </div>
            ))}

            {upcomingRenewals.slice(0, 2).map((m) => {
              const left = daysUntil(m.expiryDate, today);
              return (
                <div
                  key={`ren-${m.id}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0F1013] border border-white/6"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{m.fullName}</div>
                    <div className="text-xs text-zinc-400">
                      {left <= 0 ? 'Plan expired' : `Expires in ${left} days`} • {m.planName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('payments')}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 shrink-0 cursor-pointer"
                  >
                    Renew
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
