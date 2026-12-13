import { useState } from 'react'
import { ExerciseFigure } from '../components/ExerciseFigure'
import { MuscleChips } from '../components/bits'
import { EXERCISE_LIST } from '../data/exercises'
import { MUSCLES, MUSCLE_GROUPS } from '../data/muscles'
import { PROGRAM } from '../data/program'
import type { MuscleGroup } from '../data/types'
import { useUi } from '../lib/ui'

const daysFor = (id: string) => PROGRAM.filter((d) => d.blocks.some((b) => b.exerciseId === id)).map((d) => d.short)

export function Library() {
  const [group, setGroup] = useState<MuscleGroup | 'All'>('All')
  const { openExercise } = useUi()
  const list = EXERCISE_LIST.filter((e) => group === 'All' || e.primary.some((m) => MUSCLES[m].group === group))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Exercise <span className="text-gradient">library</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">{EXERCISE_LIST.length} moves, all doable with 2 × 15 kg dumbbells, a 15 kg kettlebell, a chair and the floor.</p>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {(['All', ...MUSCLE_GROUPS] as const).map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              group === g ? 'bg-gradient-to-r from-flame to-rose text-white' : 'border border-line bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {list.map((e) => (
          <button key={e.id} onClick={() => openExercise(e.id)} className="card group flex flex-col overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-white/15">
            <div className="aspect-square w-full bg-gradient-to-b from-panel-2 to-ink">
              <ExerciseFigure id={e.id} className="h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div>
                <h3 className="text-sm font-bold leading-tight text-white">{e.name}</h3>
                <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                  {e.equipment} · {daysFor(e.id).join(', ')}
                </div>
              </div>
              <MuscleChips primary={e.primary} max={2} />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
