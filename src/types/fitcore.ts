export type UserRole = 'member' | 'owner';

export interface SessionUser {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export type FitnessGoal =
  | 'lose_weight'
  | 'build_muscle'
  | 'become_stronger'
  | 'improve_stamina'
  | 'stay_fit';

export type ExperienceLevel =
  | 'completely_new'
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type OccupationType = 'student' | 'working_professional';
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
export type SleepHabit = 'under_6' | '6_to_7' | '7_to_8' | 'over_8';
export type WorkoutTimePref = 'morning' | 'afternoon' | 'evening' | 'flexible';
export type ExerciseStyle = 'strength' | 'bodyweight' | 'cardio' | 'mixed';
export type EquipmentAccess = 'full_gym' | 'dumbbells_basic' | 'bodyweight_only';

export type DietaryType = 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian';
export type FoodBudget = 'budget' | 'balanced' | 'flexible';
export type CookingPref = 'no_cook' | 'simple_home' | 'full_prep';

export interface MemberOnboardingProfile {
  completed: boolean;
  // Personal info
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  // Goals
  primaryGoal: FitnessGoal;
  secondaryGoals: FitnessGoal[];
  // Experience
  experienceLevel: ExperienceLevel;
  previousExperienceNote: string;
  // Daily lifestyle
  occupation: OccupationType;
  activityLevel: ActivityLevel;
  sleepHabit: SleepHabit;
  availableTimeSlot: WorkoutTimePref;
  // Workout preferences
  preferredDays: string[]; // ['Mon', 'Tue', ...]
  daysPerWeek: number;
  workoutDurationMin: 25 | 40 | 60 | 75;
  morningOrEvening: 'morning' | 'evening';
  exercisePreference: ExerciseStyle;
  equipment: EquipmentAccess;
  // Physical limitations
  limitations: string[];
  exercisesToAvoid: string[];
  customLimitationNote: string;
  // Food preferences
  dietaryType: DietaryType;
  foodAllergies: string[];
  favouriteFoods: string[];
  foodsToAvoid: string[];
  mealsPerDay: 3 | 4 | 5;
  dailyFoodBudget: FoodBudget;
  cookingPreference: CookingPref;
  // Membership selected
  selectedPlanId: string;
}

export interface ExerciseIllustrationKey {
  type:
    | 'squat'
    | 'pushup'
    | 'row'
    | 'plank'
    | 'lunge'
    | 'press'
    | 'deadlift'
    | 'curl'
    | 'cardio'
    | 'stretch'
    | 'bridge';
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  muscleGroup: string;
  instructions: string;
  beginnerTip: string;
  illustration: ExerciseIllustrationKey['type'];
  substitutedFor?: string;
}

export interface DailyWorkoutPlan {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dayLabel: string;
  title: string;
  focus: string;
  isRestDay: boolean;
  estimatedMinutes: number;
  warmupNote: string;
  exercises: WorkoutExercise[];
}

export interface ExerciseLogEntry {
  exerciseId: string;
  exerciseName: string;
  completed: boolean;
  weightKg: number;
  repsDone: number;
}

export interface CompletedWorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  dayTitle: string;
  durationMinutes: number;
  exercisesCompleted: number;
  totalExercises: number;
  entries: ExerciseLogEntry[];
  notes?: string;
}

export type MealSlot = 'breakfast' | 'lunch' | 'evening_snack' | 'dinner' | 'post_workout';

export interface MealOption {
  id: string;
  slot: MealSlot;
  name: string;
  portion: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  prepMinutes: number;
  estimatedCostInr: number;
  dietTags: DietaryType[];
  allergens: string[];
  ingredients: string[];
  simpleTip: string;
}

export interface DailyNutritionState {
  date: string;
  meals: Record<MealSlot, MealOption | null>;
  completedSlots: MealSlot[];
  waterMl: number;
  waterGoalMl: number;
  guidanceNote: string;
}

export interface WeightRecord {
  id: string;
  date: string;
  weightKg: number;
}

export interface MilestoneRecord {
  id: string;
  date: string;
  title: string;
  category: 'strength' | 'consistency' | 'body' | 'stamina';
}

// Shared Gym / Owner & Demo Domain Types
export interface GymBranding {
  gymId: string;
  gymName: string;
  tagline: string;
  logoUrl: string; // data URL or empty for icon badge
  logoPreset: 'flame' | 'dumbbell' | 'zap' | 'shield';
  accentColor: string;
  phone: string;
  email: string;
  address: string;
  openingHours: string;
}

export interface MembershipPlan {
  id: string;
  gymId: string;
  name: string;
  durationDays: number;
  priceInr: number;
  badge?: string;
  features: string[];
  isActive: boolean;
}

export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type MemberStatus = 'active' | 'expiring_soon' | 'expired';

export interface DemoMemberRecord {
  id: string;
  gymId: string;
  fullName: string;
  email: string;
  phone: string;
  planId: string;
  planName: string;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  paymentStatus: PaymentStatus;
  lastAttendedDate: string | null;
  streakDays: number;
  goalSummary: string;
  reminderMessage?: string;
  isCurrentUser?: boolean;
}

export interface AttendanceRecord {
  id: string;
  gymId: string;
  memberId: string;
  memberName: string;
  date: string; // YYYY-MM-DD
  checkInTime: string; // HH:mm
}

export interface PaymentRecord {
  id: string;
  gymId: string;
  memberId: string;
  memberName: string;
  planName: string;
  amountInr: number;
  status: 'paid' | 'pending';
  method: 'UPI' | 'Card' | 'Cash';
  date: string; // YYYY-MM-DD
}

export interface AnnouncementRecord {
  id: string;
  gymId: string;
  title: string;
  message: string;
  category: 'update' | 'holiday' | 'offer';
  createdAt: string;
}

export interface RenewalRequestRecord {
  id: string;
  gymId: string;
  memberId: string;
  memberName: string;
  currentPlanId: string;
  currentPlanName: string;
  requestedAt: string;
  status: 'pending' | 'approved';
}

export interface SharedDemoState {
  branding: GymBranding;
  plans: MembershipPlan[];
  members: DemoMemberRecord[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  announcements: AnnouncementRecord[];
  renewalRequests: RenewalRequestRecord[];
}

export interface LocalMemberState {
  profile: MemberOnboardingProfile;
  weeklyPlan: DailyWorkoutPlan[];
  workoutLogs: CompletedWorkoutLog[];
  activeSessionProgress: Record<string, ExerciseLogEntry>;
  nutritionByDate: Record<string, DailyNutritionState>;
  weightHistory: WeightRecord[];
  milestones: MilestoneRecord[];
}
