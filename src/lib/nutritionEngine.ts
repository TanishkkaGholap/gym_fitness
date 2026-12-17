import {
  DailyNutritionState,
  FoodBudget,
  MealOption,
  MealSlot,
  MemberOnboardingProfile,
} from '../types/fitcore';
import { todayISO } from './dateUtils';

const INDIAN_MEAL_DATABASE: MealOption[] = [
  // BREAKFAST
  {
    id: 'bf-poha-peanuts',
    slot: 'breakfast',
    name: 'Vegetable Poha with Roasted Peanuts & Curd',
    portion: '1 medium bowl (220g) + 1 small katori curd',
    calories: 360,
    proteinG: 11,
    carbsG: 52,
    fatsG: 11,
    prepMinutes: 12,
    estimatedCostInr: 45,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['nuts', 'dairy'],
    ingredients: ['Flattened rice (poha)', 'Onion, peas & carrot', 'Roasted peanuts', 'Curd'],
    simpleTip: 'Light on the stomach and gives steady morning energy.',
  },
  {
    id: 'bf-oats-banana',
    slot: 'breakfast',
    name: 'Masala / Banana Rolled Oats Bowl',
    portion: '50g oats cooked with milk or water + 1 banana & chia',
    calories: 340,
    proteinG: 13,
    carbsG: 54,
    fatsG: 8,
    prepMinutes: 8,
    estimatedCostInr: 40,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['gluten'],
    ingredients: ['Rolled oats', 'Banana', 'Seeds / milk or soy milk'],
    simpleTip: 'Can be made sweet with banana or savoury with veggies.',
  },
  {
    id: 'bf-moong-cheela',
    slot: 'breakfast',
    name: 'Moong Dal Cheela (2 pcs) with Mint Chutney',
    portion: '2 medium cheelas + 2 tbsp chutney',
    calories: 330,
    proteinG: 18,
    carbsG: 42,
    fatsG: 8,
    prepMinutes: 15,
    estimatedCostInr: 45,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Yellow moong dal', 'Ginger & coriander', 'Mint chutney'],
    simpleTip: 'High plant protein breakfast — gluten-free and dairy-free!',
  },
  {
    id: 'bf-egg-bhurji-roti',
    slot: 'breakfast',
    name: '2 Boiled Eggs / Egg Bhurji + 2 Whole Wheat Rotis',
    portion: '2 whole eggs + 1 egg white + 2 rotis',
    calories: 410,
    proteinG: 22,
    carbsG: 40,
    fatsG: 16,
    prepMinutes: 12,
    estimatedCostInr: 50,
    dietTags: ['eggetarian', 'non_vegetarian'],
    allergens: ['gluten'],
    ingredients: ['Eggs', 'Onion & tomato', 'Whole wheat roti'],
    simpleTip: 'One of the best affordable high-protein breakfasts.',
  },
  {
    id: 'bf-sprouts-fruit-nocook',
    slot: 'breakfast',
    name: 'Sprouted Moong Chaat & 1 Seasonal Fruit',
    portion: '1.5 cups steamed/raw sprouts + 1 apple or papaya bowl',
    calories: 290,
    proteinG: 15,
    carbsG: 48,
    fatsG: 3,
    prepMinutes: 5,
    estimatedCostInr: 35,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Moong sprouts', 'Tomato, cucumber, lemon', 'Papaya or apple'],
    simpleTip: 'Zero cooking needed — ready in 5 minutes.',
  },
  {
    id: 'bf-idli-sambar',
    slot: 'breakfast',
    name: '3 Steamed Idlis with Vegetable Sambar',
    portion: '3 idlis + 1 large bowl sambar',
    calories: 370,
    proteinG: 12,
    carbsG: 64,
    fatsG: 5,
    prepMinutes: 10,
    estimatedCostInr: 50,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Idli batter', 'Toor dal & drumstick/carrot sambar'],
    simpleTip: 'Easy to digest and fermented for good gut health.',
  },

  // LUNCH
  {
    id: 'ln-dal-roti-sabzi',
    slot: 'lunch',
    name: 'Yellow Dal Tadka, 2 Rotis, Seasonal Sabzi & Salad',
    portion: '1.5 bowls dal + 2 rotis + 1 bowl sabzi + cucumber salad',
    calories: 520,
    proteinG: 19,
    carbsG: 78,
    fatsG: 12,
    prepMinutes: 25,
    estimatedCostInr: 70,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['gluten'],
    ingredients: ['Toor/moong dal', 'Whole wheat roti', 'Seasonal greens/bhindi/beans', 'Cucumber & tomato'],
    simpleTip: 'Classic balanced home thali — keep ghee to 1 tsp.',
  },
  {
    id: 'ln-paneer-rice-bowl',
    slot: 'lunch',
    name: 'Paneer Bhurji / Curry with Steamed Rice & Kachumber',
    portion: '100g paneer + 1 bowl cooked rice + 1 bowl salad',
    calories: 580,
    proteinG: 26,
    carbsG: 62,
    fatsG: 22,
    prepMinutes: 20,
    estimatedCostInr: 95,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Fresh paneer', 'Steamed rice', 'Capsicum, onion, tomato'],
    simpleTip: 'Great protein punch for muscle recovery.',
  },
  {
    id: 'ln-rajma-rice',
    slot: 'lunch',
    name: 'Rajma Chawal Bowl with Curd & Onion Salad',
    portion: '1 large bowl rajma + 1 bowl rice + 1 small katori curd',
    calories: 550,
    proteinG: 20,
    carbsG: 84,
    fatsG: 10,
    prepMinutes: 25,
    estimatedCostInr: 70,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Kidney beans (rajma)', 'Rice', 'Curd'],
    simpleTip: 'Rajma + rice together form a complete amino acid profile.',
  },
  {
    id: 'ln-chicken-roti-thali',
    slot: 'lunch',
    name: 'Home-Style Chicken Curry, 2 Rotis & Salad',
    portion: '150g boneless chicken + 2 rotis + green salad',
    calories: 560,
    proteinG: 38,
    carbsG: 48,
    fatsG: 18,
    prepMinutes: 25,
    estimatedCostInr: 120,
    dietTags: ['non_vegetarian'],
    allergens: ['gluten'],
    ingredients: ['Chicken breast/thigh', 'Onion-tomato masala', 'Whole wheat roti'],
    simpleTip: 'Lean, filling, and keeps you full until evening.',
  },
  {
    id: 'ln-soya-pulao',
    slot: 'lunch',
    name: 'Soya Chunks Vegetable Pulao & Green Salad',
    portion: '50g dry soya chunks cooked with 1 bowl rice & peas',
    calories: 490,
    proteinG: 28,
    carbsG: 66,
    fatsG: 8,
    prepMinutes: 20,
    estimatedCostInr: 60,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['soy'],
    ingredients: ['Soya chunks', 'Rice', 'Peas, carrot & spices'],
    simpleTip: 'Very budget-friendly protein powerhouse (~28g protein).',
  },
  {
    id: 'ln-chana-rice-vegan',
    slot: 'lunch',
    name: 'Chana Masala with Steamed Rice & Lemon Salad',
    portion: '1.5 bowls chickpeas + 1 bowl rice + salad',
    calories: 510,
    proteinG: 18,
    carbsG: 82,
    fatsG: 9,
    prepMinutes: 20,
    estimatedCostInr: 65,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Kabuli chana', 'Rice', 'Tomato & lemon'],
    simpleTip: 'Naturally gluten-free, dairy-free, and rich in fibre.',
  },

  // EVENING SNACK
  {
    id: 'sn-roasted-chana-fruit',
    slot: 'evening_snack',
    name: 'Roasted Chana + 1 Banana or Apple',
    portion: '1 handful roasted chana (35g) + 1 medium fruit',
    calories: 230,
    proteinG: 9,
    carbsG: 40,
    fatsG: 3,
    prepMinutes: 2,
    estimatedCostInr: 25,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Roasted black chana', 'Banana or apple'],
    simpleTip: 'Zero prep, super cheap, and ideal 45 mins before workout.',
  },
  {
    id: 'sn-boiled-eggs-tea',
    slot: 'evening_snack',
    name: '2 Boiled Eggs with Black Pepper & Green Tea',
    portion: '2 boiled eggs + 1 cup unsweetened tea/coffee',
    calories: 165,
    proteinG: 13,
    carbsG: 2,
    fatsG: 11,
    prepMinutes: 10,
    estimatedCostInr: 25,
    dietTags: ['eggetarian', 'non_vegetarian'],
    allergens: [],
    ingredients: ['Eggs', 'Black pepper & chaat masala'],
    simpleTip: 'Pure protein snack with almost zero carbs.',
  },
  {
    id: 'sn-curd-fruit-seeds',
    slot: 'evening_snack',
    name: 'Thick Curd Bowl with Apple & Pumpkin Seeds',
    portion: '150g curd + chopped apple + 1 tbsp seeds',
    calories: 220,
    proteinG: 10,
    carbsG: 24,
    fatsG: 8,
    prepMinutes: 3,
    estimatedCostInr: 45,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Curd / dahi', 'Apple or pomegranate', 'Seeds'],
    simpleTip: 'Cooling, refreshing, and no cooking required.',
  },
  {
    id: 'sn-sprouts-peanuts',
    slot: 'evening_snack',
    name: 'Spiced Sprouts & Peanut Bhel',
    portion: '1 bowl sprouts + 1 tbsp peanuts + puffed rice',
    calories: 245,
    proteinG: 12,
    carbsG: 32,
    fatsG: 7,
    prepMinutes: 5,
    estimatedCostInr: 30,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['nuts'],
    ingredients: ['Moong sprouts', 'Roasted peanuts', 'Kurmura, onion, lemon'],
    simpleTip: 'Crunchy Indian street-style snack without deep frying.',
  },

  // DINNER
  {
    id: 'dn-khichdi-curd',
    slot: 'dinner',
    name: 'Moong Dal Vegetable Khichdi & Curd',
    portion: '1.5 bowls warm khichdi + 1 small bowl curd',
    calories: 430,
    proteinG: 16,
    carbsG: 66,
    fatsG: 9,
    prepMinutes: 20,
    estimatedCostInr: 55,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Moong dal', 'Rice', 'Mixed veggies', 'Curd'],
    simpleTip: 'Light on digestion so you sleep soundly.',
  },
  {
    id: 'dn-paneer-tikka-roti',
    slot: 'dinner',
    name: 'Grilled Paneer Cubes, Stir-Fry Veggies & 1 Roti',
    portion: '120g paneer + 1 bowl bell peppers/broccoli + 1 roti',
    calories: 460,
    proteinG: 25,
    carbsG: 34,
    fatsG: 22,
    prepMinutes: 15,
    estimatedCostInr: 95,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy', 'gluten'],
    ingredients: ['Paneer', 'Capsicum, onion, beans', '1 whole wheat roti'],
    simpleTip: 'Higher protein, lighter carbs at night.',
  },
  {
    id: 'dn-egg-curry-rice',
    slot: 'dinner',
    name: '2-Egg Masala Curry with 2 Rotis or Rice',
    portion: '2 eggs in light tomato gravy + 2 rotis',
    calories: 450,
    proteinG: 19,
    carbsG: 48,
    fatsG: 17,
    prepMinutes: 18,
    estimatedCostInr: 55,
    dietTags: ['eggetarian', 'non_vegetarian'],
    allergens: ['gluten'],
    ingredients: ['Eggs', 'Tomato-onion gravy', 'Whole wheat roti'],
    simpleTip: 'Budget-friendly high-protein dinner.',
  },
  {
    id: 'dn-grilled-chicken-veg',
    slot: 'dinner',
    name: 'Tawa-Grilled Chicken Breast with Sautéed Veggies & Rice',
    portion: '150g chicken + 1 bowl veggies + 1/2 bowl rice',
    calories: 440,
    proteinG: 36,
    carbsG: 34,
    fatsG: 13,
    prepMinutes: 18,
    estimatedCostInr: 115,
    dietTags: ['non_vegetarian'],
    allergens: [],
    ingredients: ['Chicken breast', 'Beans, carrots, garlic', 'Rice'],
    simpleTip: 'Gluten-free, dairy-free, and packs 36g protein.',
  },
  {
    id: 'dn-tofu-dal-bowl',
    slot: 'dinner',
    name: 'Tawa Tofu / Masoor Dal Bowl with Steamed Veggies',
    portion: '120g tofu + 1 bowl masoor dal + sautéed greens',
    calories: 410,
    proteinG: 24,
    carbsG: 42,
    fatsG: 14,
    prepMinutes: 15,
    estimatedCostInr: 85,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['soy'],
    ingredients: ['Firm tofu', 'Red masoor dal', 'Spinach & carrots'],
    simpleTip: '100% plant-based, dairy-free, and gluten-free.',
  },
  {
    id: 'dn-dal-quinoa-or-rice',
    slot: 'dinner',
    name: 'Mixed Dal Soup & Jeera Rice with Roasted Veggies',
    portion: '1.5 bowls dal + 3/4 bowl jeera rice + veggies',
    calories: 420,
    proteinG: 15,
    carbsG: 68,
    fatsG: 8,
    prepMinutes: 20,
    estimatedCostInr: 55,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: [],
    ingredients: ['Mixed lentils', 'Rice', 'Seasonal veggies'],
    simpleTip: 'Simple, affordable, and allergen-friendly.',
  },

  // OPTIONAL 5TH MEAL (Post-workout / Mini meal)
  {
    id: 'pw-sattu-milk',
    slot: 'post_workout',
    name: 'Roasted Chana Sattu Drink + 4 Soaked Almonds',
    portion: '3 tbsp sattu in chilled water + lemon + 4 almonds',
    calories: 210,
    proteinG: 12,
    carbsG: 26,
    fatsG: 6,
    prepMinutes: 3,
    estimatedCostInr: 25,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian', 'vegan'],
    allergens: ['nuts'],
    ingredients: ['Sattu (roasted Bengal gram flour)', 'Lemon & black salt', 'Almonds'],
    simpleTip: 'Desi natural protein shake — super affordable and cooling!',
  },
  {
    id: 'pw-banana-buttermilk',
    slot: 'post_workout',
    name: 'Salted Chaas (Buttermilk) & 1 Banana',
    portion: '1 tall glass chaas + 1 banana',
    calories: 175,
    proteinG: 6,
    carbsG: 32,
    fatsG: 3,
    prepMinutes: 2,
    estimatedCostInr: 20,
    dietTags: ['vegetarian', 'eggetarian', 'non_vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Curd & water', 'Roasted jeera', 'Banana'],
    simpleTip: 'Rehydrates electrolytes quickly after a sweaty workout.',
  },
  {
    id: 'pw-egg-whites',
    slot: 'post_workout',
    name: '3 Boiled Egg Whites + 1 Orange / Banana',
    portion: '3 egg whites + 1 fruit',
    calories: 155,
    proteinG: 12,
    carbsG: 24,
    fatsG: 0,
    prepMinutes: 8,
    estimatedCostInr: 30,
    dietTags: ['eggetarian', 'non_vegetarian'],
    allergens: [],
    ingredients: ['Eggs', 'Orange or banana'],
    simpleTip: 'Fast-digesting protein right after training.',
  },
];

