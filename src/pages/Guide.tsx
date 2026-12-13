import { ArrowRight, Beef, Droplets, Flame, Footprints, HeartPulse, Link2, Moon, ShieldAlert, TrendingUp } from 'lucide-react'
import { SectionTitle, Stat } from '../components/bits'
import { DEFAULT_PROFILE, useStored, type Profile } from '../lib/storage'
import { bmi, bmiLabel } from '../lib/stats'
import { calcTargets } from '../lib/nutrition'

const LADDER = [
  { step: 'Add reps', body: 'Work toward the top of the rep range in every set (e.g. 4 × 15 goblet squats).' },
  { step: 'Slow the lowering', body: 'Take 3–4 seconds on the way down. Muscles grow from tension, not just weight.' },
  { step: 'Pause', body: 'Hold 2–3 seconds at the hardest point (bottom of a squat, top of a row).' },
  { step: '1½ reps', body: 'All the way down, halfway up, back down, then all the way up. That counts as 1 rep.' },
  { step: 'Go single-limb', body: 'One leg or one arm doubles the load: single-leg RDLs, one-arm presses.' },
  { step: 'Cut rest', body: 'Shorten rest by 15s, or add a 5th set.' },
]

const ROADMAP = [
  { weeks: 'Weeks 1–2', title: 'Learn the moves', body: 'Do 2 sets of everything. Stop 3–4 reps before failure. Focus on form and getting sore less.' },
  { weeks: 'Weeks 3–8', title: 'Build', body: 'Full sets as written. Finish each set with only 1–2 reps left in the tank. Climb the progression ladder.' },
  { weeks: 'Week 9', title: 'Deload', body: 'Cut sets in half and keep the walking. Let your joints and nerves recover.' },
  { weeks: 'Weeks 10–12', title: 'Push', body: 'Use harder variations, slower tempos and shorter rest. Then retest your numbers and start the next block.' },
]

