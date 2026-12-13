import type { Anim, Pose } from '../lib/pose'

/** Canvas: viewBox 0 -12 200 206, floor at y = 186. Figures face right in side view. */

const standDB: Pose = { hip: [100, 100], torso: 0, hands: [[102, 106], [98, 106]], feet: [[102, 180], [97, 180]] }

// supine on floor, head on the left
const supine = (hands: [number, number], hip: [number, number] = [120, 172], torso = -90): Pose => ({
  hip,
  torso,
  neck: 0,
  hands: [hands, [hands[0] - 2, hands[1]]],
  feet: [[150, 180], [146, 180]],
})

const floorPressA = supine([90, 146])
const floorPressB = supine([71, 114])

const curlA: Pose = { ...standDB, hands: [[103, 106], [99, 106]] }
const curlB: Pose = { ...standDB, hands: [[115, 54], [111, 54]] }

const pushup = (stepFeet: boolean): Anim => {
  if (stepFeet) {
    return {
      a: { hip: [101, 133], torso: 79, hands: [[150, 182], [147, 182]], feet: [[22, 146], [20, 146]], toes: [90, 90] },
      b: { hip: [101, 156], torso: 97, hands: [[150, 182], [147, 182]], feet: [[22, 146], [20, 146]], toes: [90, 90] },
      props: [{ x: 0, y: 150, w: 42, h: 36, label: 'step' }],
    }
  }
  return {
    a: { hip: [98, 146], torso: 68, hands: [[150, 182], [147, 182]], feet: [[24, 176], [22, 176]], toes: [90, 90] },
    b: { hip: [104, 170], torso: 86, hands: [[150, 182], [147, 182]], feet: [[24, 176], [22, 176]], toes: [90, 90] },
  }
}

const bentRow = (bHands: [number, number]): Anim => ({
  a: { hip: [92, 102], torso: 50, hands: [[133, 126], [129, 126]], feet: [[100, 180], [96, 180]] },
  b: { hip: [92, 102], torso: 50, hands: [bHands, [bHands[0] - 4, bHands[1]]], feet: [[100, 180], [96, 180]] },
  tools: ['db', 'db'],
})

const oneArmRow = (bHand: [number, number]): Anim => ({
  a: { hip: [92, 104], torso: 72, hands: [[142, 146], [150, 128]], feet: [[110, 180], [72, 180]] },
  b: { hip: [92, 104], torso: 72, hands: [bHand, [150, 128]], feet: [[110, 180], [72, 180]] },
  tools: ['db', null],
  props: [{ x: 132, y: 130, w: 50, h: 56, label: 'chair' }],
})

const walk = (dbs: boolean): Anim => ({
  a: {
    hip: [100, 101],
    torso: 3,
    hands: dbs ? [[103, 107], [99, 107]] : [[116, 100], [86, 102]],
    feet: [[118, 180], [84, 179]],
    toes: [-12, 25],
  },
  b: {
    hip: [100, 101],
    torso: 3,
    hands: dbs ? [[103, 107], [99, 107]] : [[86, 102], [116, 100]],
    feet: [[84, 179], [118, 180]],
    toes: [25, -12],
  },
  tools: dbs ? ['db', 'db'] : [null, null],
  period: 1.6,
})

