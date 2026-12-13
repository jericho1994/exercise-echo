import { ArrowRight, Check, ChevronDown, Clock, Footprints, HelpCircle, Info, Link2, Play, Repeat } from 'lucide-react'
import { useState } from 'react'
import { ExerciseFigure } from '../components/ExerciseFigure'
import { MuscleChips, Ring } from '../components/bits'
import { BodyMap } from '../components/BodyMap'
import { EXERCISES } from '../data/exercises'
import { WARMUPS } from '../data/warmups'
import { dayByKey } from '../data/program'
import type { DayKey, MuscleId, Prescription } from '../data/types'
import { isoForDay, parseSeconds } from '../lib/date'
import { useStored, type SetLog, type WalkLog } from '../lib/storage'
import { blockKey, dayProgress } from '../lib/stats'
import { useUi } from '../lib/ui'
import { RestDay } from './RestDay'

export function DayView({ dayKey, compactHeader = false }: { dayKey: DayKey; compactHeader?: boolean }) {
  const day = dayByKey(dayKey)
  const [log, setLog] = useStored<SetLog>('sets', {})
  const date = isoForDay(dayKey)
  const prog = dayProgress(dayKey, log)
  const [warmOpen, setWarmOpen] = useState(true)
  const [ssHelp, setSsHelp] = useState<string | null>(null)
  const { openExercise } = useUi()

  const dayMuscles = new Set<MuscleId>()
  day.blocks.forEach((b) => EXERCISES[b.exerciseId].primary.forEach((m) => dayMuscles.add(m)))

  // group consecutive superset blocks
  const groups: { label?: string; items: { b: Prescription; i: number }[] }[] = []
  const raw: { key?: string; items: { b: Prescription; i: number }[] }[] = []
  day.blocks.forEach((b, i) => {
    const last = raw[raw.length - 1]
    if (b.superset && last && last.key === b.superset) last.items.push({ b, i })
    else raw.push({ key: b.superset, items: [{ b, i }] })
  })
  // letter supersets A, B, C… in the order they appear on this day
  let letter = 0
  raw.forEach((g) => groups.push({ label: g.items.length > 1 ? String.fromCharCode(65 + letter++) : undefined, items: g.items }))

  const setCount = (b: Prescription, i: number, n: number) => {
    setLog((prev) => ({ ...prev, [date]: { ...(prev[date] ?? {}), [blockKey(b, i)]: n } }))
  }

  return (
    <div className="space-y-5">
      {/* hero */}
      <section className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${day.accent} p-[1px]`}>
        <div className="relative overflow-hidden rounded-[27px] bg-ink/80 p-5 sm:p-7">
          <div className={`pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gradient-to-br ${day.accent} opacity-30 blur-3xl`} />
          <div className="relative flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">{compactHeader ? `Today · ${day.day}` : day.day}</div>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{day.title}</h1>
              <p className="mt-1 text-sm text-white/70">{day.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip">
                  <Clock size={12} /> ~{day.durationMin} min
                </span>
                {!day.rest && <span className="chip">{day.blocks.length} exercises</span>}
                <span className="chip">
                  <Footprints size={12} /> + walk
                </span>
              </div>
            </div>
            {!day.rest ? (
              <Ring pct={prog.pct} size={76} stroke={7}>
                <div className="text-center">
                  <div className="text-lg font-extrabold leading-none text-white">{Math.round(prog.pct * 100)}%</div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/50">
                    {prog.done}/{prog.total} sets
                  </div>
                </div>
              </Ring>
            ) : (
              <div className="hidden h-28 w-28 sm:block">
                <ExerciseFigure id="walk" className="h-full w-full" />
              </div>
            )}
          </div>
          {!day.rest && (
            <div className="relative mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
              <p className="flex gap-2 text-sm leading-relaxed text-white/75">
                <Info size={16} className="mt-0.5 shrink-0 text-white/50" />
                {day.why}
              </p>
              <BodyMap primary={[...dayMuscles]} className="h-36 sm:h-40" labels={false} />
            </div>
          )}
        </div>
      </section>

      {day.rest ? (
        <RestDay />
      ) : (
        <>
          {/* warm-up */}
          <section className="card overflow-hidden">
            <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setWarmOpen((o) => !o)} aria-expanded={warmOpen}>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-400/10 text-amber-300">
                <Play size={18} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-bold text-white">Warm-up · 5 min</span>
                <span className="block text-xs text-slate-400">Don't skip it. Warm joints lift more and get hurt less. Tap a move to see how.</span>
              </span>
              <ChevronDown size={18} className={`text-slate-500 transition ${warmOpen ? 'rotate-180' : ''}`} />
            </button>
            {warmOpen && (
              <ul className="grid gap-2 border-t border-line p-3 sm:grid-cols-2">
                {day.warmup.map((w, i) => {
                  const move = w.id ? WARMUPS[w.id] : undefined
                  return (
                    <li key={i}>
                      {move ? (
                        <button
                          onClick={() => openExercise(move.id)}
                          className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white/[0.03] p-2 text-left transition hover:bg-white/[0.07]"
                        >
                          <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-panel-2 to-ink">
                            <ExerciseFigure id={move.id} className="h-full w-full" showCaption={false} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-white">{move.name}</span>
                            <span className="block text-xs font-semibold text-amber-300">{w.reps}</span>
                          </span>
                          <span className="pr-2 text-[11px] font-semibold text-slate-500">How to ›</span>
                        </button>
                      ) : (
                        <div className="flex h-full items-center gap-3 rounded-2xl border border-dashed border-line p-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
                            <Repeat size={18} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-white">{w.reps}</span>
                            <span className="block text-xs text-slate-400">{w.text}</span>
                          </span>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* exercises */}
          <section className="grid gap-3 lg:grid-cols-2">
            {groups.map((g, gi) =>
              g.items.length > 1 ? (
                <SupersetGroup
                  key={gi}
                  label={g.label!}
                  items={g.items}
                  counts={g.items.map(({ b, i }) => log[date]?.[blockKey(b, i)] ?? 0)}
                  onSet={(k, n) => setCount(g.items[k].b, g.items[k].i, n)}
                  helpOpen={ssHelp === g.label}
                  onToggleHelp={() => setSsHelp((v) => (v === g.label ? null : (g.label ?? null)))}
                />
              ) : (
                <ExerciseCard
                  key={gi}
                  b={g.items[0].b}
                  tag={String(gi + 1)}
                  done={log[date]?.[blockKey(g.items[0].b, g.items[0].i)] ?? 0}
                  onSet={(n) => setCount(g.items[0].b, g.items[0].i, n)}
                  restAfter
                />
              ),
            )}
          </section>

          <WalkCard dayKey={dayKey} text={day.walk} />
        </>
      )}
    </div>
  )
}

function SupersetGroup({
  label,
  items,
  counts,
  onSet,
  helpOpen,
  onToggleHelp,
}: {
  label: string
  items: { b: Prescription; i: number }[]
  counts: number[]
  onSet: (k: number, n: number) => void
  helpOpen: boolean
  onToggleHelp: () => void
}) {
  const rounds = Math.max(...items.map(({ b }) => b.sets))
  const rest = items[items.length - 1].b.rest
  const done = counts.map((c, k) => Math.min(c, items[k].b.sets))

  // next = first round that isn't finished, then the first exercise in it not done yet
  let next: { k: number; round: number } | null = null
  for (let r = 0; r < rounds && !next; r++) {
    const k = items.findIndex(({ b }, idx) => r < b.sets && done[idx] <= r)
    if (k >= 0) next = { k, round: r }
  }
  const name = (k: number) => EXERCISES[items[k].b.exerciseId].name

  return (
    <div className="rounded-[26px] border border-dashed border-flame/30 bg-flame/[0.03] p-2 lg:col-span-2">
      <div className="flex flex-wrap items-center gap-2 px-2 pb-2 pt-1">
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-300">
          <Link2 size={13} /> Superset {label}
        </span>
        <button
          onClick={onToggleHelp}
          className="ml-auto flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
          aria-expanded={helpOpen}
        >
          <HelpCircle size={13} /> How to do a superset
        </button>
      </div>

      {/* always-visible order */}
      <div className="mx-2 mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
        {items.map((_, k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="rounded-lg bg-white/[0.06] px-2 py-1 text-slate-200">
              <b className="text-orange-300">
                {label}
                {k + 1}
              </b>{' '}
              1 set
            </span>
            <ArrowRight size={12} className="text-slate-600" />
          </span>
        ))}
        <span className="rounded-lg bg-emerald-400/10 px-2 py-1 text-emerald-300">Rest {rest}</span>
        <span className="text-slate-500">· repeat {rounds}×</span>
      </div>

      <div className={`mx-2 mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${next ? 'bg-flame/10 text-orange-200' : 'bg-emerald-400/10 text-emerald-300'}`}>
        {next ? (
          <>
            <Play size={13} className="shrink-0 fill-current" />
            <span>
              Next: <b className="text-white">{label}{next.k + 1} · {name(next.k)}</b>{' '}
              <span className="text-orange-300/70">· round {next.round + 1} of {rounds}</span>
            </span>
          </>
        ) : (
          <>
            <Check size={14} strokeWidth={3} /> Superset {label} done. Move on to the next exercise.
          </>
        )}
      </div>

      {helpOpen && (
        <div className="mx-2 mb-2 rounded-2xl bg-ink/60 p-3 text-xs leading-relaxed text-slate-300">
          <p>
            Do <b className="text-white">1 set of each exercise back-to-back, with no rest in between</b>. Rest only after you finish both, then start the
            next round. <b className="text-white">Don't</b> finish all the sets of {label}1 first.
          </p>
          <ol className="mt-3 space-y-1.5">
            {Array.from({ length: rounds }).map((_, r) => {
              const roundDone = items.every(({ b }, k) => r >= b.sets || done[k] > r)
              const current = next?.round === r
              return (
                <li
                  key={r}
                  className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl px-2.5 py-2 ${
                    current ? 'bg-flame/10 ring-1 ring-flame/40' : roundDone ? 'opacity-50' : 'bg-white/[0.03]'
                  }`}
                >
                  <span className="w-16 shrink-0 font-bold text-slate-400">
                    {roundDone ? <Check size={13} className="inline text-emerald-400" strokeWidth={3} /> : null} Round {r + 1}
                  </span>
                  {items.map(({ b }, k) =>
                    r < b.sets ? (
                      <span key={k} className="flex items-center gap-1.5">
                        <span className={next && current && next.k === k ? 'font-bold text-white' : ''}>
                          <b className="text-orange-300">
                            {label}
                            {k + 1}
                          </b>{' '}
                          {name(k)}
                        </span>
                        <ArrowRight size={11} className="text-slate-600" />
                      </span>
                    ) : null,
                  )}
                  <span className="text-emerald-300">rest {rest}</span>
                </li>
              )
            })}
          </ol>
          <p className="mt-3 text-slate-400">
            Why: the two moves use opposite muscles, so one rests while the other works. You get the same results in about half the time, and your heart rate
            stays up for fat burning. Tick each set as you go. The rest timer starts after {label}
            {items.length}.
          </p>
        </div>
      )}

      <div className="grid gap-2 lg:grid-cols-2">
        {items.map(({ b, i }, k) => (
          <ExerciseCard
            key={i}
            b={b}
            tag={`${label}${k + 1}`}
            done={counts[k]}
            onSet={(n) => onSet(k, n)}
            restAfter={k === items.length - 1}
            isNext={next?.k === k}
          />
        ))}
      </div>
    </div>
  )
}

