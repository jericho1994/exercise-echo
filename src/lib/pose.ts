/**
 * Tiny 2D pose engine. A pose describes hip position, torso lean, and where the hands and feet are;
 * elbows and knees are solved with two-bone inverse kinematics so limbs keep their length while animating.
 */
export type Vec = [number, number]
export type Bend = 1 | -1
export type Tool = 'db' | 'kb'

export interface Pose {
  hip: Vec
  /** degrees from vertical; + leans toward facing direction (right) */
  torso: number
  neck?: number
  /** near (or viewer-left in front view), far (viewer-right) */
  hands: [Vec, Vec]
  feet: [Vec, Vec]
  /** foot angle in degrees: 0 = flat pointing right, + rotates toe downward */
  toes?: [number, number]
  /** explicit joint override (skips IK) */
  elbows?: [Vec | null, Vec | null]
  knees?: [Vec | null, Vec | null]
  /** lift shoulders (front view shrug) */
  shrug?: number
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
  label?: string
}

export interface Anim {
  view?: 'side' | 'front'
  a: Pose
  b: Pose
  elbowBend?: [Bend, Bend]
  kneeBend?: [Bend, Bend]
  tools?: [Tool | null, Tool | null]
  /** kettlebell hangs below the hand ("hang", default) or extends along the forearm ("arm") */
  kbMode?: 'hang' | 'arm'
  props?: Box[]
  floor?: boolean
  legsInFront?: boolean
  /** hide a limb, e.g. far arm hidden behind body */
  hideFarArm?: boolean
  caption?: string
  /** seconds for one full rep */
  period?: number
  /** arms circle continuously around the shoulder (t is a 0..1 turn) */
  spin?: { radius: number }
}

export const L = { torso: 52, head: 16, upper: 30, fore: 28, thigh: 40, shin: 40 }
const SHOULDER_HALF = 17
const HIP_HALF = 10

const rad = (d: number) => (d * Math.PI) / 180
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]]
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]]
const len = (v: Vec) => Math.hypot(v[0], v[1])
const rot = (v: Vec, deg: number): Vec => {
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]
}
const same = (a: Vec, b: Vec) => Math.abs(a[0] - b[0]) < 0.5 && Math.abs(a[1] - b[1]) < 0.5

/** Two-bone IK. bend chooses which side the middle joint goes. */
export function ik(root: Vec, target: Vec, l1: number, l2: number, bend: Bend): { joint: Vec; end: Vec } {
  const d0 = sub(target, root)
  let d = len(d0)
  const u: Vec = d < 1e-6 ? [0, 1] : [d0[0] / d, d0[1] / d]
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const A = (Math.acos(Math.min(1, Math.max(-1, cosA))) * 180) / Math.PI
  const dir = rot(u, bend * A)
  const joint = add(root, [dir[0] * l1, dir[1] * l1])
  const toT = sub(target, joint)
  const lt = len(toT) || 1
  const end = add(joint, [(toT[0] / lt) * l2, (toT[1] / lt) * l2])
  return { joint, end }
}

export interface Solved {
  head: Vec
  neck: Vec
  hip: Vec
  shoulders: [Vec, Vec]
  hips: [Vec, Vec]
  elbows: [Vec, Vec]
  hands: [Vec, Vec]
  knees: [Vec, Vec]
  feet: [Vec, Vec]
  toes: [number, number]
  /** forearm direction for tools */
  foreDir: [Vec, Vec]
}

function polarAround(pivotA: Vec, pivotB: Vec, pA: Vec, pB: Vec, t: number): Vec {
  const ra = sub(pA, pivotA)
  const rb = sub(pB, pivotB)
  const la = len(ra)
  const lb = len(rb)
  let aa = Math.atan2(ra[1], ra[0])
  let ab = Math.atan2(rb[1], rb[0])
  let diff = ab - aa
  if (diff > Math.PI) ab -= 2 * Math.PI
  if (diff < -Math.PI) aa -= 2 * Math.PI
  diff = ab - aa
  const ang = aa + diff * t
  const r = lerp(la, lb, t)
  const pivot = lerpV(pivotA, pivotB, t)
  return [pivot[0] + Math.cos(ang) * r, pivot[1] + Math.sin(ang) * r]
}

