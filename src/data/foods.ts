export type FoodCategory = 'Protein' | 'Carbs' | 'Fruit' | 'Veggies' | 'Dairy' | 'Fats' | 'Snacks' | 'Drinks'

export interface Food {
  id: string
  name: string
  serving: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  category: FoodCategory
  custom?: boolean
}

export const FOOD_CATEGORIES: FoodCategory[] = ['Protein', 'Carbs', 'Fruit', 'Veggies', 'Dairy', 'Fats', 'Snacks', 'Drinks']

/** Approximate values per serving (USDA-style averages). */
const f = (id: string, name: string, serving: string, kcal: number, protein: number, carbs: number, fat: number, category: FoodCategory): Food => ({
  id,
  name,
  serving,
  kcal,
  protein,
  carbs,
  fat,
  category,
})

export const FOODS: Food[] = [
  // Protein
  f('egg', 'Whole egg', '1 large', 72, 6.3, 0.4, 4.8, 'Protein'),
  f('egg-white', 'Egg white', '1 large', 17, 3.6, 0.2, 0.1, 'Protein'),
  f('chicken-breast', 'Chicken breast (cooked)', '100 g', 165, 31, 0, 3.6, 'Protein'),
  f('chicken-thigh', 'Chicken thigh, skinless (cooked)', '100 g', 209, 26, 0, 10.9, 'Protein'),
  f('ground-beef', 'Lean ground beef 90% (cooked)', '100 g', 217, 26, 0, 12, 'Protein'),
  f('steak', 'Sirloin steak (cooked)', '100 g', 206, 30, 0, 9, 'Protein'),
  f('pork-tenderloin', 'Pork tenderloin (cooked)', '100 g', 143, 26, 0, 3.5, 'Protein'),
  f('salmon', 'Salmon (cooked)', '100 g', 206, 22, 0, 12, 'Protein'),
  f('tuna', 'Tuna, canned in water', '100 g', 116, 26, 0, 1, 'Protein'),
  f('tilapia', 'Tilapia / white fish (cooked)', '100 g', 128, 26, 0, 2.7, 'Protein'),
  f('shrimp', 'Shrimp (cooked)', '100 g', 99, 24, 0.2, 0.3, 'Protein'),
  f('tofu', 'Firm tofu', '100 g', 144, 17, 3, 9, 'Protein'),
  f('whey', 'Whey protein', '1 scoop (30 g)', 120, 24, 3, 1.5, 'Protein'),
  f('lentils', 'Lentils (cooked)', '1 cup', 230, 18, 40, 0.8, 'Protein'),
  f('beans', 'Black beans (cooked)', '1 cup', 227, 15, 41, 0.9, 'Protein'),

  // Dairy
  f('greek-yogurt', 'Greek yogurt, nonfat', '170 g', 100, 17, 6, 0.7, 'Dairy'),
  f('cottage-cheese', 'Cottage cheese, low-fat', '½ cup', 90, 12, 5, 2.5, 'Dairy'),
  f('milk-skim', 'Skim milk', '1 cup', 83, 8, 12, 0.2, 'Dairy'),
  f('milk-whole', 'Whole milk', '1 cup', 149, 8, 12, 8, 'Dairy'),
  f('cheese', 'Cheddar cheese', '28 g slice', 113, 7, 0.4, 9.3, 'Dairy'),

  // Carbs
  f('white-rice', 'White rice (cooked)', '1 cup', 205, 4.3, 45, 0.4, 'Carbs'),
  f('brown-rice', 'Brown rice (cooked)', '1 cup', 216, 5, 45, 1.8, 'Carbs'),
  f('oats', 'Rolled oats (dry)', '½ cup (40 g)', 150, 5, 27, 2.5, 'Carbs'),
  f('ww-bread', 'Whole-wheat bread', '1 slice', 80, 4, 14, 1, 'Carbs'),
  f('white-bread', 'White bread', '1 slice', 75, 2.6, 14, 1, 'Carbs'),
  f('pasta', 'Pasta (cooked)', '1 cup', 220, 8, 43, 1.3, 'Carbs'),
  f('potato', 'Potato (boiled)', '150 g', 130, 2.9, 30, 0.2, 'Carbs'),
  f('sweet-potato', 'Sweet potato (baked)', '150 g', 135, 3, 31, 0.2, 'Carbs'),
  f('tortilla', 'Whole-wheat tortilla', '1 medium', 130, 4, 22, 3.5, 'Carbs'),
  f('corn', 'Corn on the cob', '1 ear', 88, 3.3, 19, 1.4, 'Carbs'),

  // Fruit
  f('banana', 'Banana', '1 medium', 105, 1.3, 27, 0.4, 'Fruit'),
  f('apple', 'Apple', '1 medium', 95, 0.5, 25, 0.3, 'Fruit'),
  f('orange', 'Orange', '1 medium', 62, 1.2, 15, 0.2, 'Fruit'),
  f('berries', 'Berries', '1 cup', 50, 1, 12, 0.5, 'Fruit'),
  f('mango', 'Mango', '1 cup', 99, 1.4, 25, 0.6, 'Fruit'),

  // Veggies
  f('broccoli', 'Broccoli (cooked)', '1 cup', 55, 3.7, 11, 0.6, 'Veggies'),
  f('mixed-veg', 'Stir-fry vegetables', '1 cup', 50, 2.5, 10, 0.3, 'Veggies'),
  f('salad', 'Salad greens', '2 cups', 15, 1.5, 3, 0.2, 'Veggies'),
  f('spinach', 'Spinach (cooked)', '1 cup', 41, 5.3, 6.8, 0.5, 'Veggies'),
  f('carrots', 'Carrots', '1 cup', 50, 1, 12, 0.3, 'Veggies'),
  f('tomato', 'Tomato', '1 medium', 22, 1, 5, 0.2, 'Veggies'),
  f('cucumber', 'Cucumber', '1 cup', 16, 0.7, 3.8, 0.1, 'Veggies'),

  // Fats
  f('olive-oil', 'Olive oil', '1 tbsp', 119, 0, 0, 13.5, 'Fats'),
  f('peanut-butter', 'Peanut butter', '2 tbsp', 190, 7, 7, 16, 'Fats'),
  f('almonds', 'Almonds', '28 g (handful)', 164, 6, 6, 14, 'Fats'),
  f('avocado', 'Avocado', '½ fruit', 120, 1.5, 6.4, 11, 'Fats'),
  f('butter', 'Butter', '1 tbsp', 102, 0.1, 0, 11.5, 'Fats'),

  // Snacks
  f('protein-bar', 'Protein bar', '1 bar', 200, 20, 22, 7, 'Snacks'),
  f('rice-cakes', 'Rice cakes', '2 cakes', 70, 1.4, 15, 0.6, 'Snacks'),
  f('popcorn', 'Popcorn (air-popped)', '3 cups', 93, 3, 19, 1, 'Snacks'),
  f('dark-chocolate', 'Dark chocolate', '20 g', 120, 1.5, 9, 8.5, 'Snacks'),

  // Drinks
  f('coffee-black', 'Black coffee / tea', '1 cup', 2, 0.3, 0, 0, 'Drinks'),
  f('coffee-milk', 'Coffee with milk & sugar', '1 cup', 60, 1.5, 9, 2, 'Drinks'),
  f('orange-juice', 'Orange juice', '1 cup', 112, 1.7, 26, 0.5, 'Drinks'),
  f('soda', 'Soda', '1 can', 140, 0, 39, 0, 'Drinks'),
  f('beer', 'Beer', '1 can', 153, 1.6, 13, 0, 'Drinks'),
]