export function Guide() {
  const [p, setP] = useStored<Profile>('profile', DEFAULT_PROFILE)
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP({ ...p, [k]: v })

  const { kcal: target, tdee, proteinRange } = calcTargets(p)
  const [proteinLo, proteinHi] = proteinRange
  const b = bmi(p.weightKg, p.heightCm)
  const toLose = Math.max(0, p.weightKg - p.goalKg)
  const weeks = Math.ceil(toLose / 0.6)
  const water = (p.weightKg * 0.035).toFixed(1)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          The <span className="text-gradient">fat-loss playbook</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Training builds the muscle. Food and walking take off the fat. Here are your numbers and how to keep progressing with fixed 15 kg weights.
        </p>
      </div>

      <section className="card p-5">
        <SectionTitle>Your numbers</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label="Sex">
            <select className="input" value={p.sex} onChange={(e) => set('sex', e.target.value as Profile['sex'])}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>
          <Field label="Age">
            <input className="input" type="number" inputMode="numeric" value={p.age} onChange={(e) => set('age', Number(e.target.value) || 0)} />
          </Field>
          <Field label="Height (cm)">
            <input className="input" type="number" inputMode="decimal" value={p.heightCm} onChange={(e) => set('heightCm', Number(e.target.value) || 0)} />
          </Field>
          <Field label="Weight (kg)">
            <input className="input" type="number" inputMode="decimal" value={p.weightKg} onChange={(e) => set('weightKg', Number(e.target.value) || 0)} />
          </Field>
          <Field label="Goal (kg)">
            <input className="input" type="number" inputMode="decimal" value={p.goalKg} onChange={(e) => set('goalKg', Number(e.target.value) || 0)} />
          </Field>
        </div>
        <p className="mt-2 text-[11px] text-slate-500">165 cm ≈ 5′5″. Everything is saved on this device only.</p>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Daily calories" value={<span className="text-gradient">{target.toLocaleString()} kcal</span>} sub={`Maintenance ≈ ${tdee.toLocaleString()}, minus 500`} />
          <Stat label="Protein" value={`${proteinLo}–${proteinHi} g`} sub="Keeps muscle while you lose fat" />
          <Stat label="BMI" value={b.toFixed(1)} sub={bmiLabel(b)} />
          <Stat label="Time to goal" value={toLose ? `~${weeks} wks` : '🎯'} sub={toLose ? `${toLose.toFixed(1)} kg at ~0.6 kg/week` : 'Goal reached'} />
        </div>
      </section>

      <section>
        <SectionTitle>The 4 levers of fat loss</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Lever icon={<Flame size={19} />} title="Calorie deficit" color="from-orange-500/20 to-rose-500/20 text-orange-300">
            Eat about {target.toLocaleString()} kcal a day. No food is banned. The total is what matters.
          </Lever>
          <Lever icon={<Beef size={19} />} title="High protein" color="from-rose-500/20 to-pink-500/20 text-rose-300">
            Eat {proteinLo}–{proteinHi} g a day. Spread it over 3–4 meals: eggs, chicken, fish, Greek yogurt, tofu, beans, whey.
          </Lever>
          <Lever icon={<Footprints size={19} />} title="Steps" color="from-emerald-500/20 to-teal-500/20 text-emerald-300">
            8–10k steps a day. Your daily walk covers most of it, and it is low-stress on your joints.
          </Lever>
          <Lever icon={<Moon size={19} />} title="Sleep" color="from-indigo-500/20 to-violet-500/20 text-indigo-300">
            7–9 hours a night. Short sleep raises hunger hormones and makes you lose muscle instead of fat.
          </Lever>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-white/[0.03] p-3 text-xs text-slate-400">
          <Droplets size={16} className="shrink-0 text-sky-300" /> Water: about {water} L a day, more on hot days and walk days.
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <SectionTitle>
            <span className="flex items-center gap-2">
              <Footprints size={18} className="text-emerald-300" /> Walking guide
            </span>
          </SectionTitle>
          <div className="space-y-3 text-sm">
            <WalkRow title="Incline treadmill" body="Start at 6–8% incline and 4.5 km/h for 30 min. Build up to 10–12% at 5–5.5 km/h. Don't hold the rails." />
            <WalkRow title="Outdoor brisk walk" body="Walk at a pace where you can talk but not sing. Hills are a bonus. Aim for about 100–120 steps per minute." />
            <WalkRow title="When to walk" body="After lifting, or as a separate walk in the morning or after dinner. A 10–15 min walk after meals also helps control blood sugar." />
            <WalkRow title="Sunday walk–run" body="Optional. Start with 1 min jog / 2–3 min walk. Add running time only while your knees and shins stay pain-free." />
          </div>
        </div>
        <div className="card p-5">
          <SectionTitle>
            <span className="flex items-center gap-2">
              <TrendingUp size={18} className="text-fuchsia-300" /> Getting stronger with fixed 15 kg weights
            </span>
          </SectionTitle>
          <p className="-mt-1 mb-3 text-xs text-slate-400">When you hit the top of the rep range on every set with clean form, move one rung up the ladder:</p>
          <ol className="space-y-2">
            {LADDER.map((l, i) => (
              <li key={l.step} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-fuchsia-400/15 text-xs font-extrabold text-fuchsia-300">{i + 1}</span>
                <span className="text-sm">
                  <span className="font-bold text-white">{l.step}.</span> <span className="text-slate-400">{l.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-400">
            When to buy heavier: if you can do more than 20 slow reps of goblet squats or RDLs, add a 24 kg kettlebell or adjustable dumbbells. Your upper body will be challenged by 15 kg for a long time.
          </p>
        </div>
      </section>

      <SupersetGuide />

      <section>
        <SectionTitle>12-week roadmap</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP.map((r, i) => (
            <div key={r.weeks} className="card relative overflow-hidden p-4">
              <div className="absolute right-3 top-2 text-5xl font-black text-white/[0.04]">{i + 1}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-flame">{r.weeks}</div>
              <div className="mt-1 text-sm font-bold text-white">{r.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-amber-400/20 bg-amber-400/[0.04] p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-amber-200">
          <ShieldAlert size={18} /> Safety first
        </h2>
        <ul className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
          <li className="flex gap-2">
            <HeartPulse size={16} className="mt-0.5 shrink-0 text-amber-300" /> Check with a doctor before starting, especially if you have joint, heart or blood-pressure issues.
          </li>
          <li className="flex gap-2">
            <HeartPulse size={16} className="mt-0.5 shrink-0 text-amber-300" /> Normal muscle soreness is fine. Sharp joint pain is not. Stop and swap for the easier version.
          </li>
          <li className="flex gap-2">
            <HeartPulse size={16} className="mt-0.5 shrink-0 text-amber-300" /> Breathe out on the effort and brace your core on every rep.
          </li>
          <li className="flex gap-2">
            <HeartPulse size={16} className="mt-0.5 shrink-0 text-amber-300" /> Use a sturdy chair or couch against a wall for split squats, rows and hip thrusts.
          </li>
        </ul>
      </section>
    </div>
  )
}

const SS_ROUNDS = [1, 2, 3]

function SupersetGuide() {
  return (
    <section className="card p-5">
      <SectionTitle>
        <span className="flex items-center gap-2">
          <Link2 size={18} className="text-orange-300" /> How to do a superset
        </span>
      </SectionTitle>
      <p className="-mt-1 text-sm text-slate-400">
        A superset is 2 exercises done <b className="text-white">back-to-back with no rest in between</b>. Do 1 set of each, then rest, then repeat. Exercises
        <b className="text-white"> not</b> in a superset are done the normal way: finish all their sets, resting between each, then move on.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.04] p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">✓ Right: switch after every set</div>
          <ol className="space-y-1.5 text-sm">
            {SS_ROUNDS.map((r) => (
              <li key={r} className="flex flex-wrap items-center gap-1.5 text-slate-300">
                <span className="w-16 text-xs font-bold text-slate-500">Round {r}</span>
                <b className="text-orange-300">A1</b> Reverse Crunch <ArrowRight size={12} className="text-slate-600" />
                <b className="text-orange-300">A2</b> Plank <ArrowRight size={12} className="text-slate-600" />
                <span className="text-emerald-300">rest 45s</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.04] p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-300">✗ Wrong: all sets of one, then the other</div>
          <p className="text-sm text-slate-400 line-through decoration-rose-400/60">Reverse Crunch ×3 sets → then Plank ×3 sets</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Why supersets: the two moves use opposite or different muscles, so one rests while the other works. You get the same results in about half
            the time, and your heart rate stays up, which helps burn fat.
          </p>
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-400">
        <b className="text-slate-200">In the app:</b> supersets sit inside a dashed orange box marked <b className="text-orange-300">Superset A, B, C…</b> A
        "Next" bar tells you which exercise to do, and the rest timer only starts after the last exercise of each round.
      </p>
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
      {children}
    </label>
  )
}

function Lever({ icon, title, color, children }: { icon: React.ReactNode; title: string; color: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <span className={`grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ${color}`}>{icon}</span>
      <div className="mt-3 text-sm font-bold text-white">{title}</div>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{children}</p>
    </div>
  )
}

function WalkRow({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] p-3">
      <div className="text-sm font-bold text-white">{title}</div>
      <div className="mt-0.5 text-xs leading-relaxed text-slate-400">{body}</div>
    </div>
  )
}
