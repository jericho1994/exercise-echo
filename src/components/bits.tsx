import type { ReactNode } from 'react'
import { MUSCLES } from '../data/muscles'
import type { MuscleId } from '../data/types'

export function MuscleChips({ primary, secondary = [], max = 99 }: { primary: MuscleId[]; secondary?: MuscleId[]; max?: number }) {
  const all = [...primary.map((m) => ({ m, p: true })), ...secondary.map((m) => ({ m, p: false }))]
  const shown = all.slice(0, max)
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map(({ m, p }) => (
        <span
          key={m}
          className={
            p
              ? 'inline-flex items-center rounded-full bg-gradient-to-r from-flame/20 to-rose/20 px-2.5 py-1 text-[11px] font-semibold text-orange-200 ring-1 ring-flame/30'
              : 'inline-flex items-center rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-400 ring-1 ring-white/10'
          }
        >
          {MUSCLES[m].name}
        </span>
      ))}
      {all.length > max && <span className="chip">+{all.length - max}</span>}
    </div>
  )
}

export function Ring({ pct, size = 56, stroke = 6, children }: { pct: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff8a4c" />
            <stop offset="1" stopColor="#ff3d6e" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring-g)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, pct)))}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">{children}</h2>
      {action}
    </div>
  )
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white/[0.03] p-3">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-extrabold text-white">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </div>
  )
}
