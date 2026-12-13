# Forge: home workout plan

A 6-day plan for losing fat and building muscle with **2 × 15 kg dumbbells and one 15 kg kettlebell**. It works on desktop and phone (you can add it to your home screen).

## Stack
- **Vite** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** for styling, **lucide-react** for icons
- No backend: progress is saved in the browser's `localStorage`

## Run it
```bash
npm install
npm run dev       # http://localhost:5173 (also on your Wi-Fi IP, so you can open it on your phone)
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

## What's inside
| Page | What it does |
|---|---|
| Today | Today's workout: tap sets as you finish them, a rest timer starts automatically, and you can tick off your daily walk |
| Week | The full Mon–Sun split with progress and a muscle map for each day |
| Food | A meal plan for each day that you can customize: targets, portions, your own foods, copy a day to the week, shopping list |
| Muscles | Weekly sets for each muscle (upper/mid/lower chest, all 3 delt heads, biceps/triceps heads, etc.) |
| Moves | All 40 moves with animated demos (warm-up moves are on each workout day) |
| Guide | Calorie and protein calculator, walking guide, how to keep progressing with fixed weights, 12-week roadmap |
| Progress | Weight log and workout stats |

## Code map
- `src/data/program.ts` is the weekly schedule (sets, reps, rest, supersets)
- `src/data/exercises.ts` / `warmups.ts` have the exercise and warm-up instructions and target muscles
- `src/data/foods.ts` is the food database and sample meal day; `src/lib/nutrition.ts` holds the calorie and macro targets
- `src/data/poses.ts` + `src/lib/pose.ts` drive the animated figures (start/end poses solved with 2-bone IK)
- `src/components/BodyMap.tsx` is the front/back SVG muscle map
