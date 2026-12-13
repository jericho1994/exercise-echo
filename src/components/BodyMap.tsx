import { MUSCLES } from '../data/muscles'
import type { MuscleId } from '../data/types'

/**
 * Stylised anatomical map. Shapes are drawn for the LEFT half of a 200×420 canvas
 * and mirrored, so both sides always match.
 */
type Region = { id: MuscleId; d: string }

const FRONT_SILHOUETTE =
  'M101 46 L90 49 Q88 56 89 61 Q74 64 62 68 Q50 72 47 86 L45 104 Q42 122 41 140 L40 152 Q35 172 34 190 L32 212 Q28 224 28 236 Q30 244 36 243 L40 233 L43 213 Q49 190 52 170 L55 152 Q58 128 61 106 L63 116 Q64 140 67 160 Q69 178 66 194 Q61 214 62 240 Q63 268 67 292 L70 310 Q66 330 68 350 Q71 372 74 392 L70 402 Q70 410 80 410 L92 410 Q93 400 90 392 Q91 372 90 352 Q92 330 92 312 Q93 300 95 288 Q97 262 98 240 L101 226 Z'

const BACK_SILHOUETTE = FRONT_SILHOUETTE

const FRONT: Region[] = [
  { id: 'traps', d: 'M90 51 L90 62 L68 67 Q78 58 90 51 Z' },
  { id: 'deltSide', d: 'M60 68 Q49 71 46 84 L46 99 Q49 87 55 77 Z' },
  { id: 'deltFront', d: 'M64 69 Q57 74 53 87 L54 102 Q61 92 68 82 Q68 74 64 69 Z' },
  { id: 'chestUpper', d: 'M98 71 L72 72 Q66 76 66 86 L98 86 Z' },
  { id: 'chestMiddle', d: 'M98 88 L66 88 Q65 97 68 104 L98 104 Z' },
  { id: 'chestLower', d: 'M98 106 L69 106 Q73 116 84 120 L98 119 Z' },
  { id: 'bicepsLong', d: 'M53 105 Q47 120 47 138 L51 144 Q52 124 56 106 Z' },
  { id: 'bicepsShort', d: 'M57 106 Q53 124 52 144 Q57 146 58 138 Q61 122 60 108 Z' },
  { id: 'brachialis', d: 'M45 132 Q42 142 43 152 L48 148 Q46 140 47 133 Z' },
  { id: 'forearms', d: 'M43 156 Q36 176 35 206 L42 209 Q47 182 54 157 Z' },
  { id: 'absUpper', d: 'M99 122 L87 122 Q85 140 87 158 L99 158 Z' },
  { id: 'absLower', d: 'M99 160 L87 160 Q86 180 90 196 L99 202 Z' },
  { id: 'obliques', d: 'M85 122 Q72 121 69 134 Q69 162 72 184 Q79 190 87 194 Q84 160 85 122 Z' },
  { id: 'quadsOuter', d: 'M67 210 Q60 250 68 296 L79 298 Q77 256 81 213 Z' },
  { id: 'quadsCenter', d: 'M83 212 Q79 250 81 286 L88 286 Q92 250 90 216 Z' },
  { id: 'quadsInner', d: 'M90 264 Q95 282 90 302 L82 302 Q83 286 88 268 Z' },
  { id: 'adductors', d: 'M92 216 L99 229 Q98 250 94 262 Q90 240 92 216 Z' },
  { id: 'calves', d: 'M85 318 Q92 338 89 362 L84 360 Q83 338 84 318 Z' },
]

