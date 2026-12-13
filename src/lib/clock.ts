import { useEffect, useState } from 'react'

type Listener = (t: number) => void
const listeners = new Set<Listener>()
let raf = 0
const start = performance.now()

function loop(now: number) {
  const t = (now - start) / 1000
  listeners.forEach((l) => l(t))
  raf = requestAnimationFrame(loop)
}

/** One shared requestAnimationFrame loop for every animated figure on the page. */
export function useClock(enabled: boolean): number {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!enabled) return
    listeners.add(setT)
    if (listeners.size === 1) raf = requestAnimationFrame(loop)
    return () => {
      listeners.delete(setT)
      if (listeners.size === 0) cancelAnimationFrame(raf)
    }
  }, [enabled])
  return t
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const h = () => setReduced(mq.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return reduced
}
