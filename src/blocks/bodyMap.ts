import { joinList } from '../engine/render';

// Body-map regions for injury-site fields. Pure data: no React, ports to the iPhone app.
// Sides are always the PATIENT's left and right.

export type Side = 'left' | 'right';

export interface BodyRegion {
  id: string;
  /** Body part without side, e.g. "forearm". */
  part: string;
  /** Plural used when both sides are picked, e.g. "forearms" → "both forearms". */
  plural?: string;
  side?: Side;
  /** Reserved for drill-down: id of the larger region this one sits inside. */
  parent?: string;
}

const central = (id: string, part = id): BodyRegion => ({ id, part });

/** A left/right pair, e.g. paired('hand', 'hands') → hand-l, hand-r. */
const paired = (part: string, plural: string): BodyRegion[] => {
  const key = part.replace(/\s+/g, '-');
  return [
    { id: `${key}-r`, part, plural, side: 'right' },
    { id: `${key}-l`, part, plural, side: 'left' },
  ];
};

/** In head-to-toe order: siteText lists picks in this order. */
export const BODY_REGIONS: BodyRegion[] = [
  central('head'),
  central('face'),
  central('neck'),
  ...paired('shoulder', 'shoulders'),
  central('chest'),
  central('upper-back', 'upper back'),
  central('abdomen'),
  central('lower-back', 'lower back'),
  central('pelvis'),
  central('buttocks'),
  ...paired('upper arm', 'upper arms'),
  ...paired('elbow', 'elbows'),
  ...paired('forearm', 'forearms'),
  ...paired('wrist', 'wrists'),
  ...paired('hand', 'hands'),
  ...paired('hip', 'hips'),
  ...paired('thigh', 'thighs'),
  ...paired('knee', 'knees'),
  ...paired('lower leg', 'lower legs'),
  ...paired('ankle', 'ankles'),
  ...paired('foot', 'feet'),
];

const BY_ID = new Map(BODY_REGIONS.map((r) => [r.id, r]));

export const regionById = (id: string): BodyRegion | undefined => BY_ID.get(id);

/** "left forearm", "face". */
export const regionPhrase = (r: BodyRegion): string => (r.side ? `${r.side} ${r.part}` : r.part);

/** Narrative text for picked regions: "face, left hand and both feet". */
export function siteText(ids: string[]): string {
  const picked = new Set(ids);
  const parts: string[] = [];
  const done = new Set<string>();
  for (const r of BODY_REGIONS) {
    if (!picked.has(r.id) || done.has(r.part)) continue;
    const pair = r.side && BODY_REGIONS.find((o) => o.part === r.part && o.side !== r.side);
    if (pair && picked.has(pair.id)) {
      parts.push(`both ${r.plural}`);
      done.add(r.part);
    } else {
      parts.push(regionPhrase(r));
    }
  }
  return joinList(parts);
}

/** Best-effort reverse of siteText, so the dialog can re-highlight earlier picks. Unknown words are ignored. */
export function regionsFromText(text: string): string[] {
  const ids: string[] = [];
  for (const chunk of text.toLowerCase().split(/\s*,\s*|\s+and\s+/)) {
    const t = chunk.trim();
    if (!t) continue;
    for (const r of BODY_REGIONS) {
      if (regionPhrase(r) === t || (r.plural && t === `both ${r.plural}`)) ids.push(r.id);
    }
  }
  return ids;
}