function maxBudgetPerMeal(budget: FoodBudget): number {
  if (budget === 'budget') return 65;
  if (budget === 'balanced') return 100;
  return 200;
}

function scoreMeal(meal: MealOption, profile: MemberOnboardingProfile): number {
  let score = 0;

  // Prefer favourite foods
  const mealText = `${meal.name} ${meal.ingredients.join(' ')}`.toLowerCase();
  for (const fav of profile.favouriteFoods) {
    if (mealText.includes(fav.toLowerCase())) {
      score += 25;
    }
  }

  // Budget fit
  const budgetCap = maxBudgetPerMeal(profile.dailyFoodBudget);
  if (meal.estimatedCostInr <= budgetCap) {
    score += 15;
  } else {
    score -= 20;
  }

  // Cooking preference
  if (profile.cookingPreference === 'no_cook' && meal.prepMinutes <= 6) score += 25;
  if (profile.cookingPreference === 'simple_home' && meal.prepMinutes <= 20) score += 10;

  // Goal fit
  if (profile.primaryGoal === 'build_muscle' || profile.primaryGoal === 'become_stronger') {
    score += meal.proteinG * 0.8;
  } else if (profile.primaryGoal === 'lose_weight') {
    score += meal.proteinG * 0.6 - meal.calories * 0.02;
  }

  return score;
}

