import type { BlockDef } from '../engine/types';
import { AVPU, INTACT_IMPAIRED, NEURO_SYMPTOMS, ORIENTATION, siteField, timeField } from './options';

// Clinical wording is a first draft: edit freely.

export const reassessment: BlockDef = {
  id: 'reassessment',
  title: 'Reassessment Survey',
  phase: 'base',
  path: ['Assessments', 'Primary & Secondary'],
  keywords: ['ongoing', 'repeat', 'base'],
  fields: [
    timeField(),
    {
      id: 'change',
      label: 'Condition',
      type: 'select',
      options: [
        { value: 'same', label: 'Unchanged', phrase: 'unchanged from scene' },
        { value: 'better', label: 'Improved' },
        { value: 'worse', label: 'Deteriorated' },
      ],
      default: 'same',
    },
    { id: 'notes', label: 'Changes noted', type: 'text', multiline: true },
  ],
  narrative: [
    'On arrival at base, patient reassessed[ at {time}]; primary survey repeated[ and condition {change}].',
  ],
  findings: ['{notes}'],
};

export const secondary: BlockDef = {
  id: 'secondary',
  title: 'Secondary Assessment (SAMPLE)',
  phase: 'any',
  path: ['Assessments', 'Primary & Secondary'],
  keywords: ['sample', 'history', 'allergies', 'medications', 'head to toe'],
  fields: [
    { id: 'symptoms', label: 'Symptoms', type: 'text', multiline: true },
    { id: 'allergies', label: 'Allergies', type: 'text', hint: 'e.g. NKDA' },
    { id: 'meds', label: 'Medications', type: 'text' },
    { id: 'history', label: 'Past history', type: 'text' },
    { id: 'lastOral', label: 'Last oral intake', type: 'text' },
    { id: 'events', label: 'Events leading up', type: 'text', multiline: true },
    { id: 'exam', label: 'Head-to-toe findings', type: 'text', multiline: true },
  ],
  narrative: ['Secondary assessment including SAMPLE history performed.'],
  findings: [
    'Patient reports {symptoms}.',
    'Allergies: {allergies}.',
    'Medications: {meds}.',
    'Past medical history: {history}.',
    'Last oral intake: {lastOral}.',
    'Events: {events}.',
    'Secondary exam: {exam}.',
  ],
};

export const neuro: BlockDef = {
  id: 'neuro',
  title: 'Neurological Assessment',
  phase: 'any',
  path: ['Assessments', 'Neurological'],
  keywords: ['head injury', 'concussion', 'pupils', 'perrl', 'orientation', 'aox'],
  fields: [
    { id: 'avpu', label: 'Level of consciousness', type: 'select', options: AVPU },
    ORIENTATION,
    {
      id: 'pupils',
      label: 'Pupils',
      type: 'select',
      options: [
        { value: 'perrl', label: 'PERRL', phrase: 'equal, round and reactive to light' },
        { value: 'unequal', label: 'Unequal' },
        { value: 'sluggish', label: 'Sluggish', phrase: 'sluggish to react' },
        { value: 'fixed', label: 'Fixed' },
      ],
    },
    {
      id: 'motor',
      label: 'Motor/sensory (all limbs)',
      type: 'select',
      options: [
        { value: 'intact', label: 'Intact', phrase: 'intact in all four limbs' },
        { value: 'deficit', label: 'Deficit', phrase: 'showing a deficit' },
      ],
    },
    { id: 'reports', label: 'Patient reports', type: 'multiselect', options: NEURO_SYMPTOMS },
    { id: 'denies', label: 'Patient denies', type: 'multiselect', options: NEURO_SYMPTOMS },
    { id: 'notes', label: 'Notes', type: 'text', hint: 'e.g. LOC duration, deficit detail' },
  ],
  narrative: ['Neurological assessment performed.'],
  findings: [
    'Patient {avpu}[, {orientation}].',
    'Pupils {pupils}.',
    'Motor and sensory function {motor}.',
    'Patient reports {reports}.',
    'Patient denies {denies}.',
    '{notes}',
  ],
};

