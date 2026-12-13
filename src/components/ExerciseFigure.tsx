import { useEffect, useRef, useState } from 'react'
import { POSES } from '../data/poses'
import { repPhase, solve, type Anim, type Solved, type Vec } from '../lib/pose'
import { useClock, usePrefersReducedMotion } from '../lib/clock'

const NEAR = '#eef2f7'
const FAR = '#6f7d90'
const ACCENT = '#ff6a3d'
const FLOOR_Y = 186

interface Props {
  id: string
  className?: string
  /** force a static blend (0 = start, 1 = end) */
  frame?: number
  showCaption?: boolean
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

const line = (a: Vec, b: Vec) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`

function Foot({ at, angle, color }: { at: Vec; angle: number; color: string }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      <path d="M-2 3 L10 3" stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  )
}

function Dumbbell({ at }: { at: Vec }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <circle r={7.5} fill={ACCENT} />
      <circle r={7.5} fill="none" stroke="#0b0f14" strokeOpacity={0.35} strokeWidth={1.5} />
      <circle r={2.4} fill="#0b0f14" fillOpacity={0.55} />
    </g>
  )
}

function Kettlebell({ at, dir }: { at: Vec; dir: Vec }) {
  const angle = (Math.atan2(dir[1], dir[0]) * 180) / Math.PI - 90
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      <path d="M-5.5 7 C-6.5 -3 6.5 -3 5.5 7" fill="none" stroke={ACCENT} strokeWidth={3} />
      <circle cy={12} r={9} fill={ACCENT} />
      <rect x={-5} y={14} width={10} height={3} rx={1.5} fill="#0b0f14" fillOpacity={0.3} />
    </g>
  )
}

function Limb({ a, b, c, color, w }: { a: Vec; b: Vec; c: Vec; color: string; w: number }) {
  return (
    <path
      d={`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}`}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  )
}

export function Figure({ anim, s }: { anim: Anim; s: Solved }) {
  const front = anim.view === 'front'
  const farColor = front ? '#c9d2de' : FAR
  const kbDir = (i: number): Vec => (anim.kbMode === 'arm' ? s.foreDir[i] : [0, 1])

  const tool = (i: 0 | 1) => {
    const t = anim.tools?.[i]
    if (!t) return null
    if (t === 'db') return <Dumbbell key={`t${i}`} at={s.hands[i]} />
    return <Kettlebell key={`t${i}`} at={s.hands[i]} dir={kbDir(i)} />
  }

  const legs = (
    <g>
      <Limb a={s.hips[1]} b={s.knees[1]} c={s.feet[1]} color={farColor} w={front ? 10 : 9} />
      <Foot at={s.feet[1]} angle={front ? 90 : s.toes[1]} color={farColor} />
      <Limb a={s.hips[0]} b={s.knees[0]} c={s.feet[0]} color={NEAR} w={front ? 10 : 9.5} />
      <Foot at={s.feet[0]} angle={front ? 90 : s.toes[0]} color={NEAR} />
    </g>
  )

  return (
    <g>
      {/* far arm behind body */}
      {!front && !anim.hideFarArm && (
        <g>
          <Limb a={s.shoulders[1]} b={s.elbows[1]} c={s.hands[1]} color={FAR} w={8} />
          {tool(1)}
        </g>
      )}
      {!anim.legsInFront && legs}
      {/* torso */}
      {front ? (
        <path
          d={`M${s.shoulders[0][0]} ${s.shoulders[0][1]} L${s.shoulders[1][0]} ${s.shoulders[1][1]} L${s.hips[1][0]} ${s.hips[1][1]} L${s.hips[0][0]} ${s.hips[0][1]} Z`}
          fill={NEAR}
          stroke={NEAR}
          strokeWidth={9}
          strokeLinejoin="round"
        />
      ) : (
        <path d={line(s.hip, s.neck)} stroke={NEAR} strokeWidth={15} strokeLinecap="round" />
      )}
      <circle cx={s.head[0]} cy={s.head[1]} r={10} fill={NEAR} />
      {anim.legsInFront && legs}
      {front && (
        <g>
          <Limb a={s.shoulders[1]} b={s.elbows[1]} c={s.hands[1]} color={farColor} w={8.5} />
          {tool(1)}
        </g>
      )}
      <Limb a={s.shoulders[0]} b={s.elbows[0]} c={s.hands[0]} color={front ? '#c9d2de' : NEAR} w={8.5} />
      {tool(0)}
    </g>
  )
}

export function ExerciseFigure({ id, className = '', frame, showCaption = true }: Props) {
  const anim = POSES[id]
  const reduced = usePrefersReducedMotion()
  const [ref, inView] = useInView<HTMLDivElement>()
  const animate = frame === undefined && !reduced && inView
  const time = useClock(animate)
  if (!anim) return null
  const period = anim.period ?? 2.8
  const live = anim.spin ? (time % period) / period : repPhase(time, period)
  const t = frame ?? (reduced ? (anim.spin ? 0.25 : 1) : live)
  const s = solve(anim, t)

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg viewBox="0 -12 200 206" className="h-full w-full" role="img" aria-label={`Animated demonstration of ${id.replace(/-/g, ' ')}`}>
        <defs>
          <radialGradient id="fig-glow" cx="50%" cy="60%" r="60%">
            <stop offset="0" stopColor="#ff6a3d" stopOpacity="0.14" />
            <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="-12" width="200" height="206" fill="url(#fig-glow)" />
        {anim.props?.map((p, i) => (
          <g key={i}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill="#263140" />
            <rect x={p.x} y={p.y} width={p.w} height={3} rx={1.5} fill="#3a4859" />
          </g>
        ))}
        {anim.floor !== false && <line x1="0" x2="200" y1={FLOOR_Y + 1} y2={FLOOR_Y + 1} stroke="#2b3644" strokeWidth={2} />}
        <Figure anim={anim} s={s} />
      </svg>
      {showCaption && anim.caption && (
        <span className="absolute left-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-slate-300">{anim.caption}</span>
      )}
    </div>
  )
}