export function getCompliantMealsForSlot(slot: MealSlot, profile: MemberOnboardingProfile): MealOption[] {
  const lowerAllergies = profile.foodAllergies.map((a) => a.toLowerCase());
  const lowerAvoid = profile.foodsToAvoid.map((a) => a.toLowerCase());

  const strictlyFiltered = INDIAN_MEAL_DATABASE.filter((meal) => {
    if (meal.slot !== slot) return false;
    if (!meal.dietTags.includes(profile.dietaryType)) return false;

    // Respect vegan dairy exclusion automatically
    if (profile.dietaryType === 'vegan' && meal.allergens.includes('dairy')) return false;

    // Check allergies
    for (const allergen of meal.allergens) {
      if (lowerAllergies.some((a) => a.includes(allergen) || allergen.includes(a))) {
        return false;
      }
    }

    // Check foods to avoid
    const fullText = `${meal.name} ${meal.ingredients.join(' ')}`.toLowerCase();
    for (const avoid of lowerAvoid) {
      if (avoid.trim() && fullText.includes(avoid.trim())) {
        return false;
      }
    }

    return true;
  });

  const pool = strictlyFiltered.length > 0
    ? strictlyFiltered
    : INDIAN_MEAL_DATABASE.filter((m) => m.slot === slot && m.dietTags.includes(profile.dietaryType));

  return [...pool].sort((a, b) => scoreMeal(b, profile) - scoreMeal(a, profile));
}

