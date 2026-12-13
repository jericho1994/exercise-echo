import { useEffect, useRef, useState } from 'react'
import { Plus, Timer, X } from 'lucide-react'

export interface RestState {
  endsAt: number
  total: number
  label?: string
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[0, 0.22, 0.44].forEach((d) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 880
      g.gain.setValueAtTime(0.0001, ctx.currentTime + d)
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + d + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d + 0.18)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + d)
      o.stop(ctx.currentTime + d + 0.2)
    })
    setTimeout(() => ctx.close(), 1000)
  } catch {
    /* audio unavailable */
  }
  navigator.vibrate?.([200, 100, 200])
}

export function RestTimer({ state, onChange }: { state: RestState | null; onChange: (s: RestState | null) => void }) {
  const [now, setNow] = useState(Date.now())
  const fired = useRef(false)

  useEffect(() => {
    if (!state) return
    fired.current = false
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [state])

  const left = state ? Math.max(0, Math.ceil((state.endsAt - now) / 1000)) : 0

  useEffect(() => {
    if (state && left === 0 && !fired.current) {
      fired.current = true
      beep()
      const t = setTimeout(() => onChange(null), 2500)
      return () => clearTimeout(t)
    }
  }, [left, state, onChange])

  if (!state) return null
  const pct = state.total ? 1 - left / state.total : 1
  const mm = Math.floor(left / 60)
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-6">
      <div className="animate-sheet pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-panel-2/95 p-3 pr-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-flame/25 to-rose/25 transition-[width] duration-300"
          style={{ width: `${pct * 100}%` }}
        />
        <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-flame to-rose">
          <Timer size={20} className="text-white" />
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {left === 0 ? 'Go! Next set' : 'Rest'}
            {state.label ? ` · ${state.label}` : ''}
          </div>
          <div className="text-2xl font-extrabold tabular-nums text-white">
            {mm}:{ss}
          </div>
        </div>
        <button
          className="relative grid h-10 w-12 place-items-center rounded-xl bg-white/10 text-xs font-bold text-white active:scale-95"
          onClick={() => onChange({ ...state, endsAt: state.endsAt + 15000, total: state.total + 15 })}
          aria-label="Add 15 seconds"
        >
          <Plus size={14} />
          15s
        </button>
        <button
          className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-400 hover:text-white active:scale-95"
          onClick={() => onChange(null)}
          aria-label="Skip rest"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  )
}
