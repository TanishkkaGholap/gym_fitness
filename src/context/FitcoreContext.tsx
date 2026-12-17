import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AnnouncementRecord,
  AttendanceRecord,
  CompletedWorkoutLog,
  DailyNutritionState,
  DemoMemberRecord,
  ExerciseLogEntry,
  GymBranding,
  LocalMemberState,
  MealOption,
  MealSlot,
  MemberOnboardingProfile,
  MembershipPlan,
  MilestoneRecord,
  PaymentRecord,
  RenewalRequestRecord,
  SessionUser,
  SharedDemoState,
  UserRole,
} from '../types/fitcore';
import { createInitialDemoState } from '../lib/demoSeed';
import { addDaysISO, calculateStreak, todayISO } from '../lib/dateUtils';
import { DEMO_GYM_ID } from '../lib/supabase';
import {
  fetchDemoStateFromSupabase,
  SyncStatus,
  syncAnnouncementToSupabase,
  syncAttendanceToSupabase,
  syncBrandingToSupabase,
  syncDemoMemberToSupabase,
  syncPaymentToSupabase,
  syncPlanToSupabase,
  syncRenewalToSupabase,
} from '../lib/supabaseSync';
import { generateWeeklyWorkoutPlan } from '../lib/workoutEngine';
import { generateDailyNutritionPlan, getCompliantMealsForSlot } from '../lib/nutritionEngine';

const SESSION_KEY = 'fitcore_session_v1';
const SHARED_DEMO_KEY = 'fitcore_shared_demo_v1';
const PRIVATE_MEMBER_PREFIX = 'fitcore_private_member_v1_';

export const DEFAULT_ONBOARDING_PROFILE: MemberOnboardingProfile = {
  completed: false,
  age: 25,
  heightCm: 170,
  currentWeightKg: 72,
  targetWeightKg: 68,
  primaryGoal: 'stay_fit',
  secondaryGoals: [],
  experienceLevel: 'beginner',
  previousExperienceNote: '',
  occupation: 'working_professional',
  activityLevel: 'lightly_active',
  sleepHabit: '7_to_8',
  availableTimeSlot: 'morning',
  preferredDays: ['Mon', 'Tue', 'Thu', 'Fri'],
  daysPerWeek: 4,
  workoutDurationMin: 40,
  morningOrEvening: 'morning',
  exercisePreference: 'mixed',
  equipment: 'full_gym',
  limitations: [],
  exercisesToAvoid: [],
  customLimitationNote: '',
  dietaryType: 'vegetarian',
  foodAllergies: [],
  favouriteFoods: ['Dal & Roti', 'Paneer', 'Poha'],
  foodsToAvoid: [],
  mealsPerDay: 4,
  dailyFoodBudget: 'balanced',
  cookingPreference: 'simple_home',
  selectedPlanId: 'plan-quarterly',
};

function getContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#0B0B0D';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#0B0B0D' : '#FFFFFF';
}

function createInitialMemberState(profile: MemberOnboardingProfile): LocalMemberState {
  const today = todayISO();
  return {
    profile,
    weeklyPlan: generateWeeklyWorkoutPlan(profile),
    workoutLogs: [
      {
        id: 'log-welcome-1',
        date: addDaysISO(today, -3),
        dayTitle: 'Full Body Starter',
        durationMinutes: 35,
        exercisesCompleted: 4,
        totalExercises: 4,
        entries: [
          { exerciseId: 'ex-goblet-squat', exerciseName: 'Goblet Squat', completed: true, weightKg: 10, repsDone: 12 },
          { exerciseId: 'ex-pushup-incline', exerciseName: 'Incline / Knee Push-Up', completed: true, weightKg: 0, repsDone: 10 },
        ],
      },
    ],
    activeSessionProgress: {},
    nutritionByDate: {
      [today]: generateDailyNutritionPlan(profile, today),
    },
    weightHistory: [
      { id: 'w-init-1', date: addDaysISO(today, -14), weightKg: Number((profile.currentWeightKg + 0.8).toFixed(1)) },
      { id: 'w-init-2', date: addDaysISO(today, -7), weightKg: Number((profile.currentWeightKg + 0.4).toFixed(1)) },
      { id: 'w-init-3', date: today, weightKg: profile.currentWeightKg },
    ],
    milestones: [
      {
        id: 'ms-1',
        date: today,
        title: 'Joined & set up personalised FITCORE plan',
        category: 'consistency',
      },
    ],
  };
}

