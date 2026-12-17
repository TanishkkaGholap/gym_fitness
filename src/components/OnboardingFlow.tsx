import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Dumbbell,
  Flame,
  Heart,
  ShieldAlert,
  Sparkles,
  Target,
  Utensils,
  Zap,
} from 'lucide-react';
import { useFitcore } from '../context/FitcoreContext';
import { formatInr } from '../lib/dateUtils';
import {
  ActivityLevel,
  CookingPref,
  DietaryType,
  EquipmentAccess,
  ExerciseStyle,
  ExperienceLevel,
  FitnessGoal,
  FoodBudget,
  MemberOnboardingProfile,
  OccupationType,
  SleepHabit,
  WorkoutTimePref,
} from '../types/fitcore';

interface OnboardingFlowProps {
  initialProfile: MemberOnboardingProfile;
  isEditing?: boolean;
  onCancelEdit?: () => void;
}

const TOTAL_STEPS = 8;

const GOAL_CARDS: { id: FitnessGoal; label: string; desc: string }[] = [
  { id: 'lose_weight', label: 'Lose weight', desc: 'Burn fat sustainably & feel lighter' },
  { id: 'build_muscle', label: 'Build muscle', desc: 'Tone up & gain lean strength' },
  { id: 'become_stronger', label: 'Become stronger', desc: 'Lift heavier & boost energy' },
  { id: 'improve_stamina', label: 'Improve stamina', desc: 'Better endurance & heart health' },
  { id: 'stay_fit', label: 'Stay fit', desc: 'Feel active, flexible & healthy' },
];

