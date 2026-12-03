import type { Field, Option } from '../engine/types';

// Shared option sets reused by several blocks.

export const AVPU: Option[] = [
  { value: 'A', label: 'Alert', phrase: 'alert' },
  { value: 'V', label: 'Verbal', phrase: 'responsive to verbal stimuli' },
  { value: 'P', label: 'Pain', phrase: 'responsive to painful stimuli only' },
  { value: 'U', label: 'Unresponsive', phrase: 'unresponsive' },
];

export const ORIENTATION: Field = {
  id: 'orientation',
  label: 'Orientation',
  type: 'checklist',
  prefix: 'AOx',
  hint: 'Untick what the patient gets wrong',
  options: [
    { value: 'person', label: 'Person', phrase: 'Person' },
    { value: 'place', label: 'Place', phrase: 'Place' },
    { value: 'time', label: 'Time', phrase: 'Time' },
    { value: 'event', label: 'Event', phrase: 'Event' },
  ],
  default: ['person', 'place', 'time', 'event'],
};

export const INTACT_IMPAIRED: Option[] = [
  { value: 'intact', label: 'Intact' },
  { value: 'impaired', label: 'Impaired' },
  { value: 'absent', label: 'Absent' },
];

export const NEURO_SYMPTOMS: Option[] = [
  { value: 'headache', label: 'Headache' },
  { value: 'nausea', label: 'Nausea' },
  { value: 'vomiting', label: 'Vomiting' },
  { value: 'dizziness', label: 'Dizziness' },
  { value: 'blurred', label: 'Blurred vision' },
  { value: 'loc', label: 'Loss of consciousness' },
  { value: 'amnesia', label: 'Amnesia to event', phrase: 'amnesia to the event' },
  { value: 'neckpain', label: 'Neck pain' },
  { value: 'tingling', label: 'Tingling/numbness', phrase: 'tingling or numbness' },
];

export const timeField = (id = 'time', label = 'Time'): Field => ({ id, label, type: 'time' });

/** Injury site picked on the body map. Pass `multiple` for blocks that often cover several areas. */
export const siteField = (
  id = 'site',
  label = 'Injury site',
  opts: { multiple?: boolean } = {},
): Field => ({ id, label, type: 'site', ...(opts.multiple && { multiple: true }) });
