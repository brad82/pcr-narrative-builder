import type { Licence } from './types';

// Pure data. No React: ports to the iPhone app.

/** Lowest to highest. Order matters: each tier includes every tier before it. */
export const LICENCES: { id: Licence; label: string }[] = [
  { id: 'afa', label: 'WFR / AFA' },
  { id: 'emr', label: 'EMR' },
  { id: 'pcp', label: 'PCP' },
];

const rank = (l: Licence) => LICENCES.findIndex((x) => x.id === l);

/** True when `held` may use something that needs `required` (undefined = anyone). */
export const licenceAllows = (held: Licence, required?: Licence) =>
  !required || rank(held) >= rank(required);

export const isLicence = (v: unknown): v is Licence => LICENCES.some((l) => l.id === v);

export const licenceLabel = (l: Licence) => LICENCES.find((x) => x.id === l)?.label ?? l;
