export type MuscleId =
  | 'chestUpper'
  | 'chestMiddle'
  | 'chestLower'
  | 'deltFront'
  | 'deltSide'
  | 'deltRear'
  | 'traps'
  | 'upperBack'
  | 'lats'
  | 'lowerBack'
  | 'bicepsLong'
  | 'bicepsShort'
  | 'brachialis'
  | 'tricepsLong'
  | 'tricepsLateral'
  | 'forearms'
  | 'absUpper'
  | 'absLower'
  | 'obliques'
  | 'quadsCenter'
  | 'quadsOuter'
  | 'quadsInner'
  | 'adductors'
  | 'gluteMax'
  | 'gluteMed'
  | 'hamstrings'
  | 'calves'
  | 'soleus'

export type MuscleGroup = 'Chest' | 'Shoulders' | 'Back' | 'Arms' | 'Core' | 'Legs & Glutes'

export interface Muscle {
  id: MuscleId
  name: string
  /** Short plain-English description of what this part does / how it looks when built */
  role: string
  group: MuscleGroup
  view: 'front' | 'back' | 'both'
}

export type Equipment = 'dumbbells' | 'one dumbbell' | 'kettlebell' | 'bodyweight' | 'dumbbells + chair'

export interface Exercise {
  id: string
  name: string
  equipment: Equipment
  primary: MuscleId[]
  secondary: MuscleId[]
  steps: string[]
  tips: string[]
  mistakes: string[]
  easier: string
  harder: string
  /** search query for a video demo */
  video: string
}

export interface Prescription {
  exerciseId: string
  sets: number
  reps: string
  rest: string
  /** superset label, e.g. "A" pairs A1 + A2 */
  superset?: string
  note?: string
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface WorkoutDay {
  key: DayKey
  day: string
  short: string
  title: string
  subtitle: string
  focus: string[]
  /** gradient classes for the day hero */
  accent: string
  durationMin: number
  walk: string
  why: string
  warmup: WarmupItem[]
  blocks: Prescription[]
  rest?: boolean
}

export interface WarmupItem {
  /** warm-up move id (see data/warmups.ts); omitted for a plain text step */
  id?: string
  reps: string
  text?: string
}