export function generateDailyNutritionPlan(
  profile: MemberOnboardingProfile,
  date: string = todayISO()
): DailyNutritionState {
  const breakfastList = getCompliantMealsForSlot('breakfast', profile);
  const lunchList = getCompliantMealsForSlot('lunch', profile);
  const snackList = getCompliantMealsForSlot('evening_snack', profile);
  const dinnerList = getCompliantMealsForSlot('dinner', profile);
  const postList = getCompliantMealsForSlot('post_workout', profile);

  const includeSnack = profile.mealsPerDay >= 4;
  const includePostWorkout = profile.mealsPerDay >= 5;

  const waterGoalMl = Math.min(4000, Math.max(2250, Math.round((profile.currentWeightKg * 35) / 250) * 250));

  const guidanceNote = (() => {
    if (profile.primaryGoal === 'lose_weight') {
      return 'Focus on eating slowly, filling half your plate with sabzi/salad, and hitting your daily water goal. Steady habits beat strict dieting.';
    }
    if (profile.primaryGoal === 'build_muscle' || profile.primaryGoal === 'become_stronger') {
      return 'Include a protein-rich item (dal, paneer, curd, sprouts, eggs, soya, or chicken) in every meal to support muscle recovery.';
    }
    if (profile.primaryGoal === 'improve_stamina') {
      return 'Pair wholesome carbs like poha, oats, rice, or roti with fruits and hydration so you feel energetic during sessions.';
    }
    return 'Eat mostly home-cooked Indian meals with good protein, seasonal fruits, and plenty of water.';
  })();

  return {
    date,
    meals: {
      breakfast: breakfastList[0] || null,
      lunch: lunchList[0] || null,
      evening_snack: includeSnack ? snackList[0] || null : snackList[0] || null,
      dinner: dinnerList[0] || null,
      post_workout: includePostWorkout ? postList[0] || null : null,
    },
    completedSlots: [],
    waterMl: 500,
    waterGoalMl,
    guidanceNote,
  };
}
