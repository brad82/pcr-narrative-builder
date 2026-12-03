import type { BlockDef, Field, Licence, Option } from '../engine/types';
import { timeField } from './options';

// Builder for treatment-protocol blocks taken from the CSP Patroller's Manual (2022, AFA).
// Each protocol is a list of steps; the patroller unticks any step not done.

export interface Step extends Option {
  /** Ticked when the block is added. False for the manual's "if needed" steps. */
  on: boolean;
}

/** One protocol step. `phrase` is a past-tense clause, e.g. 'high-flow oxygen given'. */
export const step = (value: string, label: string, phrase: string, on = true): Step => ({
  value,
  label,
  phrase,
  on,
});

export interface ProtocolSpec {
  id: string;
  title: string;
  /** Folders below "Standard Treatments". */
  path: string[];
  keywords?: string[];
  licence?: Licence;
  /**
   * Opening of the narrative sentence, e.g. 'Treated for shock'.
   * May use placeholders for `fields`, e.g. 'Treated for {stage} hypothermia'.
   */
  lead: string;
  steps: Step[];
  stepsHint?: string;
  /**
   * Adds a Load and Go toggle.
   * 'always': the manual says this condition is always Load and Go (toggle starts on).
   * 'if': Load and Go only in some cases (toggle starts off).
   */
  loadAndGo?: 'always' | 'if';
  /** Extra fields shown above the steps, e.g. a type or side select. */
  fields?: Field[];
  /** Extra sentences after the steps sentence. */
  narrative?: string[];
  /** Sentences for Signs/Symptoms. */
  findings?: string[];
}

export function protocol(s: ProtocolSpec): BlockDef {
  const steps: Field = {
    id: 'steps',
    label: 'Care given',
    type: 'multiselect',
    hint: s.stepsHint ?? 'Untick anything not done',
    options: s.steps.map(({ value, label, phrase }) => ({ value, label, phrase })),
    default: s.steps.filter((x) => x.on).map((x) => x.value),
  };
  const lng: Field[] = s.loadAndGo
    ? [
        {
          id: 'lng',
          label: 'Load and Go',
          type: 'toggle',
          phrase: 'Load and Go declared and EMS activated',
          default: s.loadAndGo === 'always',
        },
      ]
    : [];

  const def: BlockDef = {
    id: s.id,
    title: s.title,
    phase: 'any',
    path: ['Standard Treatments', ...s.path],
    keywords: ['protocol', 'treatment', ...(s.keywords ?? [])],
    fields: [
      timeField(),
      ...(s.fields ?? []),
      steps,
      ...lng,
      { id: 'notes', label: 'Notes', type: 'text', multiline: true },
    ],
    narrative: [
      `!${s.lead}[ at {time}][: {steps}].`,
      ...(s.narrative ?? []),
      ...(s.loadAndGo ? ['{lng}.'] : []),
      '{notes}',
    ],
    findings: s.findings ?? [],
  };
  if (s.licence) def.licence = s.licence;
  return def;
}

// Steps used by many protocols.
export const common = {
  o2: (on = true) => step('o2', 'Oxygen', 'oxygen given', on),
  o2High: (on = true) => step('o2', 'High-flow O₂', 'high-flow oxygen given', on),
  airway: (on = true) => step('airway', 'Airway maintained', 'airway maintained', on),
  ventilate: (on = false) =>
    step('ventilate', 'Assisted ventilations', 'ventilations assisted', on),
  shock: (on = true) => step('shock', 'Treated for shock', 'treated for shock', on),
  vitals: (on = true) => step('vitals', 'Vitals monitored', 'vital signs monitored', on),
  reassure: (on = true) => step('reassure', 'Reassured', 'patient reassured', on),
  comfort: (on = true) =>
    step('comfort', 'Position of comfort', 'placed in a position of comfort', on),
  recovery: (on = false) =>
    step('recovery', 'Recovery position', 'placed in the recovery position', on),
  warm: (on = true) => step('warm', 'Kept warm', 'kept warm', on),
  npo: (on = true) => step('npo', 'Nothing by mouth', 'nothing given by mouth', on),
  medicalert: (on = true) =>
    step('medicalert', 'MedicAlert checked', 'checked for MedicAlert identification', on),
  history: (on = true) => step('history', 'History taken', 'medical history taken', on),
  ownMeds: (on = false) =>
    step('ownMeds', 'Assisted with own meds', "assisted with the patient's own medication", on),
  ems: (on = true) => step('ems', 'EMS activated', 'EMS activated', on),
  pmsBefore: (on = true) => step('pmsBefore', 'CMS checked before', 'distal CMS checked before', on),
  pmsAfter: (on = true) => step('pmsAfter', 'CMS rechecked after', 'distal CMS rechecked after', on),
  sling: (label = 'Large arm sling', phrase = 'large arm sling applied', on = true) =>
    step('sling', label, phrase, on),
  transport: (on = true) =>
    step('transport', 'To medical aid', 'transported to medical aid', on),
  referral: (on = true) =>
    step('referral', 'Advised medical aid', 'advised to seek further medical aid', on),
  dressing: (on = true) => step('dressing', 'Sterile dressing', 'sterile dressing applied', on),
  ice: (on = true) => step('ice', 'Cold pack', 'cold pack applied (insulated from skin)', on),
  poison: (on = true) =>
    step('poison', 'Poison control called', 'poison control centre called and advice followed', on),
};