function base(p: Pose, view: 'side' | 'front') {
  const neck = add(p.hip, [Math.sin(rad(p.torso)) * L.torso, -Math.cos(rad(p.torso)) * L.torso])
  const n = p.torso + (p.neck ?? 0)
  const head = add(neck, [Math.sin(rad(n)) * L.head, -Math.cos(rad(n)) * L.head])
  let shoulders: [Vec, Vec]
  let hips: [Vec, Vec]
  if (view === 'front') {
    const so = rot([SHOULDER_HALF, 0], p.torso)
    const ho = rot([HIP_HALF, 0], p.torso)
    const lift: Vec = [0, -(p.shrug ?? 0)]
    shoulders = [add(sub(neck, so), lift), add(add(neck, so), lift)]
    hips = [sub(p.hip, ho), add(p.hip, ho)]
  } else {
    shoulders = [neck, neck]
    hips = [p.hip, p.hip]
  }
  return { neck, head, shoulders, hips }
}

export function solve(anim: Anim, t: number): Solved {
  const view = anim.view ?? 'side'
  const { a, b } = anim
  const eb = anim.elbowBend ?? (view === 'front' ? [1, -1] : [1, 1])
  const kb = anim.kneeBend ?? (view === 'front' ? [1, -1] : [-1, -1])

  const ba = base(a, view)
  const bb = base(b, view)

  const pose: Pose = {
    hip: lerpV(a.hip, b.hip, t),
    torso: lerp(a.torso, b.torso, t),
    neck: lerp(a.neck ?? 0, b.neck ?? 0, t),
    shrug: lerp(a.shrug ?? 0, b.shrug ?? 0, t),
    hands: [a.hands[0], a.hands[1]],
    feet: [lerpV(a.feet[0], b.feet[0], t), lerpV(a.feet[1], b.feet[1], t)],
  }
  const cur = base(pose, view)

  const hands = [0, 1].map((i) => {
    if (anim.spin) {
      const ang = rad(360 * t + (i ? 12 : 0))
      return add(cur.shoulders[i], [Math.sin(ang) * anim.spin.radius, -Math.cos(ang) * anim.spin.radius])
    }
    const ha = a.hands[i]
    const hb = b.hands[i]
    if (same(ha, hb)) return ha
    return polarAround(ba.shoulders[i], bb.shoulders[i], ha, hb, t)
  }) as [Vec, Vec]

  const resolveJoint = (
    i: number,
    which: 'elbows' | 'knees',
    root: Vec,
    target: Vec,
    l1: number,
    l2: number,
    bend: Bend,
  ): { joint: Vec; end: Vec } => {
    const ea = a[which]?.[i]
    const eb2 = b[which]?.[i]
    if (ea || eb2) {
      const rootA = which === 'elbows' ? ba.shoulders[i] : ba.hips[i]
      const rootB = which === 'elbows' ? bb.shoulders[i] : bb.hips[i]
      const ja = ea ?? ik(rootA, which === 'elbows' ? a.hands[i] : a.feet[i], l1, l2, bend).joint
      const jb = eb2 ?? ik(rootB, which === 'elbows' ? b.hands[i] : b.feet[i], l1, l2, bend).joint
      return { joint: lerpV(ja, jb, t), end: target }
    }
    return ik(root, target, l1, l2, bend)
  }

  const arm0 = resolveJoint(0, 'elbows', cur.shoulders[0], hands[0], L.upper, L.fore, eb[0])
  const arm1 = resolveJoint(1, 'elbows', cur.shoulders[1], hands[1], L.upper, L.fore, eb[1])
  const leg0 = resolveJoint(0, 'knees', cur.hips[0], pose.feet[0], L.thigh, L.shin, kb[0])
  const leg1 = resolveJoint(1, 'knees', cur.hips[1], pose.feet[1], L.thigh, L.shin, kb[1])

  const dir = (from: Vec, to: Vec): Vec => {
    const v = sub(to, from)
    const l = len(v) || 1
    return [v[0] / l, v[1] / l]
  }

  return {
    head: cur.head,
    neck: cur.neck,
    hip: pose.hip,
    shoulders: cur.shoulders,
    hips: cur.hips,
    elbows: [arm0.joint, arm1.joint],
    hands: [arm0.end, arm1.end],
    knees: [leg0.joint, leg1.joint],
    feet: [leg0.end, leg1.end],
    toes: [lerp(a.toes?.[0] ?? 0, b.toes?.[0] ?? 0, t), lerp(a.toes?.[1] ?? 0, b.toes?.[1] ?? 0, t)],
    foreDir: [dir(arm0.joint, arm0.end), dir(arm1.joint, arm1.end)],
  }
}

/** Rep timing: hold A → move → hold B → return. Returns 0..1 blend toward pose B. */
export function repPhase(timeSec: number, period = 2.8): number {
  const p = (timeSec % period) / period
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
  if (p < 0.1) return 0
  if (p < 0.5) return ease((p - 0.1) / 0.4)
  if (p < 0.6) return 1
  return 1 - ease((p - 0.6) / 0.4)
}
