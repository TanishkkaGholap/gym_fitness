import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFitcore } from '../../context/FitcoreContext';
import { addDaysISO, formatReadableDate, todayISO } from '../../lib/dateUtils';
import { MilestoneRecord } from '../../types/fitcore';
import { AttendanceCalendar } from './AttendanceCalendar';

export const ProgressTracker: React.FC = () => {
  const {
    sharedDemo,
    memberState,
    memberAttendanceDates,
    memberStreak,
    recordWeight,
    addMilestone,
  } = useFitcore();
  const accentColor = sharedDemo.branding.accentColor || '#C5FA35';

  const [weightInput, setWeightInput] = useState<string>(
    memberState ? String(memberState.profile.currentWeightKg) : '70'
  );
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneCat, setMilestoneCat] = useState<MilestoneRecord['category']>('strength');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!memberState) return null;

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (isNaN(val) || val < 30 || val > 220) return;
    recordWeight(Number(val.toFixed(1)));
    setSavedMsg(`Weight updated to ${val.toFixed(1)} kg!`);
    window.setTimeout(() => setSavedMsg(null), 3500);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    addMilestone(milestoneTitle.trim(), milestoneCat);
    setMilestoneTitle('');
    setSavedMsg('Milestone added to your trophy wall!');
    window.setTimeout(() => setSavedMsg(null), 3500);
  };

  const weightChartData = memberState.weightHistory.map((w) => ({
    label: w.date.slice(5),
    weight: w.weightKg,
  }));

  // Last 7 days attendance bar chart
  const today = todayISO();
  const attendedSet = new Set(memberAttendanceDates);
  const last7DaysData = Array.from({ length: 7 }, (_, i) => {
    const iso = addDaysISO(today, i - 6);
    const label = new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' });
    return {
      day: label,
      visited: attendedSet.has(iso) ? 1 : 0,
    };
  });

  // Compute top strength log entries
  const bestLifts = new Map<string, { name: string; weightKg: number; reps: number }>();
  memberState.workoutLogs.forEach((log) => {
    log.entries.forEach((entry) => {
      const existing = bestLifts.get(entry.exerciseName);
      if (!existing || entry.weightKg > existing.weightKg) {
        bestLifts.set(entry.exerciseName, {
          name: entry.exerciseName,
          weightKg: entry.weightKg,
          reps: entry.repsDone,
        });
      }
    });
  });

  const strengthList = Array.from(bestLifts.values()).slice(0, 4);

  return (
    <div className="space-y-5 animate-fade-up pb-6">
      <div className="pt-1">
        <h1 className="font-display text-2xl font-bold">Your Progress</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Small daily wins add up to big changes
        </p>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 text-xs font-semibold flex items-center gap-2 text-white">
          <CheckCircle2 size={16} style={{ color: 'var(--brand-accent)' }} />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Top Motivating Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Flame size={13} style={{ color: 'var(--brand-accent)' }} />
            <span>Streak</span>
          </div>
          <div className="font-display text-xl font-bold mt-1">{memberStreak} days</div>
        </div>

        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Dumbbell size={13} style={{ color: 'var(--brand-accent)' }} />
            <span>Workouts</span>
          </div>
          <div className="font-display text-xl font-bold mt-1">{memberState.workoutLogs.length}</div>
        </div>

        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Scale size={13} style={{ color: 'var(--brand-accent)' }} />
            <span>Target</span>
          </div>
          <div className="font-display text-xl font-bold mt-1">{memberState.profile.targetWeightKg} kg</div>
        </div>
      </div>

      {/* Log Weight Card */}
      <form
        onSubmit={handleSaveWeight}
        className="bg-[#15161A] border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-3"
      >
        <div>
          <h2 className="font-display font-bold text-sm">Record Today’s Weight</h2>
          <p className="text-xs text-zinc-400">Current: {memberState.profile.currentWeightKg} kg</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.1"
            min="30"
            max="220"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="w-20 h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm font-bold text-center text-white focus:outline-none focus:border-[var(--brand-accent)]"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl font-bold text-xs cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            Save
          </button>
        </div>
      </form>

      {/* Weight Trend Chart */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp size={17} style={{ color: 'var(--brand-accent)' }} />
            <h3 className="font-display font-bold text-sm">Weight Progress (kg)</h3>
          </div>
          <span className="text-xs text-zinc-400">Goal: {memberState.profile.targetWeightKg} kg</span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightChartData} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#15161A',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="weight"
                stroke={accentColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#weightFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Weekly Attendance Consistency Chart */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5">
        <h3 className="font-display font-bold text-sm mb-3">Last 7 Days Gym Consistency</h3>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7DaysData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 1]} ticks={[0, 1]} tick={false} axisLine={false} tickLine={false} />
              <Bar dataKey="visited" fill={accentColor} radius={[8, 8, 8, 8]} barSize={22} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Monthly Attendance Calendar */}
      <AttendanceCalendar attendedDates={memberAttendanceDates} />

      {/* Strength Improvements */}
      {strengthList.length > 0 && (
        <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
          <h3 className="font-display font-bold text-sm flex items-center gap-2">
            <Dumbbell size={16} style={{ color: 'var(--brand-accent)' }} />
            <span>Strength Highlights</span>
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {strengthList.map((s) => (
              <div key={s.name} className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
                <div className="text-xs text-zinc-400 truncate">{s.name}</div>
                <div className="font-display font-bold text-base mt-1">
                  {s.weightKg > 0 ? `${s.weightKg} kg` : 'Bodyweight'} × {s.reps}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Personal Milestones */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
        <h3 className="font-display font-bold text-sm flex items-center gap-2">
          <Award size={16} style={{ color: 'var(--brand-accent)' }} />
          <span>Personal Achievements</span>
        </h3>

        <form onSubmit={handleAddMilestone} className="flex gap-2">
          <input
            type="text"
            placeholder="Add milestone (e.g. First 10 push-ups)"
            value={milestoneTitle}
            onChange={(e) => setMilestoneTitle(e.target.value)}
            className="flex-1 h-10 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[var(--brand-accent)]"
          />
          <select
            value={milestoneCat}
            onChange={(e) => setMilestoneCat(e.target.value as MilestoneRecord['category'])}
            className="h-10 px-2 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-zinc-300"
          >
            <option value="strength">Strength</option>
            <option value="consistency">Streak</option>
            <option value="stamina">Stamina</option>
            <option value="body">Body</option>
          </select>
          <button
            type="submit"
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
            aria-label="Add milestone"
          >
            <Plus size={18} />
          </button>
        </form>

        <div className="space-y-2 pt-1">
          {memberState.milestones.map((ms) => (
            <div
              key={ms.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0F1013] border border-white/6"
            >
              <span className="text-xs font-medium text-zinc-100">{ms.title}</span>
              <span className="text-[10px] text-zinc-500 shrink-0">
                {formatReadableDate(ms.date)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