export const gcs: BlockDef = {
  id: 'gcs',
  title: 'GCS',
  phase: 'any',
  path: ['Calculators'],
  keywords: ['glasgow', 'coma', 'scale', 'head injury'],
  fields: [timeField(), { id: 'gcs', label: 'Glasgow Coma Scale', type: 'gcs' }],
  narrative: [],
  findings: ['GCS {gcs!}[ at {time}].'],
};

export const vitals: BlockDef = {
  id: 'vitals',
  title: 'Vital Signs',
  phase: 'any',
  path: ['Assessments', 'Vitals'],
  keywords: ['hr', 'heart rate', 'pulse', 'bp', 'blood pressure', 'rr', 'respirations', 'spo2', 'oxygen', 'temperature'],
  fields: [
    timeField(),
    { id: 'hr', label: 'Heart rate', type: 'number' },
    { id: 'rr', label: 'Resp. rate', type: 'number' },
    { id: 'bp', label: 'Blood pressure', type: 'text', hint: 'e.g. 120/80' },
    { id: 'spo2', label: 'SpO₂', type: 'number', unit: '%' },
    { id: 'temp', label: 'Temp', type: 'number', unit: '°C' },
  ],
  narrative: [],
  findings: [
    'Vitals[ at {time}]: [HR {hr}, ][RR {rr}, ][BP {bp}, ][SpO2 {spo2}, ][temp {temp}].',
  ],
};

export const csm: BlockDef = {
  id: 'csm',
  title: 'CMS Check',
  phase: 'any',
  path: ['Assessments', 'Musculoskeletal'],
  keywords: ['cms', 'csm', 'circulation', 'motor', 'sensation', 'pulse', 'distal'],
  fields: [
    siteField('limb', 'Limb'),
    { id: 'c', label: 'Circulation', type: 'select', options: INTACT_IMPAIRED, default: 'intact' },
    { id: 'm', label: 'Motor', type: 'select', options: INTACT_IMPAIRED, default: 'intact' },
    { id: 's', label: 'Sensation', type: 'select', options: INTACT_IMPAIRED, default: 'intact' },
  ],
  narrative: [],
  findings: [
    'Distal CMS to {limb!}: [circulation {c}, ][motor {m}, ][sensation {s}].',
  ],
};

export const splinting: BlockDef = {
  id: 'splinting',
  title: 'Standard Treatment: Splinting',
  phase: 'base',
  path: ['Standard Treatments', 'Musculoskeletal'],
  keywords: ['splint', 'fracture', 'sprain', 'vacuum', 'sam', 'traction', 'sling'],
  fields: [
    siteField(),
    {
      id: 'splint',
      label: 'Splint',
      type: 'select',
      options: [
        { value: 'existing', label: 'Field splint kept', phrase: 'the field splint, checked and left in place' },
        { value: 'vacuum', label: 'Vacuum splint', phrase: 'a vacuum splint' },
        { value: 'sam', label: 'SAM splint', phrase: 'a SAM splint' },
        { value: 'box', label: 'Box splint', phrase: 'a box splint' },
        { value: 'sling', label: 'Sling & swathe', phrase: 'a sling and swathe' },
        { value: 'traction', label: 'Traction splint', phrase: 'a traction splint' },
      ],
    },
    {
      id: 'padded',
      label: 'Padded & secured',
      type: 'toggle',
      phrase: 'padded and secured',
      default: true,
    },
    { id: 'csmBefore', label: 'CMS before', type: 'select', options: INTACT_IMPAIRED },
    { id: 'csmAfter', label: 'CMS after', type: 'select', options: INTACT_IMPAIRED },
  ],
  narrative: [
    '{site|Injury} splinted[ using {splint}][, {padded}].',
    'Distal CMS[ {csmBefore} before][ and {csmAfter} after] splinting.',
  ],
  findings: [],
};

