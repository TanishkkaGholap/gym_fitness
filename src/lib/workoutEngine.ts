import {
  DailyWorkoutPlan,
  EquipmentAccess,
  ExerciseIllustrationKey,
  MemberOnboardingProfile,
  WorkoutExercise,
} from '../types/fitcore';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface ExerciseTemplate {
  id: string;
  name: string;
  muscleGroup: string;
  category: 'push' | 'pull' | 'legs' | 'core' | 'cardio' | 'mobility';
  equipment: EquipmentAccess[];
  difficulty: 'all' | 'intermediate_plus';
  jointStress: ('knee' | 'back' | 'shoulder' | 'wrist')[];
  instructions: string;
  beginnerTip: string;
  illustration: ExerciseIllustrationKey['type'];
}

const EXERCISE_LIBRARY: ExerciseTemplate[] = [
  {
    id: 'ex-goblet-squat',
    name: 'Goblet Squat',
    muscleGroup: 'Legs & Glutes',
    category: 'legs',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['knee'],
    instructions: 'Hold one dumbbell close to your chest, keep feet shoulder-width apart, sit back smoothly as if sitting in a chair, and stand tall.',
    beginnerTip: 'Keep your heels flat on the floor and only go as low as feels comfortable.',
    illustration: 'squat',
  },
  {
    id: 'ex-glute-bridge',
    name: 'Glute Bridge',
    muscleGroup: 'Glutes & Hamstrings',
    category: 'legs',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Lie on your back with knees bent and feet flat. Press through your heels to lift your hips until your body forms a straight line, then lower slowly.',
    beginnerTip: 'Very gentle on the knees — squeeze your glutes for 1 second at the top.',
    illustration: 'bridge',
  },
  {
    id: 'ex-leg-press',
    name: 'Seated Leg Press',
    muscleGroup: 'Legs',
    category: 'legs',
    equipment: ['full_gym'],
    difficulty: 'all',
    jointStress: ['knee'],
    instructions: 'Sit with your back flat against the pad, place feet shoulder-width on the plate, push smoothly without locking your knees, and return with control.',
    beginnerTip: 'Start with a light pin weight to learn the rhythm before adding plates.',
    illustration: 'squat',
  },
  {
    id: 'ex-bodyweight-squat',
    name: 'Chair-Assisted Bodyweight Squat',
    muscleGroup: 'Legs & Core',
    category: 'legs',
    equipment: ['bodyweight_only', 'dumbbells_basic', 'full_gym'],
    difficulty: 'all',
    jointStress: ['knee'],
    instructions: 'Stand in front of a bench or chair, reach hands forward for balance, tap your hips lightly down, and drive back up.',
    beginnerTip: 'Keep your chest proud and knees tracking over your middle toes.',
    illustration: 'squat',
  },
  {
    id: 'ex-step-back-lunge',
    name: 'Reverse Step Lunge',
    muscleGroup: 'Legs & Balance',
    category: 'legs',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: ['knee'],
    instructions: 'Step one foot backward, gently lower your back knee toward the floor, and push through your front heel to stand.',
    beginnerTip: 'Stepping backward is easier on knees than stepping forward.',
    illustration: 'lunge',
  },
  {
    id: 'ex-hamstring-curl',
    name: 'Seated Leg Curl / Hamstring Walkout',
    muscleGroup: 'Hamstrings',
    category: 'legs',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Controlled hamstring curls on the machine (or walk your heels out slowly from a glute bridge at home).',
    beginnerTip: 'Great knee-friendly leg builder with zero lower-back strain.',
    illustration: 'bridge',
  },
  {
    id: 'ex-rdl',
    name: 'Dumbbell Hip Hinge (RDL)',
    muscleGroup: 'Hamstrings & Back',
    category: 'legs',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['back'],
    instructions: 'Hold dumbbells in front of your thighs, soften your knees, push hips backward while keeping your back flat, and stand back up.',
    beginnerTip: 'Think of closing a car door with your hips rather than bending your waist.',
    illustration: 'deadlift',
  },
  {
    id: 'ex-pushup-incline',
    name: 'Incline / Knee Push-Up',
    muscleGroup: 'Chest & Arms',
    category: 'push',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: ['wrist', 'shoulder'],
    instructions: 'Place hands on an elevated bench (or floor on knees), keep body straight, lower your chest smoothly, and press back up.',
    beginnerTip: 'Higher bench angle = easier. Lower the angle as you get stronger!',
    illustration: 'pushup',
  },
  {
    id: 'ex-db-floor-press',
    name: 'Dumbbell Chest Press',
    muscleGroup: 'Chest & Triceps',
    category: 'push',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['shoulder'],
    instructions: 'Lie on a bench or mat with dumbbells at chest level, elbows angled comfortably at 45°, press weights up, and lower in 2 seconds.',
    beginnerTip: 'Keep your elbows slightly tucked rather than flared straight out.',
    illustration: 'press',
  },
  {
    id: 'ex-chest-press-machine',
    name: 'Seated Chest Press Machine',
    muscleGroup: 'Chest & Arms',
    category: 'push',
    equipment: ['full_gym'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Adjust the seat so handles align with mid-chest. Push handles forward smoothly and return slowly without letting weights slam.',
    beginnerTip: 'Super beginner-friendly and easy on the wrists.',
    illustration: 'press',
  },
  {
    id: 'ex-shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    muscleGroup: 'Shoulders',
    category: 'push',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['shoulder'],
    instructions: 'Sit upright, hold dumbbells at ear level, press straight overhead until arms are nearly straight, and lower gently.',
    beginnerTip: 'Avoid arching your lower back — brace your tummy lightly.',
    illustration: 'press',
  },
  {
    id: 'ex-lateral-raise',
    name: 'Light Lateral Raise',
    muscleGroup: 'Shoulders',
    category: 'push',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Hold light dumbbells at your sides and lift arms out like wings up to shoulder height, then lower slowly.',
    beginnerTip: 'Use light weights and avoid shrugging your neck.',
    illustration: 'press',
  },
  {
    id: 'ex-lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Upper Back',
    category: 'pull',
    equipment: ['full_gym'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Grip the bar slightly wider than shoulders, pull down toward your upper chest while squeezing your shoulder blades together.',
    beginnerTip: 'Lead with your elbows instead of pulling with your hands.',
    illustration: 'row',
  },
  {
    id: 'ex-db-row',
    name: 'One-Arm Supported Row',
    muscleGroup: 'Back & Posture',
    category: 'pull',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['back'],
    instructions: 'Rest one hand on a bench, keep your back flat, and pull the dumbbell toward your hip pocket.',
    beginnerTip: 'Think about putting your elbow behind you rather than lifting high.',
    illustration: 'row',
  },
  {
    id: 'ex-cable-row',
    name: 'Seated Cable Row / Band Row',
    muscleGroup: 'Mid Back',
    category: 'pull',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Sit tall with chest up, pull handles toward your belly button, pause briefly, and extend arms with control.',
    beginnerTip: 'Keep your shoulders relaxed down away from your ears.',
    illustration: 'row',
  },
  {
    id: 'ex-bicep-curl',
    name: 'Alternating Bicep Curl',
    muscleGroup: 'Arms',
    category: 'pull',
    equipment: ['full_gym', 'dumbbells_basic'],
    difficulty: 'all',
    jointStress: ['wrist'],
    instructions: 'Stand tall with elbows tucked at your sides, curl one dumbbell up toward your shoulder, and lower slowly.',
    beginnerTip: 'Keep your upper body still — no swinging needed.',
    illustration: 'curl',
  },
  {
    id: 'ex-superman-pull',
    name: 'Prone Back Angel (T-Y Pulls)',
    muscleGroup: 'Upper Back & Posture',
    category: 'pull',
    equipment: ['bodyweight_only', 'dumbbells_basic', 'full_gym'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Lie face down on a mat, lift chest slightly, and sweep arms gently into a Y and T shape squeezing your upper back.',
    beginnerTip: 'Zero equipment needed and great for desk-job posture!',
    illustration: 'row',
  },
  {
    id: 'ex-plank',
    name: 'Forearm Plank',
    muscleGroup: 'Core',
    category: 'core',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Rest on your forearms and toes (or knees), keep body in a straight line, and breathe steadily while bracing your tummy.',
    beginnerTip: 'Forearm planks protect your wrists completely.',
    illustration: 'plank',
  },
  {
    id: 'ex-dead-bug',
    name: 'Dead Bug Core Hold',
    muscleGroup: 'Core & Spine Support',
    category: 'core',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Lie on your back with knees bent at 90° and arms up. Slowly extend opposite arm and leg while keeping your lower back pressed to the mat.',
    beginnerTip: 'One of the safest core exercises for lower-back comfort.',
    illustration: 'plank',
  },
  {
    id: 'ex-brisk-incline-walk',
    name: 'Incline Walk / Marching Intervals',
    muscleGroup: 'Heart & Stamina',
    category: 'cardio',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Walk briskly at a slight treadmill incline (or march/step-touch briskly in place) at a pace where you can still speak short sentences.',
    beginnerTip: 'Low-impact on joints while burning steady energy.',
    illustration: 'cardio',
  },
  {
    id: 'ex-stationary-bike',
    name: 'Stationary Bike Intervals',
    muscleGroup: 'Cardio & Legs',
    category: 'cardio',
    equipment: ['full_gym'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Pedal at moderate pace for 60 seconds, then increase speed slightly for 30 seconds. Repeat smoothly.',
    beginnerTip: 'Adjust seat height so your knee has a slight soft bend at the bottom.',
    illustration: 'cardio',
  },
  {
    id: 'ex-mobility-flow',
    name: 'Full-Body Mobility & Stretch',
    muscleGroup: 'Recovery & Flexibility',
    category: 'mobility',
    equipment: ['full_gym', 'dumbbells_basic', 'bodyweight_only'],
    difficulty: 'all',
    jointStress: [],
    instructions: 'Cycle through cat-cow spine stretches, chest doorway opener, hip flexor stretch, and slow deep breathing.',
    beginnerTip: 'Helps muscles recover faster so you feel fresh for your next gym day.',
    illustration: 'stretch',
  },
];

function isLimitationMatch(limitationList: string[], avoidList: string[], ex: ExerciseTemplate): { blocked: boolean; reason?: string } {
  const lowerLimits = limitationList.map((s) => s.toLowerCase());
  const lowerAvoid = avoidList.map((s) => s.toLowerCase());

  if (lowerAvoid.some((a) => ex.name.toLowerCase().includes(a) || a.includes(ex.name.toLowerCase()))) {
    return { blocked: true, reason: `Skipped because you asked to avoid "${ex.name}"` };
  }
  if (lowerAvoid.some((a) => a.includes('squat')) && ex.name.toLowerCase().includes('squat')) {
    return { blocked: true, reason: 'Avoided squats per preference' };
  }
  if (lowerAvoid.some((a) => a.includes('deadlift') || a.includes('hinge')) && ex.illustration === 'deadlift') {
    return { blocked: true, reason: 'Avoided hip-hinge deadlift movement' };
  }
  if (lowerAvoid.some((a) => a.includes('overhead') || a.includes('shoulder press')) && ex.id === 'ex-shoulder-press') {
    return { blocked: true, reason: 'Avoided overhead pressing' };
  }
  if (lowerAvoid.some((a) => a.includes('jump')) && ex.id === 'ex-cardio-jumps') {
    return { blocked: true, reason: 'Avoided jumping movements' };
  }

  for (const stress of ex.jointStress) {
    if (stress === 'knee' && lowerLimits.some((l) => l.includes('knee'))) {
      return { blocked: true, reason: 'Knee-friendly adjustment' };
    }
    if (stress === 'back' && lowerLimits.some((l) => l.includes('back'))) {
      return { blocked: true, reason: 'Lower-back friendly adjustment' };
    }
    if (stress === 'shoulder' && lowerLimits.some((l) => l.includes('shoulder'))) {
      return { blocked: true, reason: 'Shoulder-friendly adjustment' };
    }
    if (stress === 'wrist' && lowerLimits.some((l) => l.includes('wrist'))) {
      return { blocked: true, reason: 'Wrist-friendly adjustment' };
    }
  }

  return { blocked: false };
}

function getGoalPrescription(profile: MemberOnboardingProfile) {
  const { primaryGoal, experienceLevel } = profile;

  let sets = experienceLevel === 'completely_new' ? 2 : experienceLevel === 'beginner' ? 3 : experienceLevel === 'intermediate' ? 3 : 4;
  let reps = '10–12 reps';
  let restSeconds = 60;

  if (primaryGoal === 'build_muscle') {
    reps = experienceLevel === 'completely_new' ? '10–12 reps' : '8–12 reps';
    restSeconds = 75;
  } else if (primaryGoal === 'become_stronger') {
    reps = experienceLevel === 'completely_new' ? '8–10 reps' : '6–8 reps';
    restSeconds = 90;
    sets = Math.min(sets + (experienceLevel === 'advanced' ? 1 : 0), 4);
  } else if (primaryGoal === 'lose_weight') {
    reps = '12–15 reps';
    restSeconds = 45;
  } else if (primaryGoal === 'improve_stamina') {
    reps = '15 reps / 40s';
    restSeconds = 35;
  } else {
    reps = '10–12 reps';
    restSeconds = 60;
  }

  return { sets, reps, restSeconds };
}

function pickExercisesForFocus(
  categories: ExerciseTemplate['category'][],
  count: number,
  profile: MemberOnboardingProfile
): WorkoutExercise[] {
  const { sets, reps, restSeconds } = getGoalPrescription(profile);

  // Filter eligible by equipment
  const eligible = EXERCISE_LIBRARY.filter((ex) => ex.equipment.includes(profile.equipment));

  const picked: WorkoutExercise[] = [];
  const usedIds = new Set<string>();

  for (const cat of categories) {
    const candidates = eligible.filter((ex) => ex.category === cat && !usedIds.has(ex.id));
    for (const candidate of candidates) {
      if (picked.length >= count) break;
      const check = isLimitationMatch(profile.limitations, profile.exercisesToAvoid, candidate);
      if (check.blocked) {
        // Find safest fallback in same category
        const safeFallback = candidates.find(
          (alt) => alt.id !== candidate.id && !usedIds.has(alt.id) && !isLimitationMatch(profile.limitations, profile.exercisesToAvoid, alt).blocked
        );
        if (safeFallback) {
          usedIds.add(safeFallback.id);
          picked.push({
            id: safeFallback.id,
            name: safeFallback.name,
            sets: safeFallback.category === 'cardio' ? 1 : sets,
            reps: safeFallback.category === 'cardio' ? '12–15 mins' : safeFallback.id === 'ex-plank' ? '30–40 sec' : reps,
            restSeconds: safeFallback.category === 'cardio' ? 30 : restSeconds,
            muscleGroup: safeFallback.muscleGroup,
            instructions: safeFallback.instructions,
            beginnerTip: safeFallback.beginnerTip,
            illustration: safeFallback.illustration,
            substitutedFor: `${candidate.name} (${check.reason})`,
          });
        }
        continue;
      }

      usedIds.add(candidate.id);
      picked.push({
        id: candidate.id,
        name: candidate.name,
        sets: candidate.category === 'cardio' ? 1 : sets,
        reps: candidate.category === 'cardio' ? '12–15 mins' : candidate.id === 'ex-plank' ? '30–40 sec' : reps,
        restSeconds: candidate.category === 'cardio' ? 30 : restSeconds,
        muscleGroup: candidate.muscleGroup,
        instructions: candidate.instructions,
        beginnerTip: candidate.beginnerTip,
        illustration: candidate.illustration,
      });
    }
  }

  // Ensure at least 3 exercises if filter was very strict
  if (picked.length < Math.min(3, count)) {
    for (const fallback of eligible) {
      if (picked.length >= count) break;
      if (usedIds.has(fallback.id)) continue;
      if (isLimitationMatch(profile.limitations, profile.exercisesToAvoid, fallback).blocked) continue;
      usedIds.add(fallback.id);
      picked.push({
        id: fallback.id,
        name: fallback.name,
        sets: fallback.category === 'cardio' || fallback.category === 'mobility' ? 1 : sets,
        reps: fallback.category === 'cardio' ? '12 mins' : fallback.category === 'mobility' ? '8 mins' : reps,
        restSeconds,
        muscleGroup: fallback.muscleGroup,
        instructions: fallback.instructions,
        beginnerTip: fallback.beginnerTip,
        illustration: fallback.illustration,
      });
    }
  }

  return picked.slice(0, count);
}

export function generateWeeklyWorkoutPlan(profile: MemberOnboardingProfile): DailyWorkoutPlan[] {
  const targetDaysCount = Math.max(2, Math.min(6, profile.daysPerWeek || 4));
  let activeDaySet = new Set(profile.preferredDays);

  // Align activeDaySet size with daysPerWeek
  if (activeDaySet.size === 0) {
    activeDaySet = new Set(WEEK_DAYS.slice(0, targetDaysCount));
  } else if (activeDaySet.size < targetDaysCount) {
    for (const d of WEEK_DAYS) {
      if (activeDaySet.size >= targetDaysCount) break;
      activeDaySet.add(d);
    }
  } else if (activeDaySet.size > targetDaysCount) {
    activeDaySet = new Set(Array.from(activeDaySet).slice(0, targetDaysCount));
  }

  const exerciseCount =
    profile.workoutDurationMin <= 25
      ? 4
      : profile.workoutDurationMin <= 40
      ? 5
      : profile.workoutDurationMin <= 60
      ? 6
      : 7;

  // Build split templates based on daysPerWeek, goal, and preference
  const splitTemplates: { title: string; focus: string; categories: ExerciseTemplate['category'][] }[] = (() => {
    if (profile.exercisePreference === 'cardio' || profile.primaryGoal === 'improve_stamina') {
      return [
        { title: 'Cardio & Lower Body Burn', focus: 'Stamina & Legs', categories: ['cardio', 'legs', 'core'] },
        { title: 'Upper Body Endurance', focus: 'Posture & Arms', categories: ['push', 'pull', 'core'] },
        { title: 'Full Body Conditioning', focus: 'Heart & Mobility', categories: ['cardio', 'legs', 'push', 'core'] },
        { title: 'Core & Active Recovery', focus: 'Core & Stamina', categories: ['core', 'cardio', 'mobility'] },
      ];
    }

    if (targetDaysCount <= 3 || profile.experienceLevel === 'completely_new') {
      return [
        { title: 'Full Body Foundation A', focus: 'Legs, Chest & Core', categories: ['legs', 'push', 'pull', 'core'] },
        { title: 'Full Body Foundation B', focus: 'Back, Glutes & Stamina', categories: ['pull', 'legs', 'push', 'cardio'] },
        { title: 'Full Body Strength & Mobility', focus: 'Total Body Balance', categories: ['legs', 'push', 'core', 'mobility'] },
      ];
    }

    if (targetDaysCount === 4) {
      return [
        { title: 'Upper Body Strength', focus: 'Chest, Back & Arms', categories: ['push', 'pull', 'core'] },
        { title: 'Lower Body & Core', focus: 'Legs, Glutes & Abs', categories: ['legs', 'core', 'cardio'] },
        { title: 'Upper Body & Posture', focus: 'Shoulders, Back & Arms', categories: ['pull', 'push', 'core'] },
        { title: 'Lower Body & Conditioning', focus: 'Legs & Stamina', categories: ['legs', 'cardio', 'mobility'] },
      ];
    }

    return [
      { title: 'Push — Chest & Shoulders', focus: 'Upper Body Push', categories: ['push', 'core'] },
      { title: 'Pull — Back & Arms', focus: 'Upper Body Pull', categories: ['pull', 'core'] },
      { title: 'Legs & Glutes Power', focus: 'Lower Body', categories: ['legs', 'core'] },
      { title: 'Cardio & Core Burn', focus: 'Stamina & Abs', categories: ['cardio', 'core', 'mobility'] },
      { title: 'Full Body Athletic Mix', focus: 'Total Body', categories: ['legs', 'push', 'pull'] },
    ];
  })();

  let splitPointer = 0;

  return WEEK_DAYS.map((dayLabel, dayIndex) => {
    const isTrainingDay = activeDaySet.has(dayLabel);

    if (!isTrainingDay) {
      const recoveryExercises = pickExercisesForFocus(['mobility'], 1, profile);
      return {
        dayIndex,
        dayLabel,
        title: 'Active Recovery Day',
        focus: 'Rest, Walk & Light Stretching',
        isRestDay: true,
        estimatedMinutes: 15,
        warmupNote: 'Take a relaxed 15–20 min walk and hydrate well today. Muscles grow during rest!',
        exercises: recoveryExercises,
      };
    }

    const template = splitTemplates[splitPointer % splitTemplates.length];
    splitPointer += 1;

    const exercises = pickExercisesForFocus(template.categories, exerciseCount, profile);
    const warmupNote =
      profile.experienceLevel === 'completely_new'
        ? 'Start with 5 mins of easy walking and gentle arm circles before touching any weights.'
        : '5 mins light cardio warm-up + 1 light warm-up set on your first exercise.';

    return {
      dayIndex,
      dayLabel,
      title: template.title,
      focus: template.focus,
      isRestDay: false,
      estimatedMinutes: profile.workoutDurationMin,
      warmupNote,
      exercises,
    };
  });
}