function ExerciseCard({
  b,
  tag,
  done,
  onSet,
  restAfter,
  isNext = false,
}: {
  b: Prescription
  tag: string
  done: number
  onSet: (n: number) => void
  restAfter: boolean
  isNext?: boolean
}) {
  const ex = EXERCISES[b.exerciseId]
  const { openExercise, startRest } = useUi()
  const complete = done >= b.sets

  const tap = (i: number) => {
    const next = done === i + 1 ? i : i + 1
    onSet(next)
    if (next > done && restAfter) startRest(parseSeconds(b.rest), ex.name)
  }

  return (
    <article className={`card relative overflow-hidden p-3 transition sm:p-4 ${complete ? 'border-emerald-400/30 bg-emerald-400/[0.04]' : isNext ? 'border-flame/50 ring-1 ring-flame/30' : ''}`}>
      <div className="flex gap-3 sm:gap-4">
        <button
          onClick={() => openExercise(ex.id, b)}
          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-panel-2 to-ink sm:h-28 sm:w-28"
          aria-label={`Open ${ex.name} demo`}
        >
          <ExerciseFigure id={ex.id} className="h-full w-full" showCaption={false} />
          <span className="absolute left-1.5 top-1.5 rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] font-extrabold text-white">{tag}</span>
        </button>
        <div className="min-w-0 flex-1">
          <button onClick={() => openExercise(ex.id, b)} className="block w-full text-left">
            <h3 className="truncate text-[15px] font-bold text-white sm:text-base">{ex.name}</h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-slate-400">
              <span className="font-bold text-orange-200">
                {b.sets} × {b.reps}
              </span>
              <span className="text-slate-600">•</span>
              <span>rest {b.rest}</span>
            </div>
            {b.note && <div className="mt-0.5 text-xs font-semibold text-amber-300/90">{b.note}</div>}
            <div className="mt-2 hidden sm:block">
              <MuscleChips primary={ex.primary} max={4} />
            </div>
            <div className="mt-2 sm:hidden">
              <MuscleChips primary={ex.primary.slice(0, 2)} max={2} />
            </div>
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {Array.from({ length: b.sets }).map((_, i) => {
          const on = i < done
          return (
            <button
              key={i}
              onClick={() => tap(i)}
              aria-label={`Set ${i + 1} ${on ? 'done' : 'not done'}`}
              className={`grid h-9 min-w-9 place-items-center rounded-xl px-2 text-xs font-bold transition active:scale-90 ${
                on ? 'bg-gradient-to-br from-flame to-rose text-white shadow-md shadow-rose-500/20' : 'border border-line bg-white/[0.04] text-slate-400 hover:bg-white/10'
              }`}
            >
              {on ? <Check size={15} strokeWidth={3} /> : i + 1}
            </button>
          )
        })}
        {isNext && !complete ? (
          <span className="ml-auto rounded-full bg-gradient-to-r from-flame to-rose px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">Do this next</span>
        ) : (
          <span className="ml-auto text-[11px] font-semibold text-slate-500">{complete ? '✓ Done' : 'Tap a set when done'}</span>
        )}
      </div>
    </article>
  )
}

export function WalkCard({ dayKey, text }: { dayKey: DayKey; text: string }) {
  const [walks, setWalks] = useStored<WalkLog>('walks', {})
  const date = isoForDay(dayKey)
  const done = !!walks[date]
  return (
    <section className={`card flex items-center gap-4 p-4 ${done ? 'border-emerald-400/30' : ''}`}>
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-panel-2 to-ink">
        <ExerciseFigure id="walk" className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Daily walk · fat burner</div>
        <div className="mt-0.5 text-sm font-semibold text-white">{text}</div>
        <div className="mt-0.5 text-xs text-slate-400">Aim for 8–10k steps. Incline: 8–12% at 4.5–5.5 km/h.</div>
      </div>
      <button
        onClick={() => setWalks((w) => ({ ...w, [date]: !done }))}
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition active:scale-90 ${
          done ? 'bg-emerald-500 text-white' : 'border border-line bg-white/5 text-slate-400'
        }`}
        aria-label={done ? 'Mark walk not done' : 'Mark walk done'}
      >
        <Check size={22} strokeWidth={3} />
      </button>
    </section>
  )
}
