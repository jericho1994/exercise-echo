import { useEffect, useMemo, useState } from 'react'
import { Check, ClipboardCopy, Copy, Minus, Pencil, Plus, RotateCcw, Search, ShoppingCart, Trash2, X } from 'lucide-react'
import { Ring, SectionTitle } from '../components/bits'
import { emptyDay, FOOD_CATEGORIES, FOODS, MEAL_SLOTS, SAMPLE_DAY, type DayMeals, type Food, type FoodCategory, type MealSlot } from '../data/foods'
import { DAY_ORDER, dayByKey, todayKey } from '../data/program'
import type { DayKey } from '../data/types'
import { calcTargets } from '../lib/nutrition'
import { DEFAULT_PROFILE, useStored, type Profile } from '../lib/storage'

type WeekMeals = Partial<Record<DayKey, DayMeals>>
type Override = { kcal?: number; protein?: number }

const round = (n: number) => Math.round(n)
const fmtQty = (q: number) => (Number.isInteger(q) ? String(q) : q.toFixed(1).replace(/\.0$/, ''))

function useFoodIndex() {
  const [custom, setCustom] = useStored<Food[]>('customFoods', [])
  const index = useMemo(() => Object.fromEntries([...FOODS, ...custom].map((f) => [f.id, f])) as Record<string, Food>, [custom])
  return { index, custom, setCustom }
}

function totals(day: DayMeals, index: Record<string, Food>, slot?: MealSlot) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  const slots = slot ? [slot] : (Object.keys(day) as MealSlot[])
  slots.forEach((s) =>
    day[s]?.forEach((it) => {
      const f = index[it.foodId]
      if (!f) return
      t.kcal += f.kcal * it.qty
      t.protein += f.protein * it.qty
      t.carbs += f.carbs * it.qty
      t.fat += f.fat * it.qty
    }),
  )
  return t
}