interface FitcoreContextValue {
  session: SessionUser | null;
  syncStatus: SyncStatus;
  sharedDemo: SharedDemoState;
  memberState: LocalMemberState | null;
  currentMemberRecord: DemoMemberRecord | null;
  memberAttendanceDates: string[];
  memberStreak: number;
  hasMarkedAttendanceToday: boolean;
  todayNutrition: DailyNutritionState | null;
  login: (role: UserRole, fullName: string, email: string, phone: string) => void;
  logout: () => void;
  completeOnboarding: (profile: MemberOnboardingProfile) => void;
  markTodayAttendance: () => { ok: boolean; message: string };
  updateExerciseProgress: (entry: ExerciseLogEntry) => void;
  finishTodayWorkout: (dayTitle: string, durationMinutes: number, totalExercises: number) => void;
  toggleMealCompleted: (slot: MealSlot) => void;
  replaceMealSlot: (slot: MealSlot) => MealOption | null;
  adjustWaterIntake: (deltaMl: number) => void;
  recordWeight: (weightKg: number) => void;
  addMilestone: (title: string, category: MilestoneRecord['category']) => void;
  requestMembershipRenewal: () => void;
  // Owner actions
  updateBranding: (branding: GymBranding) => void;
  addMemberByOwner: (input: { fullName: string; email: string; phone: string; planId: string; paymentStatus: 'paid' | 'pending' }) => void;
  updateMemberByOwner: (memberId: string, updates: Partial<DemoMemberRecord>) => void;
  savePlanByOwner: (plan: MembershipPlan) => void;
  recordPaymentByOwner: (input: { memberId: string; amountInr: number; method: PaymentRecord['method']; status: 'paid' | 'pending' }) => void;
  markPaymentPaid: (paymentId: string) => void;
  extendMemberMembership: (memberId: string, extraDays?: number, renewalRequestId?: string) => void;
  sendMemberReminder: (memberId: string, message: string) => void;
  publishAnnouncement: (input: { title: string; message: string; category: AnnouncementRecord['category'] }) => void;
  resetDemoWorkspace: () => void;
}

const FitcoreContext = createContext<FitcoreContextValue | null>(null);

