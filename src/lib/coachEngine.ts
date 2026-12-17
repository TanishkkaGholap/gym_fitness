import {
  DailyNutritionState,
  DailyWorkoutPlan,
  MemberOnboardingProfile,
  SessionUser,
} from '../types/fitcore';

export interface CoachReply {
  text: string;
  highlights?: string[];
  actionLabel?: string;
  actionTab?: 'home' | 'workout' | 'food' | 'progress';
}

const GOAL_LABEL: Record<MemberOnboardingProfile['primaryGoal'], string> = {
  lose_weight: 'fat loss & conditioning',
  build_muscle: 'muscle building',
  become_stronger: 'getting stronger',
  improve_stamina: 'improving stamina',
  stay_fit: 'staying active & fit',
};

export function answerCoachQuestion(
  question: string,
  params: {
    user: SessionUser;
    profile: MemberOnboardingProfile;
    todayWorkout: DailyWorkoutPlan;
    todayNutrition: DailyNutritionState;
    streakDays: number;
  }
): CoachReply {
  const q = question.toLowerCase().trim();
  const { user, profile, todayWorkout, todayNutrition, streakDays } = params;
  const firstName = user.fullName.split(' ')[0] || 'there';

  // Safety & medical guardrail
  if (
    q.includes('pain') ||
    q.includes('doctor') ||
    q.includes('medicine') ||
    q.includes('diagnos') ||
    q.includes('fracture') ||
    q.includes('diabetes') ||
    q.includes('thyroid') ||
    q.includes('blood pressure') ||
    q.includes('pcos') ||
    q.includes('pregnant') ||
    q.includes('chest hurt')
  ) {
    return {
      text: `Hi ${firstName} — I'm a built-in rule-based fitness guide, not a doctor. I can't diagnose injuries or prescribe medical diets. If you're experiencing sharp pain or managing a medical condition, please consult a doctor or physiotherapist before training.`,
      highlights: [
        'Stop any movement that causes sharp or joint pain.',
        'You can update your Physical Limitations inside Profile to swap exercises safely.',
      ],
    };
  }

  // 1. What should I train today?
  if (q.includes('train today') || q.includes('today workout') || q.includes("today's workout") || q.includes('what workout')) {
    if (todayWorkout.isRestDay) {
      return {
        text: `Today (${todayWorkout.dayLabel}) is your Active Recovery Day, ${firstName}! Your muscles rebuild and grow stronger on rest days.`,
        highlights: [
          'Take a relaxed 15–20 minute walk.',
          'Do the gentle 15-min stretch flow in your Workout tab.',
          `Target water today: ${(todayNutrition.waterGoalMl / 1000).toFixed(1)}L.`,
        ],
        actionLabel: 'Open Recovery Flow',
        actionTab: 'workout',
      };
    }

    const exNames = todayWorkout.exercises.slice(0, 4).map((e) => `${e.name} (${e.sets}×${e.reps})`);
    return {
      text: `Ready for "${todayWorkout.title}" today, ${firstName}! It takes about ${todayWorkout.estimatedMinutes} mins and is tailored for your ${GOAL_LABEL[profile.primaryGoal]} goal.`,
      highlights: exNames,
      actionLabel: 'Start Today’s Workout',
      actionTab: 'workout',
    };
  }

  // 2. What should I eat today?
  if (q.includes('eat today') || q.includes('meal') || q.includes('diet') || q.includes('food today') || q.includes('breakfast') || q.includes('dinner')) {
    const mealLines = (['breakfast', 'lunch', 'evening_snack', 'dinner'] as const)
      .map((slot) => {
        const m = todayNutrition.meals[slot];
        if (!m) return null;
        const label = slot === 'evening_snack' ? 'Evening Snack' : slot.charAt(0).toUpperCase() + slot.slice(1);
        return `${label}: ${m.name} (${m.proteinG}g protein)`;
      })
      .filter(Boolean) as string[];

    return {
      text: `Here is your ${profile.dietaryType.replace('_', '-')} plan for today, built around your budget and preferences:`,
      highlights: mealLines,
      actionLabel: 'Open Food Plan',
      actionTab: 'food',
    };
  }

  // 3. Paneer alternatives
  if (q.includes('instead of paneer') || q.includes('paneer') || q.includes('protein substitute') || q.includes('replace paneer')) {
    const options: string[] = [];
    if (profile.dietaryType === 'non_vegetarian') {
      options.push('150g grilled chicken breast (~36g protein)', '3 boiled eggs or egg bhurji (~18g protein)');
    } else if (profile.dietaryType === 'eggetarian') {
      options.push('3 boiled eggs or masala omelette (~18g protein)');
    }
    if (!profile.foodAllergies.some((a) => a.toLowerCase().includes('soy'))) {
      options.push('50g soya chunks curry/pulao (~26g protein)', '120g firm tofu bhurji (~18g protein, dairy-free)');
    }
    options.push(
      '1.5 bowls moong sprouts + roasted chana (~16g protein)',
      'Sattu drink (3 tbsp roasted chana sattu in water/chaas, ~12g protein)',
      'Thick curd/greek dahi or rajma-chawal combo'
    );

    return {
      text: `Great question, ${firstName}! Based on your ${profile.dietaryType.replace('_', '-')} diet, here are affordable Indian swaps for paneer:`,
      highlights: options.slice(0, 4),
      actionLabel: 'Swap a Meal in Food',
      actionTab: 'food',
    };
  }

  // 4. How do I perform this exercise?
  if (q.includes('perform') || q.includes('how do i do') || q.includes('form') || q.includes('squat') || q.includes('push') || q.includes('plank') || q.includes('row') || q.includes('lunge')) {
    const matched = todayWorkout.exercises.find((ex) =>
      q.includes(ex.name.toLowerCase().split(' ')[0]) ||
      ex.name.toLowerCase().split(' ').some((word) => word.length > 3 && q.includes(word))
    ) || todayWorkout.exercises[0];

    if (matched) {
      return {
        text: `Here’s how to do "${matched.name}" safely:`,
        highlights: [
          matched.instructions,
          `Beginner tip: ${matched.beginnerTip}`,
          `Today's target: ${matched.sets} sets × ${matched.reps} (rest ${matched.restSeconds}s)`,
        ],
        actionLabel: 'View Visual Guide in Workout',
        actionTab: 'workout',
      };
    }
  }

  // 5. Build muscle
  if (q.includes('build muscle') || q.includes('gain muscle') || q.includes('hypertrophy') || q.includes('bulk')) {
    return {
      text: `Building muscle comes down to 3 simple rules, ${firstName}:`,
      highlights: [
        `Consistency: Show up for your ${profile.daysPerWeek} planned gym days/week.`,
        'Progressive challenge: Once you hit the top of your rep range comfortably, add 2–2.5 kg next week.',
        `Protein & sleep: Aim for a protein source in every meal and ${profile.sleepHabit === 'under_6' ? 'try increasing sleep toward 7–8 hours' : 'keep getting 7–8 hours of sleep'}.`,
      ],
      actionLabel: 'Log Workout Weights',
      actionTab: 'workout',
    };
  }

  // 6. Lose weight / fat loss
  if (q.includes('lose weight') || q.includes('fat loss') || q.includes('slim') || q.includes('belly')) {
    return {
      text: `Sustainable fat loss doesn't need crash diets, ${firstName}. Focus on steady daily habits:`,
      highlights: [
        'Keep protein & veggies high (dal, sprouts, paneer/eggs/chicken, sabzi) so you stay full.',
        `Hit your ${profile.daysPerWeek} workouts + aim for 7,000–8,000 daily steps.`,
        'Drink your daily water goal and avoid liquid calories like sugary sodas.',
      ],
      actionLabel: 'Track Weight Progress',
      actionTab: 'progress',
    };
  }

  // 7. Improve gym consistency
  if (q.includes('consisten') || q.includes('motivat') || q.includes('skip') || q.includes('lazy') || q.includes('habit')) {
    return {
      text: `You currently have a ${streakDays}-day attendance streak! Here is how to make showing up effortless:`,
      highlights: [
        `Stick to your ${profile.morningOrEvening} time slot (${profile.preferredDays.slice(0, 4).join(', ')}) like an appointment.`,
        'On low-energy days, commit to just 15 minutes — starting is 90% of the battle.',
        'Tap "Mark My Attendance" right when you walk in to protect your streak!',
      ],
      actionLabel: 'Check Attendance on Home',
      actionTab: 'home',
    };
  }

  // 8. Water / hydration
  if (q.includes('water') || q.includes('hydrat')) {
    return {
      text: `For your body weight (${profile.currentWeightKg} kg), a solid daily target is ${(todayNutrition.waterGoalMl / 1000).toFixed(1)} litres.`,
      highlights: [
        'Drink 1 glass right after waking up.',
        'Keep a 1L bottle with you during your gym session.',
      ],
      actionLabel: 'Track Water Intake',
      actionTab: 'food',
    };
  }

  // Fallback honest limitation response
  return {
    text: `I’m a built-in rule-based fitness coach, so I can’t answer open-ended topics outside workouts, Indian nutrition, exercise form, consistency, and your FITCORE plan yet.`,
    highlights: [
      'Try asking: "What should I train today?", "What should I eat today?", "What can I eat instead of paneer?", or "How can I improve my gym consistency?"',
    ],
  };
}