export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'evening'

export const MEAL_SLOTS: { key: MealSlot; label: string; time: string }[] = [
  { key: 'breakfast', label: 'Breakfast', time: '7–9 am' },
  { key: 'lunch', label: 'Lunch', time: '12–1 pm' },
  { key: 'snack', label: 'Afternoon snack', time: '3–4 pm' },
  { key: 'dinner', label: 'Dinner', time: '6–8 pm' },
  { key: 'evening', label: 'Evening snack', time: 'optional' },
]

export interface MealItem {
  foodId: string
  qty: number
}

export type DayMeals = Record<MealSlot, MealItem[]>

/** Sample day: ~2,000 kcal and ~170 g protein. A starting point to customise. */
export const SAMPLE_DAY: DayMeals = {
  breakfast: [
    { foodId: 'egg', qty: 3 },
    { foodId: 'oats', qty: 1 },
    { foodId: 'banana', qty: 1 },
    { foodId: 'coffee-black', qty: 1 },
  ],
  lunch: [
    { foodId: 'chicken-breast', qty: 1.5 },
    { foodId: 'white-rice', qty: 1 },
    { foodId: 'mixed-veg', qty: 1 },
    { foodId: 'olive-oil', qty: 0.5 },
  ],
  snack: [
    { foodId: 'greek-yogurt', qty: 1 },
    { foodId: 'berries', qty: 1 },
    { foodId: 'almonds', qty: 1 },
  ],
  dinner: [
    { foodId: 'salmon', qty: 1.5 },
    { foodId: 'sweet-potato', qty: 1 },
    { foodId: 'broccoli', qty: 1 },
    { foodId: 'salad', qty: 1 },
  ],
  evening: [{ foodId: 'whey', qty: 1 }],
}

export const emptyDay = (): DayMeals => ({ breakfast: [], lunch: [], snack: [], dinner: [], evening: [] })
