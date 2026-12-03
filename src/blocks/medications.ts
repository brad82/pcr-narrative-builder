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
  /** Contraindication list, or a ready-made confirm field (e.g. indications). */
  contra: string[] | Field,
  given: string,
  extraFields: Field[],
  extraSentences: string[] = [],
): BlockDef {
  const confirm = Array.isArray(contra) ? contraindications(title, contra) : contra;
  return {
    id,
    title,
    phase: 'any',
    path: PATH,
    licence,
    keywords: ['medication', 'drug', ...keywords],
    fields: [confirm, timeField(), ...extraFields, checks, response, notes],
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

// ---------- From the CSP Patroller's Manual 2022 (ch. 16, 18) ----------
// "Assist" blocks are for the patient's own prescribed medication.

export const asa = medication(
  'asa',
  'ASA (Aspirin)',
  'afa',
  ['aspirin', 'acetylsalicylic acid', 'heart attack', 'mi', 'chest pain', 'cardiac'],
  [
    'Heart attack not suspected',
    'Not conscious and alert',
    'Unable to give an accurate medical history',
    'Unable to chew or swallow',
    'Allergic to ASA',
    'Asthmatic',
    'Taking blood thinners (e.g. warfarin)',
    'Signs of a possible stroke',
    'Recent gastrointestinal bleeding',
    'Already took their regular ASA dose',
    'Local regulations do not allow patrollers to give ASA',
  ],
  '!ASA[ {dose}] chewed[ at {time}] for suspected heart attack.',
  [
    doseField([
      { value: '162', label: '2 × 81 mg', phrase: '162 mg (2 × 81 mg)' },
      { value: '325', label: '1 × 325 mg', phrase: '325 mg' },
    ]),
  ],
);

export const epinephrine = medication(
  'epinephrine',
  'Epinephrine Auto-Injector (assist)',
  'afa',
  ['epipen', 'allerject', 'adrenaline', 'anaphylaxis', 'allergy', 'auto-injector'],
  {
    id: 'contra',
    label: 'Indications',
    type: 'confirm',
    prompt: 'Give epinephrine when at least one is present',
    items: [
      'Signs of a general (systemic) allergic reaction',
      'Progressive clinical deterioration',
      'Death seems imminent',
    ],
    button: 'Confirm: indication present',
    phrase: 'indication for epinephrine confirmed',
  },
  "!Patient assisted to self-administer their own epinephrine auto-injector[ ({device})][ {dose}] to the mid outer thigh[ at {time}].",
  [
    {
      id: 'device',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'epipen', label: 'EpiPen', phrase: 'EpiPen' },
        { value: 'allerject', label: 'ALLERJECT', phrase: 'ALLERJECT' },
      ],
    },
    doseField([
      { value: '0.3', label: '0.3 mg (≥30 kg)', phrase: '0.3 mg' },
      { value: '0.15', label: '0.15 mg (15–30 kg)', phrase: '0.15 mg' },
    ]),
    {
      id: 'second',
      label: 'Second dose',
      type: 'toggle',
      phrase: 'second dose given after 5 minutes with no improvement',
    },
  ],
  ['{second}.'],
);

export const inhaler = medication(
  'inhaler',
  'Inhaler (assist)',
  'afa',
  ['puffer', 'ventolin', 'salbutamol', 'symbicort', 'asthma', 'mdi', 'spacer'],
  [
    "Not the patient's own prescribed inhaler",
    'Patroller not familiar with the device',
    'Local regulations do not allow assisting',
  ],
  "!Patient assisted with their own {drug|inhaler}[ via {device}][, {puffs}][ at {time}].",
  [
    {
      id: 'drug',
      label: 'Inhaler',
      type: 'select',
      options: [
        { value: 'ventolin', label: 'Ventolin (salbutamol)', phrase: 'Ventolin (salbutamol) inhaler' },
        { value: 'symbicort', label: 'Symbicort', phrase: 'Symbicort Turbuhaler' },
        { value: 'other', label: 'Other', phrase: 'inhaler' },
      ],
    },
    {
      id: 'device',
      label: 'Delivery',
      type: 'select',
      options: [
        { value: 'spacer', label: 'MDI + spacer', phrase: 'metered-dose inhaler with spacer' },
        { value: 'mdi', label: 'MDI', phrase: 'metered-dose inhaler' },
        { value: 'turbuhaler', label: 'Turbuhaler', phrase: 'Turbuhaler' },
      ],
    },
    { id: 'puffs', label: 'Puffs', type: 'number', unit: ' puff(s)' },
  ],
);

