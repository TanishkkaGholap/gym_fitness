import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Megaphone,
  Play,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatFullToday, formatReadableDate, getGreeting, getMondayBasedDayIndex } from '../../lib/dateUtils';
import { DailyWorkoutPlan } from '../../types/fitcore';

interface MemberHomeProps {
  onNavigateTab: (tab: 'home' | 'workout' | 'food' | 'progress' | 'coach') => void;
  onOpenProfile: () => void;
}

export const MemberHome: React.FC<MemberHomeProps> = ({ onNavigateTab, onOpenProfile }) => {
  const {
    session,
    sharedDemo,
    memberState,
    currentMemberRecord,
    memberStreak,
    hasMarkedAttendanceToday,
    todayNutrition,
    markTodayAttendance,
  } = useFitcore();

  const [attendanceFeedback, setAttendanceFeedback] = useState<string | null>(null);

  if (!session || !memberState) return null;

  const firstName = session.fullName.split(' ')[0];
  const dayIndex = getMondayBasedDayIndex();
  const todayWorkout: DailyWorkoutPlan =
    memberState.weeklyPlan[dayIndex] || memberState.weeklyPlan[0];

  const remainingDays = currentMemberRecord
    ? daysUntil(currentMemberRecord.expiryDate)
    : 30;
  const showExpiryAlert = remainingDays <= 10 || Boolean(currentMemberRecord?.reminderMessage);

  const handleMarkAttendance = () => {
    const res = markTodayAttendance();
    setAttendanceFeedback(res.message);
  };

  const completedMealsCount = todayNutrition?.completedSlots.length || 0;
  const totalMealsCount = Object.values(todayNutrition?.meals || {}).filter(Boolean).length;

  const startWeight = memberState.weightHistory[0]?.weightKg ?? memberState.profile.currentWeightKg;
  const currentWeight = memberState.profile.currentWeightKg;
  const weightDiff = Number((currentWeight - startWeight).toFixed(1));

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Greeting & Date */}
      <div className="pt-1">
        <p className="text-xs font-medium text-zinc-400">{formatFullToday()}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5 tracking-tight">
          {getGreeting()}, {firstName}
        </h1>
      </div>

      {/* Membership Expiry / Owner Reminder Banner */}
      {showExpiryAlert && (
        <button
          type="button"
          onClick={onOpenProfile}
          className="w-full text-left p-4 rounded-2xl bg-amber-500/12 border border-amber-400/30 flex items-start gap-3 cursor-pointer hover:bg-amber-500/18 transition-colors"
        >
          <AlertCircle size={20} className="text-amber-300 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-amber-200">
              {remainingDays <= 0
                ? 'Your gym membership has expired'
                : `Membership expires in ${remainingDays} day${remainingDays === 1 ? '' : 's'}`}
            </div>
            <p className="text-xs text-amber-200/80 mt-0.5">
              {currentMemberRecord?.reminderMessage ||
                `Plan: ${currentMemberRecord?.planName || 'Active Plan'} • Tap to view or request renewal.`}
            </p>
          </div>
          <ChevronRight size={18} className="text-amber-300 shrink-0 mt-1" />
        </button>
      )}

      {/* Manual Attendance Card */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Daily Check-In
            </span>
            <h2 className="font-display text-xl font-bold mt-0.5">
              Did you visit the gym today?
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/6 border border-white/10">
            <Flame size={15} style={{ color: 'var(--brand-accent)' }} />
            <span className="text-xs font-bold">{memberStreak}d streak</span>
          </div>
        </div>

        {hasMarkedAttendanceToday ? (
          <div className="rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 px-4 py-3.5 flex items-center gap-3">
            <CheckCircle2 size={22} style={{ color: 'var(--brand-accent)' }} className="shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">Attendance marked for today!</div>
              <div className="text-xs text-zinc-300">
                {attendanceFeedback || `Awesome consistency — your ${memberStreak}-day streak is live.`}
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleMarkAttendance}
            className="w-full h-13 rounded-2xl font-bold text-base flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer shadow-lg animate-pulse-glow"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            <CalendarCheck size={20} />
            <span>Mark My Attendance</span>
          </button>
        )}
      </section>

      {/* Today's Workout Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C1E24] to-[#131418] border border-white/12 p-5">
        <div
          className="absolute -right-10 -top-10 w-36 h-36 rounded-full opacity-15 blur-2xl pointer-events-none"
          style={{ backgroundColor: 'var(--brand-accent)' }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: 'rgba(197, 250, 53, 0.14)',
                color: 'var(--brand-accent)',
              }}
            >
              Ready for today’s workout?
            </span>
            <span className="text-xs text-zinc-400 font-medium">
              ~{todayWorkout.estimatedMinutes} mins
            </span>
          </div>

          <h3 className="font-display text-2xl font-bold text-white mt-2">
            {todayWorkout.title}
          </h3>
          <p className="text-sm text-zinc-400 mt-1">
            {todayWorkout.focus} • {todayWorkout.exercises.length} guided {todayWorkout.exercises.length === 1 ? 'routine' : 'exercises'}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {todayWorkout.exercises.slice(0, 3).map((ex) => (
              <span
                key={ex.id}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/6 text-zinc-200 border border-white/8"
              >
                {ex.name}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('workout')}
            className="mt-5 w-full h-12 rounded-2xl bg-white text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Play size={16} fill="currentColor" />
            <span>{todayWorkout.isRestDay ? 'View Recovery Flow' : 'Open Today’s Workout'}</span>
          </button>
        </div>
      </section>

      {/* Today's Meal Plan Preview */}
      {todayNutrition && (
        <section
          onClick={() => onNavigateTab('food')}
          className="bg-[#15161A] border border-white/10 rounded-3xl p-5 cursor-pointer hover:border-white/20 transition-colors"
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/6 flex items-center justify-center">
                <Utensils size={18} style={{ color: 'var(--brand-accent)' }} />
              </div>
              <div>
                <h3 className="font-display font-bold text-base">Here’s what to eat today</h3>
                <p className="text-xs text-zinc-400">
                  {completedMealsCount} of {totalMealsCount} meals done
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-sky-300 bg-sky-500/10 px-2.5 py-1 rounded-full">
              <Droplets size={13} />
              <span>{(todayNutrition.waterMl / 1000).toFixed(1)}L</span>
            </div>
          </div>

          <div className="space-y-2">
            {(['breakfast', 'lunch', 'dinner'] as const).map((slot) => {
              const meal = todayNutrition.meals[slot];
              if (!meal) return null;
              return (
                <div
                  key={slot}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0F1013] border border-white/6"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">
                      {slot}
                    </span>
                    <p className="text-sm font-medium text-zinc-100 truncate">{meal.name}</p>
                  </div>
                  <span className="text-xs font-semibold text-zinc-400 shrink-0">
                    {meal.proteinG}g protein
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Fitness Progress Snapshot */}
      <section
        onClick={() => onNavigateTab('progress')}
        className="bg-[#15161A] border border-white/10 rounded-3xl p-5 cursor-pointer hover:border-white/20 transition-colors"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} style={{ color: 'var(--brand-accent)' }} />
            <h3 className="font-display font-bold text-base">Look how far you’ve come!</h3>
          </div>
          <ChevronRight size={18} className="text-zinc-500" />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-xs text-zinc-400">Workouts</div>
            <div className="font-display text-xl font-bold mt-1 flex items-center gap-1.5">
              <Dumbbell size={15} style={{ color: 'var(--brand-accent)' }} />
              {memberState.workoutLogs.length}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-xs text-zinc-400">Current</div>
            <div className="font-display text-xl font-bold mt-1">{currentWeight} kg</div>
          </div>
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-xs text-zinc-400">Change</div>
            <div className="font-display text-xl font-bold mt-1" style={{ color: 'var(--brand-accent)' }}>
              {weightDiff > 0 ? `+${weightDiff}` : weightDiff} kg
            </div>
          </div>
        </div>
      </section>

      {/* Gym Announcements */}
      <section className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <Megaphone size={17} style={{ color: 'var(--brand-accent)' }} />
            <span>Gym Announcements</span>
          </h3>
          <span className="text-xs text-zinc-500">{sharedDemo.branding.gymName}</span>
        </div>

        <div className="space-y-2.5">
          {sharedDemo.announcements.slice(0, 3).map((ann) => (
            <div
              key={ann.id}
              className="bg-[#15161A] border border-white/10 rounded-2xl p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bell size={14} style={{ color: 'var(--brand-accent)' }} />
                  {ann.title}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/8 text-zinc-300">
                  {ann.category}
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{ann.message}</p>
              <p className="text-[10px] text-zinc-500 mt-2">{formatReadableDate(ann.createdAt)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