export const painRelief: BlockDef = {
  id: 'painRelief',
  title: 'Standard Treatment: Pain Relief',
  phase: 'any',
  path: ['Standard Treatments', 'Pain Relief'],
  keywords: ['analgesia', 'entonox', 'ice', 'cold', 'pain score'],
  fields: [
    {
      id: 'methods',
      label: 'Measures',
      type: 'multiselect',
      options: [
        { value: 'immob', label: 'Immobilization' },
        { value: 'cold', label: 'Cold pack', phrase: 'cold pack' },
        { value: 'elevation', label: 'Elevation' },
        { value: 'comfort', label: 'Position of comfort', phrase: 'position of comfort' },
        { value: 'reassure', label: 'Reassurance' },
        { value: 'entonox', label: 'Entonox', phrase: 'Entonox' },
        { value: 'own', label: "Patient's own meds", phrase: "the patient's own medication" },
      ],
    },
    { id: 'before', label: 'Pain before', type: 'number', unit: '/10', scale: { min: 0, max: 10 } },
    { id: 'after', label: 'Pain after', type: 'number', unit: '/10', scale: { min: 0, max: 10 } },
  ],
  narrative: [
    'Pain managed with {methods}.',
    'Pain score[ {before} before][ and {after} after] treatment.',
  ],
  findings: [],
};

export const disposition: BlockDef = {
  id: 'disposition',
  title: 'Recommendation of Further Care',
  phase: 'base',
  path: ['Disposition'],
  keywords: ['recommendation', 'release', 'handover', 'hospital', 'ems', 'advice', 'refusal'],
  fields: [
    {
      id: 'rec',
      label: 'Recommended',
      type: 'select',
      options: [
        { value: 'ambulance', label: 'EMS to hospital', phrase: 'transport to hospital by EMS' },
        { value: 'private', label: 'Private vehicle to hospital', phrase: 'assessment at hospital, travelling by private vehicle' },
        { value: 'clinic', label: 'Clinic / GP', phrase: 'follow-up with a clinic or family doctor' },
        { value: 'return', label: 'Return to activity', phrase: 'that the patient may return to activity' },
        { value: 'rest', label: 'Rest, no return', phrase: 'rest with no return to activity today' },
      ],
    },
    {
      id: 'accepted',
      label: 'Patient',
      type: 'select',
      options: [
        { value: 'yes', label: 'Accepted', phrase: 'accepted the recommendation' },
        { value: 'no', label: 'Declined', phrase: 'declined the recommendation against advice' },
      ],
    },
    {
      id: 'advice',
      label: 'Advice given',
      type: 'multiselect',
      options: [
        { value: 'head', label: 'Head injury advice', phrase: 'head injury advice (verbal and written)' },
        { value: 'worse', label: 'Return if worse', phrase: 'seek care if symptoms worsen' },
        { value: 'drive', label: 'Do not drive', phrase: 'do not drive' },
        { value: 'alone', label: 'Not to be alone', phrase: 'do not stay alone' },
        { value: 'rice', label: 'RICE', phrase: 'rest, ice, compression and elevation' },
      ],
    },
    { id: 'handover', label: 'Released to', type: 'text', hint: 'e.g. paramedics, partner' },
    timeField('time', 'Time released'),
  ],
  narrative: [
    'Recommended {rec}.',
    'Patient {accepted}.',
    'Advice given: {advice}.',
    'Patient released to {handover!}[ at {time}].',
  ],
  findings: [],
};

export const note: BlockDef = {
  id: 'note',
  title: 'Free Text Note',
  phase: 'any',
  path: ['Other'],
  keywords: ['free text', 'note', 'comment'],
  fields: [
    { id: 'text', label: 'Narrative text', type: 'text', multiline: true },
    { id: 'finding', label: 'Signs/Symptoms text', type: 'text', multiline: true },
  ],
  narrative: ['{text}'],
  findings: ['{finding}'],
};