const BACK: Region[] = [
  { id: 'traps', d: 'M90 50 L91 64 L66 69 Q78 59 90 50 Z' },
  { id: 'upperBack', d: 'M99 66 L71 72 Q76 82 84 90 L90 112 L99 124 Z' },
  { id: 'deltRear', d: 'M63 70 Q51 73 47 87 L49 101 Q57 89 70 76 Z' },
  { id: 'deltSide', d: 'M58 68 Q48 71 45 84 L46 96 Q47 83 53 74 Z' },
  { id: 'lats', d: 'M71 78 Q64 92 66 120 Q70 150 84 172 L91 160 L89 114 L83 92 Z' },
  { id: 'lowerBack', d: 'M99 128 L92 118 L92 160 L86 178 Q90 192 99 196 Z' },
  { id: 'tricepsLateral', d: 'M51 100 Q44 116 44 138 L50 146 Q50 122 54 102 Z' },
  { id: 'tricepsLong', d: 'M56 102 Q52 124 51 146 L56 146 Q60 124 59 104 Z' },
  { id: 'forearms', d: 'M43 154 Q36 178 35 206 L42 209 Q49 182 54 155 Z' },
  { id: 'gluteMed', d: 'M68 196 Q63 204 66 215 L79 208 Q83 199 79 194 Z' },
  { id: 'gluteMax', d: 'M80 200 Q66 210 68 236 Q80 250 99 244 L99 206 Q90 198 80 200 Z' },
  { id: 'hamstrings', d: 'M70 246 Q65 275 72 302 L92 302 Q97 275 96 248 Q84 252 70 246 Z' },
  { id: 'calves', d: 'M72 318 Q65 340 74 362 L90 362 Q97 340 90 318 Z' },
  { id: 'soleus', d: 'M74 364 Q74 378 78 388 L87 388 Q89 376 89 364 Z' },
]

const LINES_FRONT = [
  'M99 140 L87 140', // ab lines
  'M99 158 L87 158',
  'M99 178 L88 178',
  'M85 248 Q84 270 82 292', // quad separation
]

const LINES_BACK = ['M99 66 L99 196', 'M83 252 L83 300']

interface Props {
  primary?: MuscleId[]
  secondary?: MuscleId[]
  /** counts for heat-map mode (0..n) */
  heat?: Partial<Record<MuscleId, number>>
  selected?: MuscleId | null
  onSelect?: (id: MuscleId) => void
  view?: 'front' | 'back' | 'both'
  className?: string
  labels?: boolean
}

const BASE = '#1e2733'
const IDLE = '#2c3846'

export function BodyMap({ primary = [], secondary = [], heat, selected, onSelect, view = 'both', className = '', labels = true }: Props) {
  const maxHeat = heat ? Math.max(1, ...Object.values(heat).map((v) => v ?? 0)) : 1

  const fill = (id: MuscleId) => {
    if (heat) {
      const v = heat[id] ?? 0
      if (!v) return IDLE
      const t = 0.35 + 0.65 * (v / maxHeat)
      return `rgba(255, 106, 61, ${t.toFixed(2)})`
    }
    if (primary.includes(id)) return 'url(#mm-primary)'
    if (secondary.includes(id)) return 'rgba(255, 171, 92, 0.55)'
    return IDLE
  }

  const renderSide = (regions: Region[], silhouette: string, lines: string[], key: string, title: string) => (
    <figure key={key} className="flex flex-col items-center gap-1">
      <svg viewBox="20 0 160 420" className="h-full w-auto max-h-[inherit]" role="img" aria-label={`${title} muscle map`}>
        <defs>
          <linearGradient id="mm-primary" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff8a4c" />
            <stop offset="1" stopColor="#ff3d6e" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="27" rx="15" ry="18" fill={BASE} />
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? 'translate(200,0) scale(-1,1)' : undefined}>
            <path d={silhouette} fill={BASE} />
            {regions.map((r) => {
              const isSel = selected === r.id
              return (
                <path
                  key={r.id}
                  d={r.d}
                  fill={fill(r.id)}
                  stroke={isSel ? '#fff' : '#121820'}
                  strokeWidth={isSel ? 1.6 : 0.8}
                  strokeLinejoin="round"
                  className={onSelect ? 'cursor-pointer transition-[fill] duration-300 hover:brightness-125' : 'transition-[fill] duration-300'}
                  onClick={onSelect ? () => onSelect(r.id) : undefined}
                >
                  <title>{MUSCLES[r.id].name}</title>
                </path>
              )
            })}
            {lines.map((l) => (
              <path key={l} d={l} stroke="#121820" strokeWidth="0.8" fill="none" pointerEvents="none" />
            ))}
          </g>
        ))}
      </svg>
      {labels && <figcaption className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{title}</figcaption>}
    </figure>
  )

  return (
    <div className={`flex items-stretch justify-center gap-2 ${className}`}>
      {(view === 'front' || view === 'both') && renderSide(FRONT, FRONT_SILHOUETTE, LINES_FRONT, 'front', 'Front')}
      {(view === 'back' || view === 'both') && renderSide(BACK, BACK_SILHOUETTE, LINES_BACK, 'back', 'Back')}
    </div>
  )
}