const EXPERIENCE_CARDS: { id: ExperienceLevel; label: string; desc: string }[] = [
  { id: 'completely_new', label: 'Completely new to the gym', desc: 'First time ever — keep things super simple!' },
  { id: 'beginner', label: 'Beginner', desc: 'Tried a few workouts over the past few months' },
  { id: 'intermediate', label: 'Intermediate', desc: 'Consistent for 6+ months & comfortable with weights' },
  { id: 'advanced', label: 'Advanced', desc: 'Experienced lifter looking for structured progression' },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LIMITATION_CHIPS = [
  'None',
  'Knee sensitivity',
  'Lower back stiffness',
  'Shoulder discomfort',
  'Wrist pain',
];

const AVOID_EXERCISE_CHIPS = ['Deep squats', 'Deadlifts', 'Overhead press', 'Jumping exercises'];

const ALLERGY_CHIPS = ['None', 'Dairy', 'Nuts', 'Gluten', 'Soy', 'Seafood'];

const FAVOURITE_FOOD_CHIPS = [
  'Dal & Roti',
  'Paneer',
  'Poha',
  'Oats',
  'Sprouts',
  'Eggs',
  'Chicken',
  'Rice & Curd',
  'Idli & Sambar',
];

const FOOD_AVOID_CHIPS = ['Mushrooms', 'Brinjal', 'Broccoli', 'Soya', 'Spicy food'];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  isEditing = false,
  onCancelEdit,
}) => {
  const { session, sharedDemo, completeOnboarding } = useFitcore();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<MemberOnboardingProfile>(initialProfile);

  const firstName = session?.fullName.split(' ')[0] || 'there';
  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);

  const toggleArrayItem = (list: string[], value: string, noneLabel = 'None'): string[] => {
    if (value === noneLabel) return [];
    const cleaned = list.filter((item) => item !== noneLabel);
    return cleaned.includes(value) ? cleaned.filter((i) => i !== value) : [...cleaned, value];
  };

  const toggleDay = (day: string) => {
    setForm((prev) => {
      const exists = prev.preferredDays.includes(day);
      const nextDays = exists
        ? prev.preferredDays.filter((d) => d !== day)
        : [...prev.preferredDays, day];
      return {
        ...prev,
        preferredDays: nextDays.length > 0 ? nextDays : [day],
      };
    });
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      completeOnboarding(form);
      if (onCancelEdit) onCancelEdit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
    } else if (isEditing && onCancelEdit) {
      onCancelEdit();
    }
  };

  const activePlans = sharedDemo.plans.filter((p) => p.isActive);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white flex flex-col">
      {/* Top Progress Header */}
      <header className="sticky top-0 z-20 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/8">
        <div className="max-w-xl mx-auto px-5 py-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1 && !isEditing}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/10 transition-colors ${
                step === 1 && !isEditing
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-[#15161A] hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="text-xs font-semibold text-zinc-400">
              {isEditing ? 'Update Preferences' : `Setup • Step ${step} of ${TOTAL_STEPS}`}
            </div>
            <div className="text-xs font-bold" style={{ color: 'var(--brand-accent)' }}>
              {progressPercent}%
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: 'var(--brand-accent)',
              }}
            />
          </div>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="flex-1 max-w-xl w-full mx-auto px-5 py-6 pb-28">
        {step === 1 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--brand-accent)' }}>
                Let’s get to know you, {firstName}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Tell us a bit about yourself
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                This helps us tailor your daily exercises and meal portions accurately.
              </p>
            </div>

            <div className="space-y-4">
              {/* Age */}
              <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">Age</span>
                  <span className="text-xl font-display font-bold" style={{ color: 'var(--brand-accent)' }}>
                    {form.age} yrs
                  </span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={75}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                  className="w-full accent-[var(--brand-accent)] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
                  <span>14</span>
                  <span>45</span>
                  <span>75</span>
                </div>
              </div>

              {/* Height */}
              <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">Height</span>
                  <span className="text-xl font-display font-bold" style={{ color: 'var(--brand-accent)' }}>
                    {form.heightCm} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={135}
                  max={210}
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
                  className="w-full accent-[var(--brand-accent)] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
                  <span>135 cm</span>
                  <span>172 cm</span>
                  <span>210 cm</span>
                </div>
              </div>

              {/* Current Weight */}
              <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">Current weight</span>
                  <span className="text-xl font-display font-bold" style={{ color: 'var(--brand-accent)' }}>
                    {form.currentWeightKg} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={160}
                  value={form.currentWeightKg}
                  onChange={(e) => setForm({ ...form, currentWeightKg: Number(e.target.value) })}
                  className="w-full accent-[var(--brand-accent)] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
                  <span>35 kg</span>
                  <span>95 kg</span>
                  <span>160 kg</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Target size={14} /> Fitness Goals
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                What’s your main goal right now?
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Pick one primary focus — we’ll shape your sets, reps &amp; meals around it.
              </p>
            </div>

            <div className="space-y-2.5">
              {GOAL_CARDS.map((g) => {
                const selected = form.primaryGoal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setForm({ ...form, primaryGoal: g.id })}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'bg-[#191C21] border-[var(--brand-accent)]'
                        : 'bg-[#15161A] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-base">{g.label}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{g.desc}</div>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                        selected ? 'border-transparent' : 'border-white/20'
                      }`}
                      style={
                        selected
                          ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                          : undefined
                      }
                    >
                      {selected && <Check size={14} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Target weight if applicable */}
            <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-sm font-semibold">Target weight (optional)</div>
                  <div className="text-xs text-zinc-400">Current: {form.currentWeightKg} kg</div>
                </div>
                <span className="text-xl font-display font-bold" style={{ color: 'var(--brand-accent)' }}>
                  {form.targetWeightKg} kg
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={140}
                value={form.targetWeightKg}
                onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) })}
                className="w-full accent-[var(--brand-accent)] cursor-pointer"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Flame size={14} /> Experience
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                How familiar are you with the gym?
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Be honest — beginners get extra simple instructions and gentler volume.
              </p>
            </div>

            <div className="space-y-2.5">
              {EXPERIENCE_CARDS.map((exp) => {
                const selected = form.experienceLevel === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setForm({ ...form, experienceLevel: exp.id })}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'bg-[#191C21] border-[var(--brand-accent)]'
                        : 'bg-[#15161A] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-base">{exp.label}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{exp.desc}</div>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ml-3 ${
                        selected ? 'border-transparent' : 'border-white/20'
                      }`}
                      style={
                        selected
                          ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                          : undefined
                      }
                    >
                      {selected && <Check size={14} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                Previous workout experience (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Played cricket, used to walk 30 mins, home yoga..."
                value={form.previousExperienceNote}
                onChange={(e) => setForm({ ...form, previousExperienceNote: e.target.value })}
                className="w-full h-12 px-4 rounded-xl bg-[#15161A] border border-white/12 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--brand-accent)]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Clock size={14} /> Daily Lifestyle
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                What does your daily routine look like?
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">I am a...</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'student', label: 'Student' },
                      { id: 'working_professional', label: 'Working professional' },
                    ] as { id: OccupationType; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setForm({ ...form, occupation: item.id })}
                      className={`p-3.5 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
                        form.occupation === item.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Daily activity level (outside gym)</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'sedentary', label: 'Mostly sitting' },
                      { id: 'lightly_active', label: 'Lightly active' },
                      { id: 'moderately_active', label: 'On my feet often' },
                      { id: 'very_active', label: 'Very active' },
                    ] as { id: ActivityLevel; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setForm({ ...form, activityLevel: item.id })}
                      className={`p-3.5 rounded-2xl border text-sm font-medium transition-all cursor-pointer ${
                        form.activityLevel === item.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Average sleep per night</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'under_6', label: '< 6 hrs' },
                      { id: '6_to_7', label: '6–7 hrs' },
                      { id: '7_to_8', label: '7–8 hrs' },
                      { id: 'over_8', label: '8+ hrs' },
                    ] as { id: SleepHabit; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setForm({ ...form, sleepHabit: item.id })}
                      className={`py-3 px-2 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        form.sleepHabit === item.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">When are you free to work out?</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'morning', label: 'Morning' },
                      { id: 'afternoon', label: 'Afternoon' },
                      { id: 'evening', label: 'Evening' },
                      { id: 'flexible', label: 'Flexible' },
                    ] as { id: WorkoutTimePref; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          availableTimeSlot: item.id,
                          morningOrEvening: item.id === 'evening' ? 'evening' : 'morning',
                        })
                      }
                      className={`py-3 px-2 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        form.availableTimeSlot === item.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Dumbbell size={14} /> Workout Preferences
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Let’s design your weekly schedule
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Days per week: {form.daysPerWeek} days</p>
                <div className="grid grid-cols-5 gap-2">
                  {[2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm({ ...form, daysPerWeek: n })}
                      className={`py-3 rounded-xl border font-bold text-sm transition-all cursor-pointer ${
                        form.daysPerWeek === n
                          ? 'border-transparent'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                      style={
                        form.daysPerWeek === n
                          ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                          : undefined
                      }
                    >
                      {n}d
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Preferred workout days</p>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const active = form.preferredDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--brand-accent)] bg-[#1D2016] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-400'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Session length</p>
                  <div className="grid grid-cols-2 gap-2">
                    {([25, 40, 60, 75] as const).map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setForm({ ...form, workoutDurationMin: mins })}
                        className={`py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          form.workoutDurationMin === mins
                            ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Preferred slot</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['morning', 'evening'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setForm({ ...form, morningOrEvening: slot })}
                        className={`py-2.5 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                          form.morningOrEvening === slot
                            ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Training style you enjoy</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'mixed', label: 'Balanced mix' },
                      { id: 'strength', label: 'Strength & weights' },
                      { id: 'bodyweight', label: 'Bodyweight & core' },
                      { id: 'cardio', label: 'Cardio & stamina' },
                    ] as { id: ExerciseStyle; label: string }[]
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setForm({ ...form, exercisePreference: st.id })}
                      className={`p-3 rounded-xl border text-sm font-medium cursor-pointer ${
                        form.exercisePreference === st.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Available equipment</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'full_gym', label: 'Full Gym' },
                      { id: 'dumbbells_basic', label: 'Dumbbells' },
                      { id: 'bodyweight_only', label: 'No Equipment' },
                    ] as { id: EquipmentAccess; label: string }[]
                  ).map((eq) => (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => setForm({ ...form, equipment: eq.id })}
                      className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        form.equipment === eq.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {eq.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <ShieldAlert size={14} /> Safety First
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Any injuries or exercises to avoid?
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Optional — we’ll automatically swap high-stress moves for joint-friendly ones.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-zinc-400 mb-2.5">Physical limitations</p>
              <div className="flex flex-wrap gap-2">
                {LIMITATION_CHIPS.map((chip) => {
                  const selected =
                    chip === 'None' ? form.limitations.length === 0 : form.limitations.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, limitations: toggleArrayItem(form.limitations, chip, 'None') })
                      }
                      className={`px-4 py-2.5 rounded-full border text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? 'border-[var(--brand-accent)] bg-[#1D2016] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-zinc-400 mb-2.5">Exercises you’d prefer to skip</p>
              <div className="flex flex-wrap gap-2">
                {AVOID_EXERCISE_CHIPS.map((ex) => {
                  const selected = form.exercisesToAvoid.includes(ex);
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          exercisesToAvoid: toggleArrayItem(form.exercisesToAvoid, ex, '__none__'),
                        })
                      }
                      className={`px-4 py-2.5 rounded-full border text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {ex}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-2">
                Anything else we should keep in mind? (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Recovering from ankle sprain"
                value={form.customLimitationNote}
                onChange={(e) => setForm({ ...form, customLimitationNote: e.target.value })}
                className="w-full h-12 px-4 rounded-xl bg-[#15161A] border border-white/12 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--brand-accent)]"
              />
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Utensils size={14} /> Food Preferences
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                What do you love to eat?
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                We build practical, everyday Indian meals that fit your taste and budget.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Diet type</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'vegetarian', label: 'Vegetarian' },
                      { id: 'non_vegetarian', label: 'Non-vegetarian' },
                      { id: 'eggetarian', label: 'Eggetarian' },
                      { id: 'vegan', label: 'Vegan' },
                    ] as { id: DietaryType; label: string }[]
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setForm({ ...form, dietaryType: d.id })}
                      className={`p-3.5 rounded-2xl border text-sm font-semibold cursor-pointer ${
                        form.dietaryType === d.id
                          ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                          : 'bg-[#15161A] border-white/10 text-zinc-300'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Food allergies</p>
                <div className="flex flex-wrap gap-2">
                  {ALLERGY_CHIPS.map((al) => {
                    const selected =
                      al === 'None' ? form.foodAllergies.length === 0 : form.foodAllergies.includes(al);
                    return (
                      <button
                        key={al}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, foodAllergies: toggleArrayItem(form.foodAllergies, al, 'None') })
                        }
                        className={`px-3.5 py-2 rounded-full border text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'border-[var(--brand-accent)] bg-[#1D2016] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {al}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Favourite foods</p>
                <div className="flex flex-wrap gap-2">
                  {FAVOURITE_FOOD_CHIPS.map((food) => {
                    const selected = form.favouriteFoods.includes(food);
                    return (
                      <button
                        key={food}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            favouriteFoods: toggleArrayItem(form.favouriteFoods, food, '__none__'),
                          })
                        }
                        className={`px-3.5 py-2 rounded-full border text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'border-[var(--brand-accent)] bg-[#1D2016] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {food}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-400 mb-2">Foods to avoid</p>
                <div className="flex flex-wrap gap-2">
                  {FOOD_AVOID_CHIPS.map((food) => {
                    const selected = form.foodsToAvoid.includes(food);
                    return (
                      <button
                        key={food}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            foodsToAvoid: toggleArrayItem(form.foodsToAvoid, food, '__none__'),
                          })
                        }
                        className={`px-3.5 py-2 rounded-full border text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {food}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Meals / day</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([3, 4, 5] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setForm({ ...form, mealsPerDay: m })}
                        className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                          form.mealsPerDay === m
                            ? 'bg-[#191C21] border-[var(--brand-accent)] text-white'
                            : 'bg-[#15161A] border-white/10 text-zinc-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Daily budget</p>
                  <select
                    value={form.dailyFoodBudget}
                    onChange={(e) => setForm({ ...form, dailyFoodBudget: e.target.value as FoodBudget })}
                    className="w-full h-10 px-3 rounded-xl bg-[#15161A] border border-white/12 text-xs font-medium text-white focus:outline-none focus:border-[var(--brand-accent)]"
                  >
                    <option value="budget">Budget (₹150–250)</option>
                    <option value="balanced">Balanced (₹250–450)</option>
                    <option value="flexible">Flexible (₹450+)</option>
                  </select>
                </div>

                <div>
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Cooking style</p>
                  <select
                    value={form.cookingPreference}
                    onChange={(e) => setForm({ ...form, cookingPreference: e.target.value as CookingPref })}
                    className="w-full h-10 px-3 rounded-xl bg-[#15161A] border border-white/12 text-xs font-medium text-white focus:outline-none focus:border-[var(--brand-accent)]"
                  >
                    <option value="no_cook">Quick / no-cook</option>
                    <option value="simple_home">Simple home cooking</option>
                    <option value="full_prep">Full meal prep</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--brand-accent)' }}>
                <Heart size={14} /> Membership
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Pick your {sharedDemo.branding.gymName} plan
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Demo selection — no payment card or gateway required.
              </p>
            </div>

            <div className="space-y-3">
              {activePlans.map((plan) => {
                const selected = form.selectedPlanId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setForm({ ...form, selectedPlanId: plan.id })}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#191C21] border-[var(--brand-accent)] shadow-lg'
                        : 'bg-[#15161A] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-lg text-white">{plan.name}</span>
                          {plan.badge && (
                            <span
                              className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: 'var(--brand-accent)',
                                color: 'var(--brand-accent-contrast)',
                              }}
                            >
                              {plan.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{plan.durationDays} days access</p>
                      </div>
                      <div className="text-right">
                        <div className="font-display font-bold text-xl text-white">
                          {formatInr(plan.priceInr)}
                        </div>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="text-xs text-zinc-300 flex items-center gap-2">
                          <Zap size={12} style={{ color: 'var(--brand-accent)' }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom CTA Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-20 bg-[#0B0B0D]/95 backdrop-blur-md border-t border-white/10 pb-safe">
        <div className="max-w-xl mx-auto px-5 py-3.5 flex items-center gap-3">
          {isEditing && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="h-12 px-5 rounded-2xl border border-white/15 bg-[#15161A] text-sm font-semibold text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="flex-1 h-12 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer shadow-lg"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            {step === TOTAL_STEPS ? (
              <>
                <Sparkles size={18} />
                <span>{isEditing ? 'Save & Regenerate My Plan' : 'Build My Personal Plan'}</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};
