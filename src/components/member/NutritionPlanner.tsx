import React from 'react';
import {
  Check,
  Clock,
  Droplets,
  IndianRupee,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { MealSlot } from '../../types/fitcore';

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  evening_snack: 'Evening Snack',
  dinner: 'Dinner',
  post_workout: 'Post-Workout Mini Meal',
};

export const NutritionPlanner: React.FC = () => {
  const {
    memberState,
    todayNutrition,
    toggleMealCompleted,
    replaceMealSlot,
    adjustWaterIntake,
  } = useFitcore();

  if (!memberState || !todayNutrition) return null;

  const activeSlots = (Object.keys(todayNutrition.meals) as MealSlot[]).filter(
    (slot) => todayNutrition.meals[slot] !== null
  );

  const totals = activeSlots.reduce(
    (acc, slot) => {
      const m = todayNutrition.meals[slot];
      if (!m) return acc;
      acc.calories += m.calories;
      acc.protein += m.proteinG;
      acc.carbs += m.carbsG;
      acc.cost += m.estimatedCostInr;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, cost: 0 }
  );

  const waterPct = Math.min(100, Math.round((todayNutrition.waterMl / todayNutrition.waterGoalMl) * 100));

  return (
    <div className="space-y-5 animate-fade-up pb-6">
      <div className="pt-1">
        <h1 className="font-display text-2xl font-bold">Today’s Food Plan</h1>
        <p className="text-xs text-zinc-400 mt-0.5 capitalize">
          {memberState.profile.dietaryType.replace('_', '-')} • Practical Indian meals
        </p>
      </div>

      {/* Simple Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-zinc-400">Est. Energy</div>
          <div className="font-display text-lg font-bold mt-0.5">{totals.calories} kcal</div>
        </div>
        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-zinc-400">Protein</div>
          <div className="font-display text-lg font-bold mt-0.5" style={{ color: 'var(--brand-accent)' }}>
            {totals.protein}g
          </div>
        </div>
        <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-zinc-400">Est. Daily Cost</div>
          <div className="font-display text-lg font-bold mt-0.5">₹{totals.cost}</div>
        </div>
      </div>

      {/* General Guidance Note */}
      <div className="rounded-2xl bg-[#15161A] border border-white/10 p-4 flex items-start gap-3">
        <Sparkles size={17} style={{ color: 'var(--brand-accent)' }} className="shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-300 leading-relaxed">{todayNutrition.guidanceNote}</p>
      </div>

      {/* Water Intake Tracker */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center text-sky-300">
              <Droplets size={18} />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm">Water Intake</h2>
              <p className="text-xs text-zinc-400">
                {(todayNutrition.waterMl / 1000).toFixed(2)}L of {(todayNutrition.waterGoalMl / 1000).toFixed(2)}L goal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustWaterIntake(-250)}
              className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/14 flex items-center justify-center cursor-pointer"
              aria-label="Remove 250ml water"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              onClick={() => adjustWaterIntake(250)}
              className="px-3 h-9 rounded-xl bg-sky-400 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} />
              <span>250ml</span>
            </button>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-400 transition-all duration-300"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </section>

      {/* Meal Cards */}
      <div className="space-y-3">
        {activeSlots.map((slot) => {
          const meal = todayNutrition.meals[slot];
          if (!meal) return null;
          const isDone = todayNutrition.completedSlots.includes(slot);

          return (
            <div
              key={slot}
              className={`rounded-3xl border p-4 transition-all ${
                isDone
                  ? 'bg-[#171E12] border-[var(--brand-accent)]/45'
                  : 'bg-[#15161A] border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--brand-accent)' }}
                  >
                    {SLOT_LABELS[slot]}
                  </span>
                  <h3 className="font-display font-bold text-base text-white mt-0.5">
                    {meal.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">{meal.portion}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleMealCompleted(slot)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 cursor-pointer transition-all ${
                    isDone ? 'border-transparent' : 'border-white/20 bg-white/5'
                  }`}
                  style={
                    isDone
                      ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                      : undefined
                  }
                  aria-label={`Mark ${SLOT_LABELS[slot]} completed`}
                >
                  <Check size={17} strokeWidth={2.8} />
                </button>
              </div>

              {/* Simple Nutrition & Budget Badges */}
              <div className="flex flex-wrap gap-2 mt-3 text-[11px]">
                <span className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-200 font-semibold">
                  {meal.proteinG}g protein
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-300">
                  {meal.calories} kcal
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-300 flex items-center gap-1">
                  <Clock size={11} /> {meal.prepMinutes}m prep
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0F1013] border border-white/6 text-zinc-300 flex items-center gap-0.5">
                  <IndianRupee size={11} /> {meal.estimatedCostInr}
                </span>
              </div>

              <p className="text-xs text-zinc-400 mt-3 leading-relaxed flex items-start gap-2">
                <Utensils size={13} className="shrink-0 mt-0.5 text-zinc-500" />
                <span>{meal.simpleTip}</span>
              </p>

              <div className="mt-3 pt-3 border-t border-white/8 flex items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-500 truncate">
                  {meal.ingredients.join(' • ')}
                </span>
                <button
                  type="button"
                  onClick={() => replaceMealSlot(slot)}
                  className="px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <RefreshCw size={12} />
                  <span>Replace Meal</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
