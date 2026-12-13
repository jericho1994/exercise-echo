import { ArrowRight, Clock, Footprints, Repeat2, Shuffle, Target } from 'lucide-react'
import { BodyMap } from '../components/BodyMap'
import { Ring } from '../components/bits'
import { EXERCISES } from '../data/exercises'
import { PROGRAM, todayKey } from '../data/program'
import type { MuscleId } from '../data/types'
import { useStored, type SetLog } from '../lib/storage'
import { dayProgress } from '../lib/stats'

const WHY = [
  {
    icon: Repeat2,
    title: 'Every muscle twice a week',
    body: 'Research shows training each muscle 2× per week builds more muscle than 1×. This split repeats every area twice.',
  },
  {
    icon: Shuffle,
    title: 'Opposite-muscle supersets',
    body: 'Chest pairs with back and biceps with triceps. One rests while the other works, so workouts are shorter and burn more.',
  },
  {
    icon: Target,
    title: 'Every angle covered',
    body: 'Upper, middle and lower chest. Front, side and rear delts. Each head of the biceps and triceps. Quads, hamstrings, glutes and calves from 2 angles.',
  },
  {
    icon: Footprints,
    title: 'Daily walking for fat loss',
    body: 'Walking burns fat without hurting recovery. 30–45 min a day can add 1,500–2,500 kcal burned per week.',
  },
]

export function Week() {
  const [log] = useStored<SetLog>('sets', {})
  const today = todayKey()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Your <span className="text-gradient">weekly split</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          6 training days and 1 recovery day, built for 2 × 15 kg dumbbells and a 15 kg kettlebell. Legs are paired with core, chest with back, and shoulders with arms.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PROGRAM.map((d) => {
          const p = dayProgress(d.key, log)
          const muscles = new Set<MuscleId>()
          d.blocks.forEach((b) => EXERCISES[b.exerciseId].primary.forEach((m) => muscles.add(m)))
          return (
            <a
              key={d.key}
              href={`#/day/${d.key}`}
              className={`card group relative flex flex-col overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-white/15 ${
                d.key === today ? 'ring-2 ring-flame/50' : ''
              }`}
            >
              <div className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${d.accent} opacity-20 blur-2xl transition group-hover:opacity-30`} />
              <div className="relative flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-lg bg-gradient-to-r ${d.accent} px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white`}>{d.short}</span>
                    {d.key === today && <span className="text-[11px] font-bold uppercase tracking-wider text-flame">Today</span>}
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold leading-tight text-white">{d.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{d.subtitle}</p>
                </div>
                {!d.rest && (
                  <Ring pct={p.pct} size={46} stroke={5}>
                    <span className="text-[10px] font-bold text-white">{Math.round(p.pct * 100)}%</span>
                  </Ring>
                )}
              </div>
              <div className="relative mt-3 flex items-end gap-3">
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {d.focus.map((f) => (
                    <span key={f} className="chip">
                      {f}
                    </span>
                  ))}
                </div>
                {!d.rest && <BodyMap primary={[...muscles]} className="h-24 shrink-0" labels={false} />}
              </div>
              <div className="relative mt-3 flex items-center gap-3 border-t border-line pt-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock size={13} /> {d.durationMin} min
                </span>
                <span className="flex items-center gap-1">
                  <Footprints size={13} /> {d.rest ? 'Walk / rest' : 'Walk 30–45 min'}
                </span>
                <ArrowRight size={16} className="ml-auto text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
            </a>
          )
        })}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-white">Why this split works</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {WHY.map((w) => (
            <div key={w.title} className="card flex gap-3 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-flame/20 to-rose/20 text-orange-300">
                <w.icon size={19} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">{w.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{w.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
