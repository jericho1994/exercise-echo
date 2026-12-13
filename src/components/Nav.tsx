import { Activity, BookOpen, CalendarDays, Dumbbell, Flame, LineChart, UtensilsCrossed } from 'lucide-react'
import type { Route } from '../lib/router'

const TABS = [
  { href: '#/', label: 'Today', icon: Flame, match: ['today', 'day'] },
  { href: '#/week', label: 'Week', icon: CalendarDays, match: ['week'] },
  { href: '#/food', label: 'Food', icon: UtensilsCrossed, match: ['food'] },
  { href: '#/muscles', label: 'Muscles', icon: Activity, match: ['muscles'] },
  { href: '#/library', label: 'Moves', icon: Dumbbell, match: ['library'] },
  { href: '#/guide', label: 'Guide', icon: BookOpen, match: ['guide'] },
  { href: '#/progress', label: 'Progress', icon: LineChart, match: ['progress'] },
] as const

export function TopNav({ route }: { route: Route }) {
  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-ink/70 backdrop-blur-xl md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <a href="#/" className="flex items-center gap-2.5">
          <Logo />
          <span className="text-lg font-extrabold tracking-tight text-white">Forge</span>
        </a>
        <nav className="flex items-center gap-1">
          {TABS.map((t) => {
            const active = (t.match as readonly string[]).includes(route.name)
            return (
              <a
                key={t.href}
                href={t.href}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <t.icon size={16} className={active ? 'text-flame' : ''} />
                {t.label}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/85 backdrop-blur-xl md:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-7">
        {TABS.map((t) => {
          const active = (t.match as readonly string[]).includes(route.name)
          return (
            <a
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold tracking-tight transition ${
                active ? 'text-white' : 'text-slate-500'
              }`}
            >
              <span className={`grid h-7 w-10 place-items-center rounded-full transition ${active ? 'bg-gradient-to-r from-flame/25 to-rose/25' : ''}`}>
                <t.icon size={18} className={active ? 'text-flame' : ''} />
              </span>
              {t.label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-xl bg-gradient-to-br from-flame to-rose shadow-lg shadow-rose-500/30"
      style={{ width: size, height: size }}
    >
      <Dumbbell size={size * 0.58} className="text-white" strokeWidth={2.5} />
    </span>
  )
}

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-line bg-ink/75 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl md:hidden">
      <Logo size={28} />
      <span className="text-base font-extrabold tracking-tight text-white">Forge</span>
      <span className="ml-auto text-xs font-medium text-slate-500">Fat loss · Muscle</span>
    </header>
  )
}