export const POSES: Record<string, Anim> = {
  'goblet-squat': {
    a: { hip: [100, 100], torso: 5, hands: [[122, 57], [120, 57]], feet: [[104, 180], [100, 180]] },
    b: { hip: [84, 140], torso: 35, hands: [[125, 113], [123, 113]], feet: [[104, 180], [100, 180]] },
    tools: ['kb', null],
  },
  'bulgarian-split-squat': {
    a: { hip: [96, 104], torso: 3, hands: [[101, 110], [97, 110]], feet: [[118, 180], [50, 146]], toes: [0, 165] },
    b: { hip: [88, 138], torso: 12, hands: [[101, 145], [96, 145]], feet: [[118, 180], [50, 146]], toes: [0, 165] },
    tools: ['db', 'db'],
    props: [{ x: 22, y: 150, w: 44, h: 36, label: 'chair' }],
  },
  'kb-sumo-squat': {
    view: 'front',
    a: { hip: [100, 102], torso: 0, hands: [[98, 107], [102, 107]], feet: [[74, 180], [126, 180]] },
    b: { hip: [100, 140], torso: 0, hands: [[98, 145], [102, 145]], feet: [[74, 180], [126, 180]] },
    elbowBend: [-1, 1],
    tools: ['kb', null],
  },
  'db-reverse-lunge': {
    a: standDB,
    b: { hip: [84, 136], torso: 5, hands: [[90, 142], [86, 142]], feet: [[102, 180], [50, 174]], toes: [0, 30] },
    tools: ['db', 'db'],
  },
  'standing-calf-raise': {
    a: { hip: [98, 94], torso: 0, hands: [[100, 100], [96, 100]], feet: [[98, 174], [96, 174]], toes: [-30, -30] },
    b: { hip: [100, 81], torso: 0, hands: [[102, 87], [98, 87]], feet: [[100, 161], [98, 161]], toes: [50, 50] },
    tools: ['db', 'db'],
    props: [{ x: 104, y: 172, w: 44, h: 14, label: 'step' }],
    period: 2.4,
  },
  'reverse-crunch': {
    a: { hip: [120, 174], torso: -90, hands: [[124, 181], [120, 181]], feet: [[160, 134], [157, 134]] },
    b: { hip: [118, 160], torso: -106, hands: [[124, 181], [120, 181]], feet: [[124, 116], [121, 116]] },
  },
  plank: {
    a: { hip: [100, 162], torso: 83, hands: [[178, 182], [175, 182]], feet: [[22, 176], [20, 176]], toes: [90, 90], elbows: [[151, 183], [149, 183]] },
    b: { hip: [100, 160], torso: 82.5, hands: [[178, 182], [175, 182]], feet: [[22, 176], [20, 176]], toes: [90, 90], elbows: [[151, 183], [149, 183]] },
    period: 3.5,
  },
  'db-rdl': {
    a: { ...standDB, hands: [[104, 106], [100, 106]] },
    b: { hip: [84, 104], torso: 75, hands: [[134, 148], [130, 148]], feet: [[102, 180], [97, 180]] },
    tools: ['db', 'db'],
    period: 3.2,
  },
  'kb-swing': {
    a: { hip: [84, 108], torso: 65, hands: [[104, 138], [102, 138]], feet: [[104, 180], [100, 180]] },
    b: { hip: [100, 100], torso: -3, hands: [[155, 52], [153, 52]], feet: [[104, 180], [100, 180]] },
    tools: ['kb', null],
    kbMode: 'arm',
    period: 1.8,
  },
  'db-hip-thrust': {
    a: { hip: [92, 176], torso: -43, hands: [[95, 168], [93, 168]], feet: [[140, 180], [136, 180]] },
    b: { hip: [110, 140], torso: -90, hands: [[111, 132], [109, 132]], feet: [[140, 180], [136, 180]] },
    elbowBend: [-1, -1],
    tools: ['db', null],
    props: [{ x: 6, y: 140, w: 52, h: 46, label: 'couch' }],
  },
  'lateral-lunge': {
    view: 'front',
    a: { hip: [113, 100], torso: 0, hands: [[109, 62], [117, 62]], feet: [[106, 180], [120, 180]] },
    b: { hip: [62, 118], torso: 4, hands: [[61, 80], [69, 80]], feet: [[40, 180], [120, 180]] },
    tools: ['kb', null],
  },
  'seated-calf-raise': {
    a: { hip: [80, 132], torso: 0, hands: [[118, 125], [116, 125]], feet: [[118, 174], [116, 174]], toes: [-25, -25] },
    b: { hip: [80, 132], torso: 0, hands: [[118, 116], [116, 116]], feet: [[119, 164], [117, 164]], toes: [50, 50] },
    tools: ['db', null],
    props: [
      { x: 52, y: 138, w: 46, h: 48 },
      { x: 52, y: 70, w: 7, h: 70, label: 'chair' },
      { x: 112, y: 176, w: 28, h: 10, label: 'book' },
    ],
    period: 2.2,
  },
  'russian-twist': {
    view: 'front',
    a: { hip: [100, 152], torso: -14, hands: [[62, 136], [66, 136]], feet: [[80, 182], [120, 182]], knees: [[88, 120], [112, 120]] },
    b: { hip: [100, 152], torso: 14, hands: [[134, 136], [138, 136]], feet: [[80, 182], [120, 182]], knees: [[88, 120], [112, 120]] },
    elbowBend: [1, -1],
    tools: ['kb', null],
    legsInFront: true,
    period: 2.2,
  },
  'side-plank': {
    view: 'front',
    a: { hip: [100, 170], torso: 84, hands: [[102, 160], [156, 184]], feet: [[20, 171], [20, 178]], elbows: [null, [150, 184]] },
    b: { hip: [98, 150], torso: 72, hands: [[100, 140], [156, 184]], feet: [[20, 171], [20, 178]], elbows: [null, [150, 184]] },
    elbowBend: [1, 1],
    kneeBend: [1, -1],
    period: 3.2,
  },
  'db-floor-press': { a: floorPressA, b: floorPressB, tools: ['db', 'db'] },
  'one-arm-row': oneArmRow([118, 112]),
  'decline-pushup': pushup(true),
  'bent-over-row-wide': bentRow([128, 95]),
  'db-floor-fly': {
    view: 'front',
    a: { hip: [100, 118], torso: 0, hands: [[30, 72], [170, 72]], feet: [[92, 196], [108, 196]] },
    b: { hip: [100, 118], torso: 0, hands: [[95, 78], [105, 78]], feet: [[92, 196], [108, 196]] },
    elbowBend: [-1, 1],
    tools: ['db', 'db'],
    floor: false,
    caption: 'View from above',
    period: 3,
  },
  'db-pullover': {
    a: supine([72, 116]),
    b: supine([16, 156]),
    elbowBend: [-1, -1],
    tools: ['db', null],
    period: 3.2,
  },
  'db-shrug': {
    view: 'front',
    a: { hip: [100, 100], torso: 0, hands: [[78, 107], [122, 107]], feet: [[92, 180], [108, 180]] },
    b: { hip: [100, 100], torso: 0, shrug: 9, hands: [[78, 98], [122, 98]], feet: [[92, 180], [108, 180]] },
    elbowBend: [1, -1],
    tools: ['db', 'db'],
    period: 2.4,
  },
  'reverse-grip-press': { a: supine([92, 148]), b: supine([76, 115]), tools: ['db', 'db'] },
  'underhand-row': bentRow([108, 104]),
  'incline-pushup': {
    a: { hip: [112, 129], torso: 50.5, hands: [[160, 150], [157, 150]], feet: [[50, 180], [48, 180]], toes: [80, 80] },
    b: { hip: [123, 147], torso: 66, hands: [[160, 150], [157, 150]], feet: [[50, 180], [48, 180]], toes: [80, 80] },
    props: [{ x: 148, y: 150, w: 48, h: 36, label: 'couch' }],
  },
  'rear-delt-fly': {
    a: { hip: [92, 102], torso: 80, hands: [[144, 150], [152, 140]], feet: [[106, 180], [80, 180]] },
    b: { hip: [92, 102], torso: 80, hands: [[136, 40], [152, 140]], feet: [[106, 180], [80, 180]] },
    tools: ['db', null],
    props: [{ x: 140, y: 140, w: 44, h: 46, label: 'chair' }],
    period: 3,
  },
  'bridge-floor-press': {
    a: supine([92, 146], [112, 146], -120.6),
    b: supine([76, 114], [112, 146], -120.6),
    tools: ['db', 'db'],
  },
  superman: {
    a: { hip: [78, 176], torso: 90, hands: [[184, 178], [181, 178]], feet: [[0, 178], [2, 178]], toes: [90, 90] },
    b: { hip: [78, 176], torso: 78, hands: [[180, 146], [177, 146]], feet: [[4, 160], [6, 160]], toes: [90, 90] },
    period: 3,
  },
  'db-overhead-press': {
    view: 'front',
    a: { hip: [100, 100], torso: 0, hands: [[75, 44], [125, 44]], feet: [[92, 180], [108, 180]] },
    b: { hip: [100, 100], torso: 0, hands: [[87, -6], [113, -6]], feet: [[92, 180], [108, 180]] },
    elbowBend: [-1, 1],
    tools: ['db', 'db'],
  },
  'db-upright-row': {
    view: 'front',
    a: { hip: [100, 100], torso: 0, hands: [[91, 106], [109, 106]], feet: [[92, 180], [108, 180]] },
    b: { hip: [100, 100], torso: 0, hands: [[88, 64], [112, 64]], feet: [[92, 180], [108, 180]] },
    tools: ['db', 'db'],
  },
  'rear-delt-row': oneArmRow([138, 110]),
  'db-curl': { a: curlA, b: curlB, tools: ['db', 'db'] },
  'hammer-curl': { a: curlA, b: curlB, tools: ['db', 'db'] },
  'overhead-tricep-ext': {
    a: { ...standDB, hands: [[106, -6], [104, -6]] },
    b: { ...standDB, hands: [[84, 30], [82, 30]] },
    tools: ['db', null],
  },
  'diamond-pushup': pushup(false),
  'arnold-press': {
    view: 'front',
    a: { hip: [100, 100], torso: 0, hands: [[93, 50], [107, 50]], feet: [[92, 180], [108, 180]] },
    b: { hip: [100, 100], torso: 0, hands: [[83, -8], [117, -8]], feet: [[92, 180], [108, 180]] },
    elbowBend: [1, -1],
    tools: ['db', 'db'],
    period: 3,
  },
  'lateral-raise': {
    view: 'front',
    a: { hip: [104, 100], torso: 6, hands: [[62, 66], [130, 106]], feet: [[90, 180], [112, 180]] },
    b: { hip: [104, 100], torso: 6, hands: [[62, 66], [178, 52]], feet: [[90, 180], [112, 180]] },
    elbowBend: [1, 1],
    tools: [null, 'db'],
    props: [{ x: 54, y: -12, w: 6, h: 198, label: 'pole' }],
    period: 3,
  },
  'concentration-curl': {
    a: { hip: [76, 132], torso: 40, hands: [[112, 150], [124, 134]], feet: [[124, 180], [120, 180]] },
    b: { hip: [76, 132], torso: 40, hands: [[128, 100], [124, 134]], feet: [[124, 180], [120, 180]] },
    tools: ['db', null],
    props: [{ x: 40, y: 138, w: 50, h: 48, label: 'chair' }],
  },
  'skull-crusher': { a: supine([70, 114]), b: supine([48, 152]), tools: ['db', 'db'] },
  'close-grip-press': { a: floorPressA, b: floorPressB, tools: ['db', 'db'] },
  'farmers-carry': walk(true),
  walk: walk(false),

  // ───── warm-ups ─────
  'wu-march': {
    a: { hip: [100, 100], torso: 0, hands: [[86, 102], [116, 98]], feet: [[138, 140], [99, 180]], toes: [20, 0] },
    b: { hip: [100, 100], torso: 0, hands: [[116, 98], [86, 102]], feet: [[101, 180], [138, 140]], toes: [0, 20] },
    period: 1.4,
  },
  'wu-squat': {
    a: { hip: [100, 100], torso: 0, hands: [[102, 106], [98, 106]], feet: [[104, 180], [100, 180]] },
    b: { hip: [84, 140], torso: 35, hands: [[170, 96], [167, 96]], feet: [[104, 180], [100, 180]] },
  },
  'wu-hip-circles': {
    view: 'front',
    a: { hip: [91, 100], torso: 6, hands: [[77, 98], [103, 96]], feet: [[86, 180], [114, 180]] },
    b: { hip: [109, 100], torso: -6, hands: [[97, 96], [123, 98]], feet: [[86, 180], [114, 180]] },
    elbowBend: [1, -1],
    period: 2.4,
  },
  'wu-leg-swings': {
    a: { hip: [100, 100], torso: -4, hands: [[128, 96], [96, 104]], feet: [[150, 148], [98, 180]], toes: [-20, 0] },
    b: { hip: [100, 100], torso: 6, hands: [[128, 96], [96, 104]], feet: [[62, 168], [98, 180]], toes: [40, 0] },
    period: 1.6,
  },
  'wu-glute-bridge': {
    a: { hip: [120, 174], torso: -90, hands: [[124, 181], [120, 181]], feet: [[150, 180], [146, 180]] },
    b: { hip: [117, 150], torso: -115.6, hands: [[124, 181], [120, 181]], feet: [[150, 180], [146, 180]] },
  },
  'wu-arm-circles': {
    a: standDB,
    b: standDB,
    spin: { radius: 56 },
    period: 2.4,
  },
  'wu-pull-aparts': {
    view: 'front',
    a: { hip: [100, 100], torso: 0, hands: [[95, 64], [105, 64]], feet: [[92, 180], [108, 180]] },
    b: { hip: [100, 100], torso: 0, hands: [[30, 56], [170, 56]], feet: [[92, 180], [108, 180]] },
    elbowBend: [-1, 1],
    period: 2.4,
  },
  'wu-counter-pushup': {
    a: { hip: [112, 129], torso: 50.5, hands: [[160, 150], [157, 150]], feet: [[50, 180], [48, 180]], toes: [80, 80] },
    b: { hip: [123, 147], torso: 66, hands: [[160, 150], [157, 150]], feet: [[50, 180], [48, 180]], toes: [80, 80] },
    props: [{ x: 148, y: 150, w: 48, h: 36, label: 'counter' }],
  },
}