export const FitcoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SessionUser | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  });

  const [sharedDemo, setSharedDemo] = useState<SharedDemoState>(() => {
    try {
      const raw = localStorage.getItem(SHARED_DEMO_KEY);
      return raw ? (JSON.parse(raw) as SharedDemoState) : createInitialDemoState();
    } catch {
      return createInitialDemoState();
    }
  });

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local_fallback');

  const [memberState, setMemberState] = useState<LocalMemberState | null>(() => {
    if (!session || session.role !== 'member') return null;
    try {
      const raw = localStorage.getItem(PRIVATE_MEMBER_PREFIX + session.id);
      return raw ? (JSON.parse(raw) as LocalMemberState) : createInitialMemberState(DEFAULT_ONBOARDING_PROFILE);
    } catch {
      return createInitialMemberState(DEFAULT_ONBOARDING_PROFILE);
    }
  });

  // Load demo data from Supabase if schema has been executed
  useEffect(() => {
    let active = true;
    fetchDemoStateFromSupabase().then(({ partialState, status }) => {
      if (!active) return;
      setSyncStatus(status);
      if (status === 'connected' && Object.keys(partialState).length > 0) {
        setSharedDemo((prev) => ({
          ...prev,
          ...partialState,
          // Keep locally registered current demo member if not yet in remote
          members: partialState.members
            ? mergeCurrentUserIntoMembers(partialState.members, prev.members)
            : prev.members,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist sharedDemo locally
  useEffect(() => {
    try {
      localStorage.setItem(SHARED_DEMO_KEY, JSON.stringify(sharedDemo));
    } catch {
      // ignore storage quota errors
    }
  }, [sharedDemo]);

  // Apply dynamic Gym Branding accent color to root CSS variables
  useEffect(() => {
    const accent = sharedDemo.branding.accentColor || '#C5FA35';
    document.documentElement.style.setProperty('--brand-accent', accent);
    document.documentElement.style.setProperty('--brand-accent-contrast', getContrastText(accent));
  }, [sharedDemo.branding.accentColor]);

  // Persist private member state locally (never unauthenticated to Supabase)
  useEffect(() => {
    if (session?.role === 'member' && memberState) {
      try {
        localStorage.setItem(PRIVATE_MEMBER_PREFIX + session.id, JSON.stringify(memberState));
      } catch {
        // ignore
      }
    }
  }, [session, memberState]);

  const login = (role: UserRole, fullName: string, email: string, phone: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const userId = `${role}-${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;
    const newSession: SessionUser = {
      id: userId,
      role,
      fullName: fullName.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);

    if (role === 'member') {
      const existingRaw = localStorage.getItem(PRIVATE_MEMBER_PREFIX + userId);
      if (existingRaw) {
        setMemberState(JSON.parse(existingRaw) as LocalMemberState);
      } else {
        setMemberState(createInitialMemberState(DEFAULT_ONBOARDING_PROFILE));
      }
    } else {
      setMemberState(null);
    }
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setMemberState(null);
  };

  const currentMemberRecord = useMemo(() => {
    if (!session || session.role !== 'member') return null;
    return (
      sharedDemo.members.find((m) => m.id === session.id || m.email.toLowerCase() === session.email.toLowerCase()) ||
      null
    );
  }, [session, sharedDemo.members]);

  const completeOnboarding = (profile: MemberOnboardingProfile) => {
    if (!session) return;
    const finalized: MemberOnboardingProfile = { ...profile, completed: true };
    const today = todayISO();
    const weeklyPlan = generateWeeklyWorkoutPlan(finalized);
    const todayDiet = generateDailyNutritionPlan(finalized, today);

    setMemberState((prev) => {
      const base = prev || createInitialMemberState(finalized);
      const updatedWeights = [...base.weightHistory];
      if (!updatedWeights.some((w) => w.date === today)) {
        updatedWeights.push({ id: `w-${Date.now()}`, date: today, weightKg: finalized.currentWeightKg });
      } else {
        const idx = updatedWeights.findIndex((w) => w.date === today);
        updatedWeights[idx] = { ...updatedWeights[idx], weightKg: finalized.currentWeightKg };
      }
      return {
        ...base,
        profile: finalized,
        weeklyPlan,
        nutritionByDate: {
          ...base.nutritionByDate,
          [today]: todayDiet,
        },
        weightHistory: updatedWeights,
      };
    });

    // Sync safe non-sensitive membership card to sharedDemo & Supabase demo roster
    const selectedPlan =
      sharedDemo.plans.find((p) => p.id === finalized.selectedPlanId) || sharedDemo.plans[0];
    const goalLabelMap: Record<MemberOnboardingProfile['primaryGoal'], string> = {
      lose_weight: 'Lose weight',
      build_muscle: 'Build muscle',
      become_stronger: 'Become stronger',
      improve_stamina: 'Improve stamina',
      stay_fit: 'Stay fit',
    };

    const existing = sharedDemo.members.find(
      (m) => m.id === session.id || m.email.toLowerCase() === session.email.toLowerCase()
    );

    const demoRecord: DemoMemberRecord = existing
      ? {
          ...existing,
          fullName: session.fullName,
          phone: session.phone,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          goalSummary: goalLabelMap[finalized.primaryGoal],
          isCurrentUser: true,
        }
      : {
          id: session.id,
          gymId: DEMO_GYM_ID,
          fullName: session.fullName,
          email: session.email,
          phone: session.phone,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          startDate: today,
          expiryDate: addDaysISO(today, selectedPlan.durationDays),
          paymentStatus: 'paid',
          lastAttendedDate: null,
          streakDays: 0,
          goalSummary: goalLabelMap[finalized.primaryGoal],
          isCurrentUser: true,
        };

    setSharedDemo((prev) => {
      const exists = prev.members.some((m) => m.id === demoRecord.id);
      const members = exists
        ? prev.members.map((m) => (m.id === demoRecord.id ? demoRecord : m))
        : [demoRecord, ...prev.members];

      // Also record an initial demo payment if brand new member
      const payments = exists
        ? prev.payments
        : [
            {
              id: `pay-${Date.now()}`,
              gymId: DEMO_GYM_ID,
              memberId: demoRecord.id,
              memberName: demoRecord.fullName,
              planName: selectedPlan.name,
              amountInr: selectedPlan.priceInr,
              status: 'paid' as const,
              method: 'UPI' as const,
              date: today,
            },
            ...prev.payments,
          ];

      return { ...prev, members, payments };
    });

    syncDemoMemberToSupabase(demoRecord);
  };

  const memberAttendanceDates = useMemo(() => {
    if (!session) return [];
    const targetId = currentMemberRecord?.id || session.id;
    return sharedDemo.attendance
      .filter((a) => a.memberId === targetId)
      .map((a) => a.date)
      .sort();
  }, [session, currentMemberRecord, sharedDemo.attendance]);

  const memberStreak = useMemo(() => calculateStreak(memberAttendanceDates), [memberAttendanceDates]);

  const hasMarkedAttendanceToday = useMemo(
    () => memberAttendanceDates.includes(todayISO()),
    [memberAttendanceDates]
  );

  const markTodayAttendance = (): { ok: boolean; message: string } => {
    if (!session) return { ok: false, message: 'Please sign in first.' };
    const today = todayISO();
    const memberId = currentMemberRecord?.id || session.id;

    if (sharedDemo.attendance.some((a) => a.memberId === memberId && a.date === today)) {
      return { ok: false, message: "You've already marked today's attendance!" };
    }

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const newRecord: AttendanceRecord = {
      id: `att-${memberId}-${today}`,
      gymId: DEMO_GYM_ID,
      memberId,
      memberName: session.fullName,
      date: today,
      checkInTime: nowTime,
    };

    const newStreak = calculateStreak([...memberAttendanceDates, today]);

    setSharedDemo((prev) => ({
      ...prev,
      attendance: [newRecord, ...prev.attendance],
      members: prev.members.map((m) =>
        m.id === memberId
          ? { ...m, lastAttendedDate: today, streakDays: newStreak }
          : m
      ),
    }));

    syncAttendanceToSupabase(newRecord);
    return {
      ok: true,
      message: `Checked in! ${newStreak}-day streak active.`,
    };
  };

  const updateExerciseProgress = (entry: ExerciseLogEntry) => {
    setMemberState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        activeSessionProgress: {
          ...prev.activeSessionProgress,
          [entry.exerciseId]: entry,
        },
      };
    });
  };

  const finishTodayWorkout = (dayTitle: string, durationMinutes: number, totalExercises: number) => {
    setMemberState((prev) => {
      if (!prev) return prev;
      const entries = Object.values(prev.activeSessionProgress);
      const completedCount = entries.filter((e) => e.completed).length || totalExercises;
      const newLog: CompletedWorkoutLog = {
        id: `wlog-${Date.now()}`,
        date: todayISO(),
        dayTitle,
        durationMinutes,
        exercisesCompleted: completedCount,
        totalExercises,
        entries,
      };
      return {
        ...prev,
        workoutLogs: [newLog, ...prev.workoutLogs],
        activeSessionProgress: {},
      };
    });
  };

  const todayNutrition = useMemo(() => {
    if (!memberState) return null;
    const today = todayISO();
    if (memberState.nutritionByDate[today]) {
      return memberState.nutritionByDate[today];
    }
    return generateDailyNutritionPlan(memberState.profile, today);
  }, [memberState]);

  const ensureTodayNutrition = (state: LocalMemberState): DailyNutritionState => {
    const today = todayISO();
    return state.nutritionByDate[today] || generateDailyNutritionPlan(state.profile, today);
  };

  const toggleMealCompleted = (slot: MealSlot) => {
    const today = todayISO();
    setMemberState((prev) => {
      if (!prev) return prev;
      const current = ensureTodayNutrition(prev);
      const exists = current.completedSlots.includes(slot);
      const completedSlots = exists
        ? current.completedSlots.filter((s) => s !== slot)
        : [...current.completedSlots, slot];
      return {
        ...prev,
        nutritionByDate: {
          ...prev.nutritionByDate,
          [today]: { ...current, completedSlots },
        },
      };
    });
  };

  const replaceMealSlot = (slot: MealSlot): MealOption | null => {
    if (!memberState) return null;
    const today = todayISO();
    const current = ensureTodayNutrition(memberState);
    const options = getCompliantMealsForSlot(slot, memberState.profile);
    if (options.length <= 1) return current.meals[slot];

    const currentId = current.meals[slot]?.id;
    const currentIndex = options.findIndex((o) => o.id === currentId);
    const nextMeal = options[(currentIndex + 1) % options.length];

    setMemberState((prev) => {
      if (!prev) return prev;
      const base = ensureTodayNutrition(prev);
      return {
        ...prev,
        nutritionByDate: {
          ...prev.nutritionByDate,
          [today]: {
            ...base,
            meals: {
              ...base.meals,
              [slot]: nextMeal,
            },
          },
        },
      };
    });

    return nextMeal;
  };

  const adjustWaterIntake = (deltaMl: number) => {
    const today = todayISO();
    setMemberState((prev) => {
      if (!prev) return prev;
      const current = ensureTodayNutrition(prev);
      const nextWater = Math.max(0, Math.min(6000, current.waterMl + deltaMl));
      return {
        ...prev,
        nutritionByDate: {
          ...prev.nutritionByDate,
          [today]: { ...current, waterMl: nextWater },
        },
      };
    });
  };

  const recordWeight = (weightKg: number) => {
    const today = todayISO();
    setMemberState((prev) => {
      if (!prev) return prev;
      const filtered = prev.weightHistory.filter((w) => w.date !== today);
      const updated = [...filtered, { id: `w-${Date.now()}`, date: today, weightKg }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      return {
        ...prev,
        profile: { ...prev.profile, currentWeightKg: weightKg },
        weightHistory: updated,
      };
    });
  };

  const addMilestone = (title: string, category: MilestoneRecord['category']) => {
    setMemberState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        milestones: [
          { id: `ms-${Date.now()}`, date: todayISO(), title, category },
          ...prev.milestones,
        ],
      };
    });
  };

  const requestMembershipRenewal = () => {
    if (!session || !currentMemberRecord) return;
    const alreadyPending = sharedDemo.renewalRequests.some(
      (r) => r.memberId === currentMemberRecord.id && r.status === 'pending'
    );
    if (alreadyPending) return;

    const req: RenewalRequestRecord = {
      id: `ren-${Date.now()}`,
      gymId: DEMO_GYM_ID,
      memberId: currentMemberRecord.id,
      memberName: currentMemberRecord.fullName,
      currentPlanId: currentMemberRecord.planId,
      currentPlanName: currentMemberRecord.planName,
      requestedAt: todayISO(),
      status: 'pending',
    };

    setSharedDemo((prev) => ({
      ...prev,
      renewalRequests: [req, ...prev.renewalRequests],
    }));

    syncRenewalToSupabase(req);
  };

  // Owner Actions
  const updateBranding = (branding: GymBranding) => {
    setSharedDemo((prev) => ({ ...prev, branding }));
    syncBrandingToSupabase(branding);
  };

  const addMemberByOwner = (input: {
    fullName: string;
    email: string;
    phone: string;
    planId: string;
    paymentStatus: 'paid' | 'pending';
  }) => {
    const plan = sharedDemo.plans.find((p) => p.id === input.planId) || sharedDemo.plans[0];
    const today = todayISO();
    const newMember: DemoMemberRecord = {
      id: `mem-${Date.now()}`,
      gymId: DEMO_GYM_ID,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      planId: plan.id,
      planName: plan.name,
      startDate: today,
      expiryDate: addDaysISO(today, plan.durationDays),
      paymentStatus: input.paymentStatus,
      lastAttendedDate: null,
      streakDays: 0,
      goalSummary: 'Stay fit',
    };

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      gymId: DEMO_GYM_ID,
      memberId: newMember.id,
      memberName: newMember.fullName,
      planName: plan.name,
      amountInr: plan.priceInr,
      status: input.paymentStatus,
      method: 'UPI',
      date: today,
    };

    setSharedDemo((prev) => ({
      ...prev,
      members: [newMember, ...prev.members],
      payments: [newPayment, ...prev.payments],
    }));

    syncDemoMemberToSupabase(newMember);
    syncPaymentToSupabase(newPayment);
  };

  const updateMemberByOwner = (memberId: string, updates: Partial<DemoMemberRecord>) => {
    let updatedMember: DemoMemberRecord | null = null;
    setSharedDemo((prev) => {
      const members = prev.members.map((m) => {
        if (m.id !== memberId) return m;
        let nextPlanName = m.planName;
        let nextExpiry = updates.expiryDate ?? m.expiryDate;
        if (updates.planId && updates.planId !== m.planId) {
          const foundPlan = prev.plans.find((p) => p.id === updates.planId);
          if (foundPlan) {
            nextPlanName = foundPlan.name;
            nextExpiry = addDaysISO(todayISO(), foundPlan.durationDays);
          }
        }
        updatedMember = {
          ...m,
          ...updates,
          planName: nextPlanName,
          expiryDate: nextExpiry,
        };
        return updatedMember;
      });
      return { ...prev, members };
    });
    if (updatedMember) syncDemoMemberToSupabase(updatedMember);
  };

  const savePlanByOwner = (plan: MembershipPlan) => {
    setSharedDemo((prev) => {
      const exists = prev.plans.some((p) => p.id === plan.id);
      const plans = exists
        ? prev.plans.map((p) => (p.id === plan.id ? plan : p))
        : [...prev.plans, plan];
      return { ...prev, plans };
    });
    syncPlanToSupabase(plan);
  };

  const recordPaymentByOwner = (input: {
    memberId: string;
    amountInr: number;
    method: PaymentRecord['method'];
    status: 'paid' | 'pending';
  }) => {
    const member = sharedDemo.members.find((m) => m.id === input.memberId);
    if (!member) return;
    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      gymId: DEMO_GYM_ID,
      memberId: member.id,
      memberName: member.fullName,
      planName: member.planName,
      amountInr: input.amountInr,
      status: input.status,
      method: input.method,
      date: todayISO(),
    };
    setSharedDemo((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
      members: prev.members.map((m) =>
        m.id === member.id
          ? { ...m, paymentStatus: input.status === 'paid' ? 'paid' : 'pending' }
          : m
      ),
    }));
    syncPaymentToSupabase(payment);
  };

  const markPaymentPaid = (paymentId: string) => {
    let targetPayment: PaymentRecord | null = null;
    setSharedDemo((prev) => {
      const payments = prev.payments.map((p) => {
        if (p.id !== paymentId) return p;
        targetPayment = { ...p, status: 'paid' };
        return targetPayment;
      });
      const members = targetPayment
        ? prev.members.map((m) =>
            m.id === targetPayment!.memberId ? { ...m, paymentStatus: 'paid' as const } : m
          )
        : prev.members;
      return { ...prev, payments, members };
    });
    if (targetPayment) syncPaymentToSupabase(targetPayment);
  };

  const extendMemberMembership = (memberId: string, extraDays?: number, renewalRequestId?: string) => {
    let updatedMember: DemoMemberRecord | null = null;
    let updatedRenewal: RenewalRequestRecord | null = null;

    setSharedDemo((prev) => {
      const members = prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const plan = prev.plans.find((p) => p.id === m.planId);
        const days = extraDays || plan?.durationDays || 30;
        const baseDate = m.expiryDate > todayISO() ? m.expiryDate : todayISO();
        updatedMember = {
          ...m,
          expiryDate: addDaysISO(baseDate, days),
          paymentStatus: 'paid',
          reminderMessage: undefined,
        };
        return updatedMember;
      });

      const renewalRequests = prev.renewalRequests.map((r) => {
        if ((renewalRequestId && r.id === renewalRequestId) || (!renewalRequestId && r.memberId === memberId && r.status === 'pending')) {
          updatedRenewal = { ...r, status: 'approved' };
          return updatedRenewal;
        }
        return r;
      });

      return { ...prev, members, renewalRequests };
    });

    if (updatedMember) syncDemoMemberToSupabase(updatedMember);
    if (updatedRenewal) syncRenewalToSupabase(updatedRenewal);
  };

  const sendMemberReminder = (memberId: string, message: string) => {
    let updatedMember: DemoMemberRecord | null = null;
    setSharedDemo((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        updatedMember = { ...m, reminderMessage: message };
        return updatedMember;
      }),
    }));
    if (updatedMember) syncDemoMemberToSupabase(updatedMember);
  };

  const publishAnnouncement = (input: {
    title: string;
    message: string;
    category: AnnouncementRecord['category'];
  }) => {
    const ann: AnnouncementRecord = {
      id: `ann-${Date.now()}`,
      gymId: DEMO_GYM_ID,
      title: input.title.trim(),
      message: input.message.trim(),
      category: input.category,
      createdAt: todayISO(),
    };
    setSharedDemo((prev) => ({
      ...prev,
      announcements: [ann, ...prev.announcements],
    }));
    syncAnnouncementToSupabase(ann);
  };

  const resetDemoWorkspace = () => {
    const fresh = createInitialDemoState();
    setSharedDemo(fresh);
    localStorage.setItem(SHARED_DEMO_KEY, JSON.stringify(fresh));
  };

  const value: FitcoreContextValue = {
    session,
    syncStatus,
    sharedDemo,
    memberState,
    currentMemberRecord,
    memberAttendanceDates,
    memberStreak,
    hasMarkedAttendanceToday,
    todayNutrition,
    login,
    logout,
    completeOnboarding,
    markTodayAttendance,
    updateExerciseProgress,
    finishTodayWorkout,
    toggleMealCompleted,
    replaceMealSlot,
    adjustWaterIntake,
    recordWeight,
    addMilestone,
    requestMembershipRenewal,
    updateBranding,
    addMemberByOwner,
    updateMemberByOwner,
    savePlanByOwner,
    recordPaymentByOwner,
    markPaymentPaid,
    extendMemberMembership,
    sendMemberReminder,
    publishAnnouncement,
    resetDemoWorkspace,
  };

  return <FitcoreContext.Provider value={value}>{children}</FitcoreContext.Provider>;
};

function mergeCurrentUserIntoMembers(remote: DemoMemberRecord[], local: DemoMemberRecord[]): DemoMemberRecord[] {
  const currentLocal = local.filter((m) => m.isCurrentUser || m.id.startsWith('member-'));
  const remoteIds = new Set(remote.map((r) => r.id));
  const extras = currentLocal.filter((c) => !remoteIds.has(c.id));
  return [...extras, ...remote];
}

export function useFitcore(): FitcoreContextValue {
  const ctx = useContext(FitcoreContext);
  if (!ctx) throw new Error('useFitcore must be used within FitcoreProvider');
  return ctx;
}