export function FoodPage() {
  const [profile] = useStored<Profile>('profile', DEFAULT_PROFILE)
  const [override, setOverride] = useStored<Override>('nutritionOverride', {})
  const [week, setWeek] = useStored<WeekMeals>('meals', {})
  const { index, custom, setCustom } = useFoodIndex()
  const [dayKey, setDayKey] = useState<DayKey>(todayKey())
  const [picker, setPicker] = useState<MealSlot | null>(null)
  const [editTargets, setEditTargets] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const target = calcTargets(profile, override)
  const day: DayMeals = week[dayKey] ?? SAMPLE_DAY
  const t = totals(day, index)

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(id)
  }, [toast])

  const updateDay = (fn: (d: DayMeals) => DayMeals) =>
    setWeek((w) => {
      const cur = w[dayKey] ?? structuredClone(SAMPLE_DAY)
      return { ...w, [dayKey]: fn(structuredClone(cur)) }
    })

  const setQty = (slot: MealSlot, i: number, qty: number) =>
    updateDay((d) => {
      if (qty <= 0) d[slot].splice(i, 1)
      else d[slot][i].qty = qty
      return d
    })

  const addFood = (slot: MealSlot, foodId: string) =>
    updateDay((d) => {
      const existing = d[slot].find((x) => x.foodId === foodId)
      if (existing) existing.qty += 1
      else d[slot].push({ foodId, qty: 1 })
      return d
    })

  const copyToAll = () => {
    setWeek(() => Object.fromEntries(DAY_ORDER.map((k) => [k, structuredClone(day)])) as WeekMeals)
    setToast(`${dayByKey(dayKey).day}'s plan copied to every day`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          What to <span className="text-gradient">eat</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Your meal plan for each day. It starts with a sample plan that hits your targets. Swap anything you don't like, change portions, or add your own foods.
        </p>
      </div>

      {/* day picker */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {DAY_ORDER.map((k) => {
          const d = dayByKey(k)
          const active = k === dayKey
          const customised = !!week[k]
          return (
            <button
              key={k}
              onClick={() => setDayKey(k)}
              className={`relative flex min-w-[58px] flex-1 flex-col items-center rounded-2xl border px-2 py-2 transition ${
                active ? 'border-flame/50 bg-gradient-to-b from-flame/15 to-rose/5' : 'border-line bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <span className={`text-xs font-bold uppercase tracking-wider ${k === todayKey() ? 'text-flame' : 'text-slate-400'}`}>{d.short}</span>
              <span className="text-[10px] text-slate-500">{d.rest ? 'Rest' : 'Train'}</span>
              {customised && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" title="Customised" />}
            </button>
          )
        })}
      </div>

      {/* totals */}
      <section className="card p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Ring pct={t.kcal / target.kcal} size={112} stroke={9}>
              <div className="text-center">
                <div className="text-xl font-extrabold leading-none text-white">{round(t.kcal).toLocaleString()}</div>
                <div className="mt-1 text-[9px] font-semibold uppercase leading-tight tracking-wide text-slate-500">
                  of {target.kcal.toLocaleString()}
                  <br />
                  kcal
                </div>
              </div>
            </Ring>
            <div className="sm:hidden">
              <Remaining eaten={t.kcal} target={target.kcal} />
            </div>
          </div>
          <div className="grid flex-1 gap-3">
            <Macro label="Protein" value={t.protein} target={target.protein} color="from-rose-500 to-pink-500" note="most important" />
            <Macro label="Carbs" value={t.carbs} target={target.carbs} color="from-amber-400 to-orange-500" />
            <Macro label="Fat" value={t.fat} target={target.fat} color="from-sky-400 to-indigo-500" />
          </div>
          <div className="hidden sm:block">
            <Remaining eaten={t.kcal} target={target.kcal} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <button onClick={() => setEditTargets((v) => !v)} className="btn-ghost px-3 py-2 text-xs">
            <Pencil size={14} /> Edit targets
          </button>
          <button onClick={copyToAll} className="btn-ghost px-3 py-2 text-xs">
            <Copy size={14} /> Copy this day to all days
          </button>
          <button
            onClick={() => {
              setWeek((w) => ({ ...w, [dayKey]: structuredClone(SAMPLE_DAY) }))
              setToast('Reset to the sample plan')
            }}
            className="btn-ghost px-3 py-2 text-xs"
          >
            <RotateCcw size={14} /> Reset to sample
          </button>
          <button
            onClick={() => {
              setWeek((w) => ({ ...w, [dayKey]: emptyDay() }))
              setToast('Day cleared')
            }}
            className="btn-ghost px-3 py-2 text-xs text-rose-300"
          >
            <Trash2 size={14} /> Clear day
          </button>
        </div>

        {editTargets && (
          <div className="mt-4 grid gap-3 rounded-2xl bg-white/[0.03] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Calories / day</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                placeholder={String(calcTargets(profile).kcal)}
                value={override.kcal ?? ''}
                onChange={(e) => setOverride({ ...override, kcal: Number(e.target.value) || undefined })}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Protein (g) / day</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                placeholder={String(calcTargets(profile).protein)}
                value={override.protein ?? ''}
                onChange={(e) => setOverride({ ...override, protein: Number(e.target.value) || undefined })}
              />
            </label>
            <button onClick={() => setOverride({})} className="btn-ghost text-xs">
              Use calculated
            </button>
            <p className="text-[11px] text-slate-500 sm:col-span-3">
              The calculated targets come from your profile on the Guide page: maintenance ≈ {target.tdee.toLocaleString()} kcal minus 500, and protein ≈ 2 g per kg of your goal weight. Fat is about 27% of calories and carbs fill the rest.
            </p>
          </div>
        )}
      </section>

      {/* meals */}
      <section className="grid gap-3 lg:grid-cols-2">
        {MEAL_SLOTS.map((slot) => {
          const items = day[slot.key] ?? []
          const st = totals(day, index, slot.key)
          return (
            <div key={slot.key} className="card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">{slot.label}</h3>
                  <div className="text-[11px] text-slate-500">{slot.time}</div>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <span className="font-bold text-white">{round(st.kcal)}</span> kcal · <span className="font-bold text-rose-300">{round(st.protein)}g</span> protein
                </div>
              </div>
              <ul className="mt-3 space-y-1.5">
                {items.length === 0 && <li className="rounded-xl border border-dashed border-line p-3 text-center text-xs text-slate-500">Nothing planned</li>}
                {items.map((it, i) => {
                  const food = index[it.foodId]
                  if (!food) return null
                  return (
                    <li key={it.foodId} className="flex items-center gap-2 rounded-xl bg-white/[0.03] p-2 pl-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-100">{food.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {fmtQty(it.qty)} × {food.serving} · {round(food.kcal * it.qty)} kcal · {round(food.protein * it.qty)}g P
                        </div>
                      </div>
                      <div className="flex items-center rounded-lg border border-line">
                        <button onClick={() => setQty(slot.key, i, Math.round((it.qty - 0.5) * 2) / 2)} className="grid h-8 w-8 place-items-center text-slate-300 active:scale-90" aria-label="Less">
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums text-white">{fmtQty(it.qty)}</span>
                        <button onClick={() => setQty(slot.key, i, it.qty + 0.5)} className="grid h-8 w-8 place-items-center text-slate-300 active:scale-90" aria-label="More">
                          <Plus size={14} />
                        </button>
                      </div>
                      <button onClick={() => setQty(slot.key, i, 0)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 hover:text-rose-400" aria-label={`Remove ${food.name}`}>
                        <X size={16} />
                      </button>
                    </li>
                  )
                })}
              </ul>
              <button
                onClick={() => setPicker(slot.key)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-flame/40 py-2.5 text-xs font-bold text-orange-300 transition hover:bg-flame/5"
              >
                <Plus size={14} /> Add food
              </button>
            </div>
          )
        })}
      </section>

      <ShoppingList week={week} index={index} />

      <section>
        <SectionTitle>Simple rules that make it work</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Tip title="Protein every meal" body="Have a palm-sized portion or more at every meal. It keeps you full and protects your muscle." />
          <Tip title="Half the plate veggies" body="They're filling, low-calorie and add fibre. Eat as much as you like." />
          <Tip title="Watch liquid calories" body="Soda, juice, sweet coffee and alcohol add up fast. Water, black coffee and tea are free." />
          <Tip title="80/20 is fine" body="Hit your targets most days. One flexible meal a week won't undo your progress." />
        </div>
      </section>

      {picker && (
        <FoodPicker
          slotLabel={MEAL_SLOTS.find((s) => s.key === picker)!.label}
          custom={custom}
          onCreate={(food) => setCustom((c) => [...c, food])}
          onDeleteCustom={(id) => setCustom((c) => c.filter((f) => f.id !== id))}
          onPick={(id) => {
            addFood(picker, id)
            setToast(`Added ${index[id]?.name ?? 'food'}`)
          }}
          onClose={() => setPicker(null)}
        />
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+16px)] z-[60] flex justify-center px-4">
          <div className="animate-sheet flex items-center gap-2 rounded-full border border-white/10 bg-panel-2/95 px-4 py-2.5 text-sm font-semibold text-white shadow-2xl backdrop-blur-xl">
            <Check size={16} className="text-emerald-400" /> {toast}
          </div>
        </div>
      )}
    </div>
  )
}

function Remaining({ eaten, target }: { eaten: number; target: number }) {
  const left = Math.round(target - eaten)
  return (
    <div className={`rounded-2xl px-4 py-3 text-center ${left >= 0 ? 'bg-emerald-400/10' : 'bg-rose-400/10'}`}>
      <div className={`text-2xl font-extrabold ${left >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{Math.abs(left).toLocaleString()}</div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{left >= 0 ? 'kcal left' : 'kcal over'}</div>
    </div>
  )
}

function Macro({ label, value, target, color, note }: { label: string; value: number; target: number; color: string; note?: string }) {
  const pct = target ? Math.min(1, value / target) : 0
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold text-slate-300">
          {label} {note && <span className="font-normal text-slate-500">· {note}</span>}
        </span>
        <span className="tabular-nums text-slate-400">
          <b className="text-white">{Math.round(value)}</b> / {target} g
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/5">
        <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-[width] duration-500`} style={{ width: `${pct * 100}%` }} />
      </div>
    </div>
  )
}

function Tip({ title, body }: { title: string; body: string }) {
  return (
    <div className="card p-4">
      <div className="text-sm font-bold text-white">{title}</div>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{body}</p>
    </div>
  )
}

function ShoppingList({ week, index }: { week: WeekMeals; index: Record<string, Food> }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const items = useMemo(() => {
    const sum: Record<string, number> = {}
    DAY_ORDER.forEach((k) => {
      const d = week[k] ?? SAMPLE_DAY
      ;(Object.keys(d) as MealSlot[]).forEach((s) => d[s].forEach((it) => (sum[it.foodId] = (sum[it.foodId] ?? 0) + it.qty)))
    })
    return Object.entries(sum)
      .map(([id, qty]) => ({ food: index[id], qty }))
      .filter((x) => x.food)
      .sort((a, b) => FOOD_CATEGORIES.indexOf(a.food.category) - FOOD_CATEGORIES.indexOf(b.food.category) || a.food.name.localeCompare(b.food.name))
  }, [week, index])

  const text = items.map((x) => `• ${x.food.name}: ${fmtQty(x.qty)} × ${x.food.serving}`).join('\n')

  return (
    <section className="card overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={open}>
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300">
          <ShoppingCart size={18} />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-bold text-white">Shopping list for the week</span>
          <span className="block text-xs text-slate-400">{items.length} items, added up from all 7 days</span>
        </span>
        <span className="text-xs font-semibold text-slate-500">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="border-t border-line p-4">
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {items.map((x) => (
              <li key={x.food.id} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-slate-200">{x.food.name}</span>
                <span className="shrink-0 text-xs text-slate-500">
                  {fmtQty(x.qty)} × {x.food.serving}
                </span>
              </li>
            ))}
          </ul>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text)
                setCopied(true)
                setTimeout(() => setCopied(false), 1800)
              } catch {
                /* clipboard blocked */
              }
            }}
            className="btn-ghost mt-4 text-xs"
          >
            {copied ? <Check size={14} /> : <ClipboardCopy size={14} />} {copied ? 'Copied' : 'Copy list'}
          </button>
        </div>
      )}
    </section>
  )
}

function FoodPicker({
  slotLabel,
  custom,
  onPick,
  onCreate,
  onDeleteCustom,
  onClose,
}: {
  slotLabel: string
  custom: Food[]
  onPick: (id: string) => void
  onCreate: (f: Food) => void
  onDeleteCustom: (id: string) => void
  onClose: () => void
}) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<FoodCategory | 'All' | 'Mine'>('All')
  const [creating, setCreating] = useState(false)
  const [draft, setDraft] = useState({ name: '', serving: '1 serving', kcal: '', protein: '', carbs: '', fat: '', category: 'Protein' as FoodCategory })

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

  const all = [...custom.map((c) => ({ ...c, custom: true })), ...FOODS]
  const list = all.filter(
    (f) =>
      (cat === 'All' || (cat === 'Mine' ? f.custom : f.category === cat)) && (q === '' || f.name.toLowerCase().includes(q.toLowerCase())),
  )

  const save = () => {
    if (!draft.name.trim() || !draft.kcal) return
    const food: Food = {
      id: `custom-${Date.now()}`,
      name: draft.name.trim(),
      serving: draft.serving.trim() || '1 serving',
      kcal: Number(draft.kcal) || 0,
      protein: Number(draft.protein) || 0,
      carbs: Number(draft.carbs) || 0,
      fat: Number(draft.fat) || 0,
      category: draft.category,
      custom: true,
    }
    onCreate(food)
    onPick(food.id)
    setCreating(false)
    setDraft({ name: '', serving: '1 serving', kcal: '', protein: '', carbs: '', fat: '', category: 'Protein' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={`Add food to ${slotLabel}`}>
      <button className="animate-fade absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Close" />
      <div className="animate-sheet relative flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-panel shadow-2xl md:rounded-[28px]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-white/15 md:hidden" />
        <div className="flex items-center gap-3 px-5 pb-3 pt-3 md:pt-5">
          <div className="flex-1">
            <div className="text-[11px] font-bold uppercase tracking-widest text-flame">Add to {slotLabel}</div>
            <h2 className="text-xl font-extrabold text-white">{creating ? 'Create your own food' : 'Choose a food'}</h2>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-slate-300" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {creating ? (
          <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <p className="mb-3 text-xs text-slate-400">Check the nutrition label, or search the food online, and enter the numbers for one serving.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name" span>
                <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Chicken adobo" autoFocus />
              </Field>
              <Field label="Serving size">
                <input className="input" value={draft.serving} onChange={(e) => setDraft({ ...draft, serving: e.target.value })} placeholder="1 cup" />
              </Field>
              <Field label="Category">
                <select className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as FoodCategory })}>
                  {FOOD_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Calories (kcal)">
                <input className="input" type="number" inputMode="decimal" value={draft.kcal} onChange={(e) => setDraft({ ...draft, kcal: e.target.value })} />
              </Field>
              <Field label="Protein (g)">
                <input className="input" type="number" inputMode="decimal" value={draft.protein} onChange={(e) => setDraft({ ...draft, protein: e.target.value })} />
              </Field>
              <Field label="Carbs (g)">
                <input className="input" type="number" inputMode="decimal" value={draft.carbs} onChange={(e) => setDraft({ ...draft, carbs: e.target.value })} />
              </Field>
              <Field label="Fat (g)">
                <input className="input" type="number" inputMode="decimal" value={draft.fat} onChange={(e) => setDraft({ ...draft, fat: e.target.value })} />
              </Field>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setCreating(false)} className="btn-ghost flex-1">
                Back
              </button>
              <button onClick={save} disabled={!draft.name.trim() || !draft.kcal} className="btn-primary flex-1 disabled:opacity-40">
                Save & add
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3 px-5 pb-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input className="input pl-9" placeholder="Search foods…" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5">
                {(['All', 'Mine', ...FOOD_CATEGORIES] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      cat === c ? 'bg-gradient-to-r from-flame to-rose text-white' : 'border border-line bg-white/5 text-slate-300'
                    }`}
                  >
                    {c === 'Mine' ? 'My foods' : c}
                  </button>
                ))}
              </div>
            </div>
            <ul className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-5 pb-3">
              {list.map((f) => (
                <li key={f.id} className="flex items-center gap-2">
                  <button onClick={() => onPick(f.id)} className="flex flex-1 items-center gap-3 rounded-xl bg-white/[0.03] p-3 text-left transition hover:bg-white/[0.07] active:scale-[0.99]">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">
                        {f.name} {f.custom && <span className="ml-1 rounded bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">MINE</span>}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {f.serving} · {f.kcal} kcal · P {f.protein}g · C {f.carbs}g · F {f.fat}g
                      </span>
                    </span>
                    <Plus size={18} className="shrink-0 text-orange-300" />
                  </button>
                  {f.custom && (
                    <button onClick={() => onDeleteCustom(f.id)} className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:text-rose-400" aria-label={`Delete ${f.name}`}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </li>
              ))}
              {list.length === 0 && <li className="p-6 text-center text-sm text-slate-500">No match. Create it as your own food below.</li>}
            </ul>
            <div className="border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              <button
                onClick={() => {
                  setCreating(true)
                  if (q) setDraft((d) => ({ ...d, name: q }))
                }}
                className="btn-primary w-full"
              >
                <Plus size={16} /> Create your own food
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Field({ label, span, children }: { label: string; span?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${span ? 'col-span-2' : ''}`}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
      {children}
    </label>
  )
}