export const nitroglycerin = medication(
  'nitroglycerin',
  'Nitroglycerin (assist)',
  'afa',
  ['nitro', 'gtn', 'glyceryl trinitrate', 'angina', 'chest pain', 'cardiac'],
  [
    "Not the patient's own prescribed medication",
    'Erectile dysfunction drug (Viagra, Levitra, Cialis) in the last 24 hours',
    'Pulse below 50 or above 150',
    'Systolic blood pressure below 100 mmHg',
    'Pregnant',
    'Allergic to nitrates',
    'Pain is from trauma',
    'Already 3 doses in the last 10 minutes',
    'Local regulations do not allow assisting',
  ],
  "!Patient assisted with their own nitroglycerin {form|dose}[ at {time}].",
  [
    {
      id: 'form',
      label: 'Form',
      type: 'select',
      options: [
        { value: 'spray', label: 'Spray', phrase: 'sublingual spray' },
        { value: 'tablet', label: 'Tablet', phrase: 'sublingual tablet' },
      ],
    },
    { id: 'doses', label: 'Dose number', type: 'number', scale: { min: 1, max: 3 } },
    { id: 'sbp', label: 'Systolic BP before', type: 'number', unit: ' mmHg' },
  ],
  ['Dose number {doses} of a maximum of 3 in 10 minutes.', 'Systolic BP {sbp} before administration.'],
);

export const glucose = medication(
  'glucose',
  'Oral Glucose',
  'afa',
  ['dextrose', 'sugar', 'hypoglycemia', 'diabetic', 'diabetes', 'gel', 'tablets'],
  ['Unresponsive or unable to swallow', 'Unable to protect their own airway'],
  '!{dose|Oral glucose} given by mouth[ as {form}][ at {time}].',
  [
    doseField([
      { value: '15', label: '15 g', phrase: '15 g of glucose' },
      { value: '20', label: '20 g', phrase: '20 g of glucose' },
    ]),
    {
      id: 'form',
      label: 'Form',
      type: 'select',
      options: [
        { value: 'tablets', label: 'Tablets', phrase: 'glucose tablets' },
        { value: 'gel', label: 'Gel', phrase: 'glucose gel' },
        { value: 'juice', label: 'Juice/pop', phrase: 'fruit juice or non-diet pop' },
        { value: 'candy', label: 'Candy/sugar', phrase: 'candy or sugar' },
      ],
    },
    {
      id: 'repeat',
      label: 'Repeated at 15 min',
      type: 'toggle',
      phrase: 'dose repeated after 15 minutes for ongoing symptoms',
    },
  ],
  ['{repeat}.'],
);

export const naloxone = medication(
  'naloxone',
  'Naloxone',
  'afa',
  ['narcan', 'opioid', 'overdose', 'fentanyl', 'heroin'],
  [
    'Known allergy to naloxone',
    'Patroller not trained in naloxone use',
    'Not available under local regulations',
  ],
  '!Naloxone given {route|}[ at {time}].',
  [
    {
      id: 'route',
      label: 'Route',
      type: 'select',
      options: [
        { value: 'in', label: 'Intranasal', phrase: 'intranasally' },
        { value: 'im', label: 'IM', phrase: 'intramuscularly' },
      ],
    },
    { id: 'doses', label: 'Doses', type: 'number' },
  ],
  ['Total of {doses} dose(s) given at 2 to 3 minute intervals.'],
);
