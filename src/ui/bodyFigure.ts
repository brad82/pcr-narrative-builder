// Geometry for the body-map avatar. viewBox 0 0 200 440, figure faces the viewer on the front view.
//
// The figure is one smooth outline. Tap regions are rough polygons clipped to that outline,
// so the tinted area always follows the body's shape.
// Paired parts are drawn on the screen-left side and mirrored.
// Front view: screen-left is the patient's RIGHT. Back view: screen-left is the patient's LEFT.

export type View = 'front' | 'back';
type Pt = [number, number];

export const VIEW_W = 200;
export const VIEW_H = 440;

const mirrorPts = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [VIEW_W - x, y]);

/** Closed Catmull-Rom spline through the points, as an SVG path. */
function smoothPath(pts: Pt[]): string {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n];
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return `${d} Z`;
}

/** Screen-left half of the outline, top of head to crotch. */
const HALF: Pt[] = [
  [100, 6],
  [88, 8], [80, 17], [77, 30], [78, 42], [82, 52], [88, 60], [93, 65], // head, jaw
  [91, 74], // neck
  [80, 80], [66, 84], [56, 90], [50, 100], [48, 112], // trapezius, shoulder
  [45, 130], [41, 148], [38, 164], // outer upper arm, elbow
  [33, 184], [28, 202], [25, 212], // outer forearm, wrist
  [22, 218], [15, 226], [13, 232], [18, 234], [17, 246], [21, 256], [28, 262], [34, 258], [36, 246], [38, 232], // hand
  [39, 218], // inner wrist
  [43, 198], [48, 178], [53, 160], // inner forearm, elbow
  [57, 142], [62, 124], // inner upper arm, armpit
  [64, 138], [66, 154], [68, 170], // chest side, waist
  [66, 184], [62, 200], [60, 218], // hip
  [60, 244], [63, 270], [67, 296], [69, 314], // outer thigh, knee
  [67, 338], [69, 362], [73, 388], // calf, ankle
  [72, 402], [73, 416], [80, 427], [91, 429], [97, 421], [95, 405], [93, 390], // foot
  [93, 364], [94, 338], [95, 316], [95, 298], // inner calf, knee
  [97, 270], [99, 246], [100, 232], // inner thigh, crotch
];

export const OUTLINE = smoothPath([...HALF, ...mirrorPts(HALF.slice(1, -1)).reverse()]);

/** Faint anatomy lines drawn over the figure, per view. Open paths. */
export const DETAIL: Record<View, string[]> = {
  front: [
    'M78,86 Q90,90 98,86', 'M122,86 Q110,90 102,86', // collarbones
    'M72,122 Q84,132 98,124', 'M128,122 Q116,132 102,124', // chest
    'M100,150 L100,172', // abdomen midline
    'M70,214 Q86,224 98,232', 'M130,214 Q114,224 102,232', // groin
  ],
  back: [
    'M100,80 L100,190', // spine
    'M74,104 Q82,118 92,112', 'M126,104 Q118,118 108,112', // shoulder blades
    'M100,206 L100,228', 'M72,218 Q86,230 98,228', 'M128,218 Q114,230 102,228', // buttocks
  ],
};

const poly = (pts: Pt[]) => `M${pts.map((p) => p.join(',')).join(' L')} Z`;

/** Paired regions, screen-left polygons. Later entries are drawn on top. */
const PAIRED: [string, Pt[]][] = [
  ['hip', [[44, 188], [84, 188], [84, 226], [44, 226]]],
  ['thigh', [[44, 226], [84, 226], [100, 236], [100, 290], [44, 290]]],
  ['knee', [[50, 290], [100, 290], [100, 320], [50, 320]]],
  ['lower-leg', [[50, 320], [100, 320], [100, 384], [50, 384]]],
  ['ankle', [[50, 384], [100, 384], [100, 400], [50, 400]]],
  ['foot', [[50, 400], [100, 400], [100, 440], [50, 440]]],
  ['shoulder', [[36, 76], [86, 76], [76, 108], [36, 112]]],
  ['upper-arm', [[20, 108], [63, 110], [61, 150], [20, 150]]],
  ['elbow', [[10, 150], [61, 150], [57, 168], [10, 168]]],
  ['forearm', [[4, 168], [57, 168], [48, 206], [4, 206]]],
  ['wrist', [[0, 206], [48, 206], [47, 221], [0, 221]]],
  ['hand', [[0, 221], [50, 221], [50, 270], [0, 270]]],
];

const HEAD: Pt[] = [[60, 0], [140, 0], [140, 62], [60, 62]];
const FACE: Pt[] = Array.from({ length: 24 }, (_, i): Pt => {
  const a = (i / 24) * Math.PI * 2;
  return [100 + 17 * Math.cos(a), 44 + 19 * Math.sin(a)];
});
const NECK: Pt[] = [[80, 62], [120, 62], [120, 80], [80, 80]];
const UPPER: Pt[] = [[60, 80], [140, 80], [140, 142], [60, 142]];
const LOWER: Pt[] = [[60, 142], [140, 142], [140, 188], [60, 188]];
const PELVIS: Pt[] = [[84, 188], [116, 188], [116, 226], [100, 236], [84, 226]];

const CENTRAL: Record<View, [string, Pt[]][]> = {
  front: [['head', HEAD], ['face', FACE], ['neck', NECK], ['chest', UPPER], ['abdomen', LOWER], ['pelvis', PELVIS]],
  back: [['head', [[60, 0], [140, 0], [140, 63], [60, 63]]], ['neck', NECK], ['upper-back', UPPER], ['lower-back', LOWER], ['buttocks', PELVIS]],
};

/** Every tap region for one view: [region id, SVG path]. */
export function areasFor(view: View): [string, string][] {
  const screenLeft = view === 'front' ? 'r' : 'l';
  const screenRight = view === 'front' ? 'l' : 'r';
  return [
    ...CENTRAL[view].map(([id, pts]): [string, string] => [id, poly(pts)]),
    ...PAIRED.flatMap(([key, pts]): [string, string][] => [
      [`${key}-${screenLeft}`, poly(pts)],
      [`${key}-${screenRight}`, poly(mirrorPts(pts))],
    ]),
  ];
}
