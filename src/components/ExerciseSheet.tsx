import { useEffect } from 'react'
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, CheckCircle2, PlayCircle, Repeat, Timer, X } from 'lucide-react'
import { EXERCISES } from '../data/exercises'
import { MUSCLES } from '../data/muscles'
import { WARMUPS } from '../data/warmups'
import type { Prescription } from '../data/types'
import { BodyMap } from './BodyMap'
import { ExerciseFigure } from './ExerciseFigure'

export function ExerciseSheet({ id, rx, onClose }: { id: string; rx?: Prescription; onClose: () => void }) {
  const ex = EXERCISES[id] ?? WARMUPS[id]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  if (!ex) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={ex.name}>
      <button className="animate-fade absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Close" />
      <div className="animate-sheet relative flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-panel shadow-2xl md:rounded-[28px]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-white/15 md:hidden" />
        <div className="flex items-start gap-3 px-5 pb-3 pt-3 md:px-7 md:pt-6">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-widest text-flame">{ex.equipment}</div>
            <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white md:text-3xl">{ex.name}</h2>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-slate-300 hover:bg-white/10" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-7 md:pb-7">
          <div className="grid gap-4 md:grid-cols-[1.25fr_1fr]">
            <div className="overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-panel-2 to-ink">
              <ExerciseFigure id={ex.id} className="h-[36dvh] w-full md:h-auto md:aspect-[200/206]" />
            </div>
            <div className="flex flex-col gap-3 rounded-3xl border border-line bg-panel-2/60 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">What it targets</div>
              <BodyMap primary={ex.primary} secondary={ex.secondary} className="h-56 md:h-64" />
              <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-slate-400">
                <span className="flex items-center gap-1.5">
                  <i className="h-2.5 w-2.5 rounded-full bg-gradient-to-b from-flame to-rose" /> Main target
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="h-2.5 w-2.5 rounded-full bg-orange-300/60" /> Helper
                </span>
              </div>
            </div>
          </div>

          {rx && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              <RxStat icon={<Repeat size={16} />} label="Sets" value={String(rx.sets)} />
              <RxStat icon={<CheckCircle2 size={16} />} label="Reps" value={rx.reps} />
              <RxStat icon={<Timer size={16} />} label="Rest" value={rx.rest} />
            </div>
          )}

          <section className="mt-5">
            <h3 className="mb-2 text-sm font-bold text-white">Muscles worked</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {ex.primary.map((m) => (
                <li key={m} className="rounded-2xl border border-flame/20 bg-flame/5 p-3">
                  <div className="text-sm font-bold text-orange-200">{MUSCLES[m].name}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-slate-400">{MUSCLES[m].role}</div>
                </li>
              ))}
            </ul>
            {ex.secondary.length > 0 && (
              <p className="mt-2 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Also helps: </span>
                {ex.secondary.map((m) => MUSCLES[m].name).join(' · ')}
              </p>
            )}
          </section>

          <section className="mt-6">
            <h3 className="mb-3 text-sm font-bold text-white">How to do it</h3>
            <ol className="space-y-2.5">
              {ex.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame to-rose text-xs font-extrabold text-white">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-sm leading-relaxed text-slate-300">{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">Pro tips</h4>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {ex.tips.map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">Avoid</h4>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {ex.mistakes.map((t) => (
                  <li key={t} className="flex gap-2">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
              <h4 className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                <ArrowDownCircle size={14} /> Too hard?
              </h4>
              <p className="text-sm text-slate-300">{ex.easier}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
              <h4 className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fuchsia-300">
                <ArrowUpCircle size={14} /> Too easy with 15 kg?
              </h4>
              <p className="text-sm text-slate-300">{ex.harder}</p>
            </div>
          </div>

          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ex.video)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-5 w-full py-3"
          >
            <PlayCircle size={18} /> Watch a video demo
          </a>
        </div>
      </div>
    </div>
  )
}

function RxStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/[0.03] p-3 text-center">
      <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-base font-extrabold text-white">{value}</div>
    </div>
  )
}
