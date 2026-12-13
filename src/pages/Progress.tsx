import { useState } from 'react'
import { Plus, Scale, Trash2, Trophy } from 'lucide-react'
import { SectionTitle, Stat } from '../components/bits'
import { PROGRAM } from '../data/program'
import { isoDate } from '../lib/date'
import { DEFAULT_PROFILE, useStored, type Profile, type SetLog, type WalkLog, type WeightEntry } from '../lib/storage'
import { dayProgress } from '../lib/stats'
import { WeekStrip } from './Today'

export function Progress() {
  const [weights, setWeights] = useStored<WeightEntry[]>('weights', [])
  const [profile] = useStored<Profile>('profile', DEFAULT_PROFILE)
  const [log] = useStored<SetLog>('sets', {})
  const [walks] = useStored<WalkLog>('walks', {})
  const [kg, setKg] = useState('')

  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date))
  const start = sorted[0]?.kg ?? profile.weightKg
  const latest = sorted[sorted.length - 1]?.kg ?? profile.weightKg
  const change = latest - start
  const toGo = latest - profile.goalKg
  const totalSets = Object.values(log).reduce((s, d) => s + Object.values(d).reduce((a, n) => a + n, 0), 0)
  const trainingDays = Object.values(log).filter((d) => Object.values(d).some((n) => n > 0)).length
  const walkDays = Object.values(walks).filter(Boolean).length
  const weekDone = PROGRAM.filter((d) => !d.rest && dayProgress(d.key, log).pct >= 1).length

  const add = () => {
    const v = parseFloat(kg)
    if (!v || v < 30 || v > 300) return
    const date = isoDate(new Date())
    setWeights((w) => [...w.filter((e) => e.date !== date), { date, kg: v }])
    setKg('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Your <span className="text-gradient">progress</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">Weigh yourself 2–3 mornings a week and watch the weekly trend, not single days.</p>
      </div>

      <WeekStrip />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="This week" value={`${weekDone}/6`} sub="workouts complete" />
        <Stat label="Weight change" value={`${change > 0 ? '+' : ''}${change.toFixed(1)} kg`} sub={`from ${start} kg`} />
        <Stat label="To goal" value={toGo > 0 ? `${toGo.toFixed(1)} kg` : 'Done 🎉'} sub={`goal ${profile.goalKg} kg`} />
        <Stat label="All time" value={`${trainingDays} days`} sub={`${totalSets} sets · ${walkDays} walks`} />
      </div>

      <section className="card p-5">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Scale size={18} className="text-flame" /> Weight log
          </span>
        </SectionTitle>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <input className="input flex-1" type="number" step="0.1" inputMode="decimal" placeholder="Today's weight (kg)" value={kg} onChange={(e) => setKg(e.target.value)} />
          <button type="submit" className="btn-primary shrink-0">
            <Plus size={16} /> Log
          </button>
        </form>

        {sorted.length === 0 ? (
          <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line p-8 text-center">
            <Trophy size={28} className="text-slate-600" />
            <p className="text-sm text-slate-400">No entries yet. Log your starting weight to begin.</p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {[...sorted].reverse().map((e, i, arr) => {
              const prev = arr[i + 1]
              const diff = prev ? e.kg - prev.kg : 0
              return (
                <li key={e.date} className="flex items-center gap-3 py-2.5">
                  <span className="w-28 text-sm text-slate-400">
                    {new Date(e.date + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="flex-1 text-base font-bold text-white">{e.kg.toFixed(1)} kg</span>
                  {prev && (
                    <span className={`text-xs font-bold ${diff < 0 ? 'text-emerald-400' : diff > 0 ? 'text-rose-400' : 'text-slate-500'}`}>
                      {diff > 0 ? '+' : ''}
                      {diff.toFixed(1)}
                    </span>
                  )}
                  <button
                    onClick={() => setWeights((w) => w.filter((x) => x.date !== e.date))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 hover:bg-white/5 hover:text-rose-400"
                    aria-label="Delete entry"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
