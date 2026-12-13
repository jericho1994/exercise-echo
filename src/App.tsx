import { useCallback, useMemo, useState } from 'react'
import { BottomNav, MobileHeader, TopNav } from './components/Nav'
import { ExerciseSheet } from './components/ExerciseSheet'
import { RestTimer, type RestState } from './components/RestTimer'
import { DAY_ORDER } from './data/program'
import type { DayKey, Prescription } from './data/types'
import { useRoute } from './lib/router'
import { UiContext } from './lib/ui'
import { DayView } from './pages/DayView'
import { FoodPage } from './pages/Food'
import { Guide } from './pages/Guide'
import { Library } from './pages/Library'
import { Muscles } from './pages/Muscles'
import { Progress } from './pages/Progress'
import { Today, WeekStrip } from './pages/Today'
import { Week } from './pages/Week'

export default function App() {
  const route = useRoute()
  const [sheet, setSheet] = useState<{ id: string; rx?: Prescription } | null>(null)
  const [rest, setRest] = useState<RestState | null>(null)

  const ui = useMemo(
    () => ({
      openExercise: (id: string, rx?: Prescription) => setSheet({ id, rx }),
      startRest: (seconds: number, label?: string) => setRest({ endsAt: Date.now() + seconds * 1000, total: seconds, label }),
    }),
    [],
  )
  const closeSheet = useCallback(() => setSheet(null), [])

  let page: React.ReactNode
  switch (route.name) {
    case 'week':
      page = <Week />
      break
    case 'day': {
      const key = (DAY_ORDER as string[]).includes(route.key) ? (route.key as DayKey) : 'mon'
      page = (
        <div className="space-y-5">
          <WeekStrip active={key} />
          <DayView dayKey={key} />
        </div>
      )
      break
    }
    case 'muscles':
      page = <Muscles />
      break
    case 'library':
      page = <Library />
      break
    case 'guide':
      page = <Guide />
      break
    case 'food':
      page = <FoodPage />
      break
    case 'progress':
      page = <Progress />
      break
    default:
      page = <Today />
  }

  return (
    <UiContext.Provider value={ui}>
      <TopNav route={route} />
      <MobileHeader />
      <main className="mx-auto max-w-6xl px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-5 md:px-6 md:pb-16 md:pt-8">{page}</main>
      <BottomNav route={route} />
      <RestTimer state={rest} onChange={setRest} />
      {sheet && <ExerciseSheet id={sheet.id} rx={sheet.rx} onClose={closeSheet} />}
    </UiContext.Provider>
  )
}
