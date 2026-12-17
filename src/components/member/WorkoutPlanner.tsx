import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  History,
  Info,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { formatReadableDate, getMondayBasedDayIndex } from '../../lib/dateUtils';
import { ExerciseIllustration } from '../ExerciseIllustration';
import { WorkoutExercise } from '../../types/fitcore';

export const WorkoutPlanner: React.FC = () => {
  const { memberState, updateExerciseProgress, finishTodayWorkout } = useFitcore();

  const todayIdx = getMondayBasedDayIndex();
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(todayIdx);
  const [viewMode, setViewMode] = useState<'plan' | 'history'>('plan');
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [finishedToast, setFinishedToast] = useState<string | null>(null);

  // Rest timer state
  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [restRunning, setRestRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!restRunning || restSecondsLeft <= 0) {
      if (restSecondsLeft === 0 && restRunning) setRestRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restSecondsLeft]);

  if (!memberState) return null;

  const dayPlan = memberState.weeklyPlan[selectedDayIdx] || memberState.weeklyPlan[0];
  const isTodaySelected = selectedDayIdx === todayIdx;

  const getEntry = (ex: WorkoutExercise) => {
    return (
      memberState.activeSessionProgress[ex.id] || {
        exerciseId: ex.id,
        exerciseName: ex.name,
        completed: false,
        weightKg: 10,
        repsDone: 10,
      }
    );
  };

  const completedCount = dayPlan.exercises.filter((ex) => getEntry(ex).completed).length;
  const totalExercises = dayPlan.exercises.length;
  const completionPct = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0;

  const startRestTimer = (seconds: number) => {
    setRestSecondsLeft(seconds);
    setRestRunning(true);
  };

  const handleFinishSession = () => {
    finishTodayWorkout(dayPlan.title, dayPlan.estimatedMinutes, totalExercises);
    setWorkoutStarted(false);
    setRestRunning(false);
    setRestSecondsLeft(0);
    setFinishedToast(`Great job! "${dayPlan.title}" saved to your workout history.`);
    window.setTimeout(() => setFinishedToast(null), 5000);
  };

  return (
    <div className="space-y-5 animate-fade-up pb-6">
      {/* Header & History Toggle */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-2xl font-bold">Workout Planner</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Tailored for your schedule &amp; equipment
          </p>
        </div>

        <div className="flex bg-[#15161A] border border-white/10 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setViewMode('plan')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'plan' ? 'bg-white text-black' : 'text-zinc-400'
            }`}
          >
            Weekly Plan
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              viewMode === 'history' ? 'bg-white text-black' : 'text-zinc-400'
            }`}
          >
            <History size={13} />
            <span>History</span>
          </button>
        </div>
      </div>

      {finishedToast && (
        <div className="p-4 rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 text-sm font-semibold flex items-center gap-2.5 text-white">
          <CheckCircle2 size={18} style={{ color: 'var(--brand-accent)' }} />
          <span>{finishedToast}</span>
        </div>
      )}

      {viewMode === 'history' ? (
        <div className="space-y-3">
          {memberState.workoutLogs.length === 0 ? (
            <div className="bg-[#15161A] border border-white/10 rounded-3xl p-8 text-center text-zinc-400 text-sm">
              Complete your first workout to see your history here!
            </div>
          ) : (
            memberState.workoutLogs.map((log) => (
              <div
                key={log.id}
                className="bg-[#15161A] border border-white/10 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-white">{log.dayTitle}</h3>
                    <p className="text-xs text-zinc-400">
                      {formatReadableDate(log.date)} • {log.durationMinutes} mins
                    </p>
                  </div>
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'rgba(197, 250, 53, 0.14)',
                      color: 'var(--brand-accent)',
                    }}
                  >
                    {log.exercisesCompleted}/{log.totalExercises} done
                  </span>
                </div>
                {log.entries.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {log.entries.map((e) => (
                      <span
                        key={e.exerciseId}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-300"
                      >
                        {e.exerciseName}: {e.weightKg > 0 ? `${e.weightKg}kg × ` : ''}{e.repsDone} reps
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {/* 7-Day Selector */}
          <div className="grid grid-cols-7 gap-1.5">
            {memberState.weeklyPlan.map((d) => {
              const selected = d.dayIndex === selectedDayIdx;
              const isToday = d.dayIndex === todayIdx;
              return (
                <button
                  key={d.dayLabel}
                  type="button"
                  onClick={() => setSelectedDayIdx(d.dayIndex)}
                  className={`py-2.5 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                    selected
                      ? 'border-transparent shadow-md'
                      : 'bg-[#15161A] border-white/10 text-zinc-300'
                  }`}
                  style={
                    selected
                      ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                      : undefined
                  }
                >
                  <span className="text-[11px] font-bold">{d.dayLabel}</span>
                  <span className="text-[9px] mt-0.5 opacity-80">
                    {d.isRestDay ? 'Rest' : isToday ? 'Today' : 'Train'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Summary Banner */}
          <div className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-400">
                    {isTodaySelected ? "Today's Plan" : `${dayPlan.dayLabel}'s Plan`}
                  </span>
                  {dayPlan.isRestDay && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                      Recovery
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-bold mt-0.5">{dayPlan.title}</h2>
                <p className="text-xs text-zinc-400 mt-1 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock size={13} /> ~{dayPlan.estimatedMinutes} mins
                  </span>
                  <span className="flex items-center gap-1">
                    <Dumbbell size={13} /> {dayPlan.exercises.length} exercises
                  </span>
                </p>
              </div>

              {!workoutStarted ? (
                <button
                  type="button"
                  onClick={() => setWorkoutStarted(true)}
                  className="px-4 h-11 rounded-2xl font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer transition-transform active:scale-95"
                  style={{
                    backgroundColor: 'var(--brand-accent)',
                    color: 'var(--brand-accent-contrast)',
                  }}
                >
                  <Play size={14} fill="currentColor" />
                  <span>Start Workout</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishSession}
                  className="px-4 h-11 rounded-2xl bg-white text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Check size={15} />
                  <span>Finish</span>
                </button>
              )}
            </div>

            {/* Warmup note */}
            <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3.5 text-xs text-zinc-300 flex items-start gap-2.5">
              <Sparkles size={15} style={{ color: 'var(--brand-accent)' }} className="shrink-0 mt-0.5" />
              <span>{dayPlan.warmupNote}</span>
            </div>

            {/* Progress bar when active */}
            {workoutStarted && (
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Workout Progress</span>
                  <span className="font-bold" style={{ color: 'var(--brand-accent)' }}>
                    {completedCount}/{totalExercises} completed ({completionPct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${completionPct}%`,
                      backgroundColor: 'var(--brand-accent)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Interactive Rest Timer Bar */}
          <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/6 flex items-center justify-center">
                <Timer size={20} style={{ color: 'var(--brand-accent)' }} />
              </div>
              <div>
                <div className="text-xs text-zinc-400">Rest Timer</div>
                <div className="font-display text-xl font-bold tabular-nums">
                  {Math.floor(restSecondsLeft / 60)}:{String(restSecondsLeft % 60).padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {restSecondsLeft === 0 ? (
                <button
                  type="button"
                  onClick={() => startRestTimer(60)}
                  className="px-3.5 h-9 rounded-xl bg-white/8 hover:bg-white/12 text-xs font-semibold cursor-pointer"
                >
                  Start 60s
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setRestRunning((r) => !r)}
                    className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
                    aria-label={restRunning ? 'Pause timer' : 'Resume timer'}
                  >
                    {restRunning ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestSecondsLeft((s) => s + 15)}
                    className="px-2.5 h-9 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus size={12} />15s
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRestRunning(false);
                      setRestSecondsLeft(0);
                    }}
                    className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center text-zinc-400 cursor-pointer"
                    aria-label="Reset timer"
                  >
                    <RotateCcw size={14} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Exercise List */}
          <div className="space-y-3">
            {dayPlan.exercises.map((ex, idx) => {
              const entry = getEntry(ex);
              return (
                <div
                  key={ex.id}
                  className={`rounded-3xl border p-4 transition-all ${
                    entry.completed
                      ? 'bg-[#171E12] border-[var(--brand-accent)]/45'
                      : 'bg-[#15161A] border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <ExerciseIllustration type={ex.illustration} className="w-16 h-16" />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-zinc-400">
                            #{idx + 1} • {ex.muscleGroup}
                          </span>
                          <h3 className="font-display font-bold text-base text-white leading-snug">
                            {ex.name}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const nextCompleted = !entry.completed;
                            updateExerciseProgress({ ...entry, completed: nextCompleted });
                            if (nextCompleted) startRestTimer(ex.restSeconds);
                          }}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 transition-all cursor-pointer ${
                            entry.completed ? 'border-transparent' : 'border-white/20 bg-white/5'
                          }`}
                          style={
                            entry.completed
                              ? {
                                  backgroundColor: 'var(--brand-accent)',
                                  color: 'var(--brand-accent-contrast)',
                                }
                              : undefined
                          }
                          aria-label={`Mark ${ex.name} completed`}
                        >
                          <Check size={17} strokeWidth={2.8} />
                        </button>
                      </div>

                      {/* Sets, Reps, Rest */}
                      <div className="flex flex-wrap gap-2 mt-2 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 font-semibold text-zinc-200">
                          {ex.sets} sets × {ex.reps}
                        </span>
                        <button
                          type="button"
                          onClick={() => startRestTimer(ex.restSeconds)}
                          className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-300 hover:border-white/20 cursor-pointer flex items-center gap-1"
                        >
                          <Timer size={12} style={{ color: 'var(--brand-accent)' }} />
                          Rest {ex.restSeconds}s
                        </button>
                      </div>

                      {ex.substitutedFor && (
                        <div className="mt-2 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-xl px-2.5 py-1.5">
                          Swapped safely in place of {ex.substitutedFor}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Instructions + Beginner Tip */}
                  <div className="mt-3.5 pt-3 border-t border-white/8 space-y-2 text-xs">
                    <p className="text-zinc-300 leading-relaxed">{ex.instructions}</p>
                    <p className="text-zinc-400 flex items-start gap-1.5">
                      <Info size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--brand-accent)' }} />
                      <span>
                        <strong className="text-zinc-200">Coach tip:</strong> {ex.beginnerTip}
                      </span>
                    </p>
                  </div>

                  {/* Weight & Reps Logging */}
                  <div className="mt-3 pt-3 border-t border-white/8 grid grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between bg-[#0F1013] border border-white/8 rounded-xl px-3 py-2">
                      <span className="text-[11px] text-zinc-400">Weight (kg)</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateExerciseProgress({
                              ...entry,
                              weightKg: Math.max(0, entry.weightKg - 2.5),
                            })
                          }
                          className="w-6 h-6 rounded-md bg-white/10 text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-8 text-center">{entry.weightKg}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateExerciseProgress({ ...entry, weightKg: entry.weightKg + 2.5 })
                          }
                          className="w-6 h-6 rounded-md bg-white/10 text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-[#0F1013] border border-white/8 rounded-xl px-3 py-2">
                      <span className="text-[11px] text-zinc-400">Reps done</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateExerciseProgress({
                              ...entry,
                              repsDone: Math.max(1, entry.repsDone - 1),
                            })
                          }
                          className="w-6 h-6 rounded-md bg-white/10 text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-6 text-center">{entry.repsDone}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateExerciseProgress({ ...entry, repsDone: entry.repsDone + 1 })
                          }
                          className="w-6 h-6 rounded-md bg-white/10 text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
