import { useMemo, useState } from 'react'
import { MousePointerClick } from 'lucide-react'
import { BodyMap } from '../components/BodyMap'
import { EXERCISES } from '../data/exercises'
import { MUSCLES, MUSCLE_GROUPS, musclesByGroup } from '../data/muscles'
import { dayByKey } from '../data/program'
import type { MuscleId } from '../data/types'
import { weeklyVolume } from '../lib/stats'
import { useUi } from '../lib/ui'

export function Muscles() {
  const volume = useMemo(() => weeklyVolume(), [])
  const [sel, setSel] = useState<MuscleId>('chestUpper')
  const { openExercise } = useUi()
  const heat = Object.fromEntries(Object.entries(volume).map(([k, v]) => [k, v.sets])) as Record<MuscleId, number>
  const m = MUSCLES[sel]
  const hits = volume[sel].hits.slice().sort((a, b) => (a.role === b.role ? 0 : a.role === 'primary' ? -1 : 1))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Every muscle, <span className="text-gradient">every angle</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          The map shows your weekly training volume for each muscle. Brighter means more sets. Tap any muscle to see what it does and which exercises train it.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <section className="card flex flex-col items-center p-4">
          <BodyMap heat={heat} selected={sel} onSelect={setSel} className="h-[380px] w-full sm:h-[460px]" />
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
            <MousePointerClick size={13} /> Tap a muscle
            <span className="ml-3 h-2 w-16 rounded-full bg-gradient-to-r from-[rgba(255,106,61,0.35)] to-[rgba(255,106,61,1)]" />
            more sets
          </div>
        </section>

        <section className="card p-5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-flame">{m.group}</div>
          <h2 className="mt-1 text-2xl font-extrabold text-white">{m.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">{m.role}</p>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{volume[sel].sets}</span>
            <span className="text-sm text-slate-400">effective sets / week</span>
          </div>
          <p className="text-[11px] text-slate-500">Main-target sets count as 1 and helper sets as ½. Aim for 10–20 a week for growth.</p>
          <ul className="mt-4 space-y-2">
            {hits.map((h, i) => {
              const ex = EXERCISES[h.exerciseId]
              const d = dayByKey(h.day)
              return (
                <li key={i}>
                  <button
                    onClick={() => openExercise(ex.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white/[0.03] p-3 text-left transition hover:bg-white/[0.07]"
                  >
                    <span className={`rounded-lg bg-gradient-to-r ${d.accent} px-2 py-1 text-[10px] font-extrabold uppercase text-white`}>{d.short}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{ex.name}</span>
                      <span className="text-[11px] text-slate-500">{h.sets} sets</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        h.role === 'primary' ? 'bg-flame/15 text-orange-300' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {h.role === 'primary' ? 'Main' : 'Helper'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MUSCLE_GROUPS.map((g) => (
          <div key={g} className="card p-4">
            <h3 className="text-sm font-bold text-white">{g}</h3>
            <ul className="mt-3 space-y-2.5">
              {musclesByGroup(g).map((mm) => {
                const v = volume[mm.id].sets
                return (
                  <li key={mm.id}>
                    <button onClick={() => setSel(mm.id)} className="w-full text-left">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-semibold ${sel === mm.id ? 'text-orange-200' : 'text-slate-300'}`}>{mm.name}</span>
                        <span className="tabular-nums text-slate-500">{v} sets</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                        <div className="h-full rounded-full bg-gradient-to-r from-flame to-rose" style={{ width: `${Math.min(100, (v / 20) * 100)}%` }} />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  )
}
