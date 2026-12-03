import type { BlockDef, Field, Licence, Option } from '../engine/types';
import { timeField } from './options';

// Clinical wording and doses are a first draft: check against your protocols.

const PATH = ['Medications'];

const checks: Field = {
  id: 'checks',
  label: 'Before giving',
  type: 'multiselect',
  options: [
    { value: 'allergies', label: 'Allergies checked', phrase: 'allergies checked' },
    { value: 'consent', label: 'Consent obtained', phrase: 'verbal consent obtained' },
  ],
  default: ['allergies', 'consent'],
};

const response: Field = {
  id: 'response',
  label: 'Response',
  type: 'select',
  options: [
    { value: 'improved', label: 'Improved', phrase: 'patient reported improvement' },
    { value: 'none', label: 'No change', phrase: 'no change was reported' },
    { value: 'adverse', label: 'Adverse reaction', phrase: 'an adverse reaction was noted' },
  ],
};

const notes: Field = { id: 'notes', label: 'Notes', type: 'text', multiline: true };

const doseField = (options: Option[]): Field => ({ id: 'dose', label: 'Dose', type: 'select', options });

/** Must be confirmed before the block is added. */
const contraindications = (title: string, items: string[]): Field => ({
  id: 'contra',
  label: 'Contraindications',
  type: 'confirm',
  prompt: `Contraindications to ${title}`,
  items,
  button: 'Confirm: none met',
  phrase: `patient screened for contraindications to ${title}; none present`,
});

/** Shared shape: contraindications, time, dose and drug-specific fields, checks, response, notes. */
function medication(
  id: string,
  title: string,
  /** Lowest licence allowed to give it. Draft scope: check against your medical director's protocols. */
  licence: Licence,
  keywords: string[],
  contra: string[],
  given: string,
  extraFields: Field[],
  extraSentences: string[] = [],
): BlockDef {
  return {
    id,
    title,
    phase: 'any',
    path: PATH,
    licence,
    keywords: ['medication', 'drug', ...keywords],
    fields: [contraindications(title, contra), timeField(), ...extraFields, checks, response, notes],
    narrative: [
      '{contra}.',
      '{checks} before administration.',
      given,
      ...extraSentences,
      'Following administration, {response}.',
      '{notes}',
    ],
    findings: [],
  };
}

export const oxygen = medication(
  'oxygen',
  'Oxygen',
  'afa',
  ['o2', 'nrb', 'non-rebreather', 'nasal cannula', 'spo2', 'breathing'],
  [
    'Patient refuses oxygen',
    'Open flame, smoking or ignition source nearby',
    'Known COPD with hypoxic drive (use with caution, target SpO2 88-92%)',
  ],
  '!Oxygen administered[ via {device}][ at {flow}][ from {time}].',
  [
    {
      id: 'device',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'nc', label: 'Nasal cannula', phrase: 'nasal cannula' },
        { value: 'simple', label: 'Simple mask', phrase: 'simple face mask' },
        { value: 'nrb', label: 'Non-rebreather', phrase: 'non-rebreather mask' },
        { value: 'bvm', label: 'BVM', phrase: 'bag-valve-mask' },
      ],
    },
    {
      id: 'flow',
      label: 'Flow rate',
      type: 'select',
      options: ['2', '4', '6', '10', '12', '15'].map((n) => ({
        value: n,
        label: `${n} L/min`,
        phrase: `${n} L/min`,
      })),
    },
    { id: 'spo2Before', label: 'SpO₂ before', type: 'number', unit: '%' },
    { id: 'spo2After', label: 'SpO₂ after', type: 'number', unit: '%' },
  ],
  ['SpO2[ {spo2Before} before][ and {spo2After} after] oxygen.'],
);

export const acetaminophen = medication(
  'acetaminophen',
  'Acetaminophen',
  'emr',
  ['tylenol', 'paracetamol', 'analgesia', 'pain', 'fever'],
  [
    'Allergy or sensitivity to acetaminophen',
    'Liver disease or heavy alcohol use',
    'Acetaminophen taken in the last 4 hours, or daily maximum reached',
    'Altered level of consciousness or unable to swallow',
    'Injury may need surgery (keep nil by mouth)',
    'Under minimum age for protocol',
  ],
  '!Acetaminophen[ {dose}] given PO[ at {time}].',
  [
    doseField(
      ['325', '500', '650', '1000'].map((n) => ({ value: n, label: `${n} mg`, phrase: `${n} mg` })),
    ),
  ],
);

export const ibuprofen = medication(
  'ibuprofen',
  'Ibuprofen',
  'emr',
  ['advil', 'motrin', 'nsaid', 'analgesia', 'pain', 'anti-inflammatory'],
  [
    'Allergy to ibuprofen, aspirin or other NSAIDs',
    'Asthma made worse by NSAIDs',
    'Stomach ulcer or gastrointestinal bleeding',
    'Kidney disease',
    'Pregnancy',
    'Bleeding disorder or taking blood thinners',
    'Head injury or suspected internal bleeding',
    'Ibuprofen taken in the last 6 hours',
    'Injury may need surgery (keep nil by mouth)',
  ],
  '!Ibuprofen[ {dose}] given PO[ at {time}].',
  [
    doseField(
      ['200', '400'].map((n) => ({ value: n, label: `${n} mg`, phrase: `${n} mg` })),
    ),
  ],
);

export const penthrox = medication(
  'penthrox',
  'Penthrox',
  'pcp',
  ['methoxyflurane', 'green whistle', 'inhaler', 'analgesia', 'pain'],
  [
    'Allergy to methoxyflurane or fluorinated anaesthetics',
    'Personal or family history of malignant hyperthermia',
    'Kidney or liver impairment',
    'Altered level of consciousness, including head injury, drugs or alcohol',
    'Respiratory depression or breathing difficulty',
    'Cardiovascular instability or shock',
    'Under 18 years of age',
    'Already received 6 mL in the last 24 hours',
  ],
  '!Penthrox (methoxyflurane)[ {dose}] self-administered via inhaler under supervision[ from {time}].',
  [
    doseField([
      { value: '3', label: '3 mL', phrase: '3 mL' },
      { value: '6', label: '6 mL (2 inhalers)', phrase: '6 mL (two inhalers)' },
    ]),
  ],
);

export const entonox = medication(
  'entonox',
  'Entonox',
  'emr',
  ['nitrous oxide', 'n2o', 'gas', 'analgesia', 'pain'],
  [
    'Suspected pneumothorax or chest injury',
    'Head injury or altered level of consciousness',
    'Intoxication with drugs or alcohol',
    'Recent scuba diving or decompression sickness',
    'Suspected bowel obstruction',
    'Recent eye surgery with gas bubble',
    'Facial injury preventing a seal on the mouthpiece',
    'Unable to follow instructions or self-administer',
    'First trimester of pregnancy',
  ],
  '!Entonox (50% nitrous oxide and oxygen) self-administered via demand valve under supervision[ from {time}][ for {duration}].',
  [{ id: 'duration', label: 'Duration', type: 'number', unit: ' min' }],
);
