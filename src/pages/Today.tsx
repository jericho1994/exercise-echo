import { Check } from 'lucide-react'
import { PROGRAM, todayKey } from '../data/program'
import { isoForDay, prettyDate } from '../lib/date'
import { useStored, type SetLog, type WalkLog } from '../lib/storage'
import { dayProgress } from '../lib/stats'
import { DayView } from './DayView'

export function WeekStrip({ active }: { active?: string }) {
  const [log] = useStored<SetLog>('sets', {})
  const [walks] = useStored<WalkLog>('walks', {})
  const today = todayKey()
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
      {PROGRAM.map((d) => {
        const p = dayProgress(d.key, log)
        const walked = walks[isoForDay(d.key)]
        const done = d.rest ? walked : p.pct >= 1
        const isToday = d.key === today
        const isActive = active ? d.key === active : isToday
        return (
          <a
            key={d.key}
            href={`#/day/${d.key}`}
            className={`relative flex min-w-[64px] flex-1 flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 transition ${
              isActive ? 'border-flame/50 bg-gradient-to-b from-flame/15 to-rose/5' : 'border-line bg-white/[0.03] hover:bg-white/[0.06]'
            }`}
          >
            <span className={`text-[11px] font-bold uppercase tracking-wider ${isToday ? 'text-flame' : 'text-slate-500'}`}>{d.short}</span>
            <span
              className={`grid h-8 w-8 place-items-center rounded-full text-[10px] font-extrabold ${
                done ? 'bg-gradient-to-br from-flame to-rose text-white' : p.pct > 0 ? 'bg-flame/20 text-orange-200' : 'bg-white/5 text-slate-500'
              }`}
            >
              {done ? <Check size={14} strokeWidth={3} /> : d.rest ? 'R' : `${Math.round(p.pct * 100)}`}
            </span>
            <span className="max-w-full truncate text-[10px] font-medium text-slate-400">{d.title.split(' ')[0]}</span>
          </a>
        )
      })}
    </div>
  )
}

export function Today() {
  const key = todayKey()
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-slate-400">{prettyDate(new Date())}</p>
        <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {greet}. <span className="text-gradient">Let's forge.</span>
        </h1>
      </div>
      <WeekStrip />
      <DayView dayKey={key} compactHeader />
    </div>
  )
}
