import { BedDouble, Footprints, StretchHorizontal, Zap } from 'lucide-react'
import { WalkCard } from './DayView'

const INTERVALS = [
  { block: 'Warm-up', what: 'Brisk walk', time: '5 min' },
  { block: '× 6–8 rounds', what: 'Easy jog (you can still talk)', time: '1 min' },
  { block: '', what: 'Walk to recover', time: '2–3 min' },
  { block: 'Cool-down', what: 'Easy walk', time: '5 min' },
]

const MOBILITY = [
  'Hip flexor stretch, 45s each side (kneel in a lunge, push your hips forward)',
  'Hamstring stretch, 45s each side',
  "Child's pose, 60s",
  'Doorway chest stretch, 45s each side',
  'Cat–cow, 10 slow reps',
  'Calf stretch against a wall, 45s each side',
]

export function RestDay() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Option
          icon={<Footprints size={20} />}
          title="Option 1 · Easy walk"
          body="45–60 min outside at a comfortable pace. This is the best default choice."
          color="text-emerald-300 bg-emerald-400/10"
        />
        <Option
          icon={<Zap size={20} />}
          title="Option 2 · Walk–run"
          body="Intervals (below). Only do this if your knees and shins feel good."
          color="text-orange-300 bg-orange-400/10"
        />
        <Option
          icon={<BedDouble size={20} />}
          title="Option 3 · Full rest"
          body="If you feel beaten up or slept badly, rest. Recovery is when you build muscle."
          color="text-sky-300 bg-sky-400/10"
        />
      </div>

      <section className="card p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <Zap size={16} className="text-orange-300" /> Walk–run intervals (beginner)
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          At 95 kg, running hits your joints hard, so build up slowly. Each week you feel good, add 15s of jogging to each round.
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-sm">
            <tbody>
              {INTERVALS.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="w-28 px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">{r.block}</td>
                  <td className="px-3 py-2.5 text-slate-200">{r.what}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-orange-200">{r.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <StretchHorizontal size={16} className="text-sky-300" /> 10-minute mobility (do it with any option)
        </h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {MOBILITY.map((m) => (
            <li key={m} className="flex gap-2 rounded-xl bg-white/[0.03] p-2.5 text-sm text-slate-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
              {m}
            </li>
          ))}
        </ul>
      </section>

      <WalkCard dayKey="sun" text="45–60 min easy walk (or walk–run)" />
    </div>
  )
}

function Option({ icon, title, body, color }: { icon: React.ReactNode; title: string; body: string; color: string }) {
  return (
    <div className="card p-4">
      <span className={`grid h-10 w-10 place-items-center rounded-2xl ${color}`}>{icon}</span>
      <div className="mt-3 text-sm font-bold text-white">{title}</div>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{body}</p>
    </div>
  )
}
