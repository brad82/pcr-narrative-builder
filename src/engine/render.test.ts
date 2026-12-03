import { describe, expect, it } from 'vitest';
import { getBlock } from '../blocks';
import { TEMPLATES } from '../templates';
import { fillSentence, gcsTotal, joinList, renderReport } from './render';
import { reportFromTemplate } from './report';
import type { Field } from './types';

const fields: Field[] = [
  {
    id: 'pos',
    label: 'Position',
    type: 'select',
    options: [
      { value: 'supine', label: 'Supine' },
      { value: 'left', label: 'Left', phrase: 'on their left side' },
    ],
  },
  { id: 'where', label: 'Where', type: 'text' },
  {
    id: 'skin',
    label: 'Skin',
    type: 'multiselect',
    options: [
      { value: 'pale', label: 'Pale' },
      { value: 'cool', label: 'Cool' },
      { value: 'clammy', label: 'Clammy' },
    ],
  },
  { id: 'hr', label: 'HR', type: 'number' },
  { id: 'spo2', label: 'SpO2', type: 'number', unit: '%' },
  { id: 'g', label: 'GCS', type: 'gcs' },
  { id: 't', label: 'Toggle', type: 'toggle', phrase: 'scene secured' },
  {
    id: 'ao',
    label: 'Orientation',
    type: 'checklist',
    prefix: 'AOx',
    options: [
      { value: 'person', label: 'Person', phrase: 'Person' },
      { value: 'place', label: 'Place', phrase: 'Place' },
      { value: 'time', label: 'Time', phrase: 'Time' },
      { value: 'event', label: 'Event', phrase: 'Event' },
    ],
  },
];

describe('joinList', () => {
  it('joins 0-3 items', () => {
    expect(joinList([])).toBe('');
    expect(joinList(['a'])).toBe('a');
    expect(joinList(['a', 'b'])).toBe('a and b');
    expect(joinList(['a', 'b', 'c'])).toBe('a, b and c');
  });
});

describe('fillSentence', () => {
  it('uses phrase, else lower-cased label', () => {
    expect(fillSentence('Patient found {pos}.', fields, { pos: 'supine' })).toBe('Patient found supine.');
    expect(fillSentence('Patient found {pos}.', fields, { pos: 'left' })).toBe(
      'Patient found on their left side.',
    );
  });

  it('drops a sentence whose placeholders are all empty', () => {
    expect(fillSentence('Patient found {pos}.', fields, {})).toBe('');
  });

  it('keeps static sentences', () => {
    expect(fillSentence('Primary assessment performed.', fields, {})).toBe(
      'Primary assessment performed.',
    );
  });

  it('uses fallback text', () => {
    expect(fillSentence('Found at {where|unknown location}.', fields, {})).toBe(
      'Found at unknown location.',
    );
  });

  it('drops the sentence when a required placeholder is empty', () => {
    expect(fillSentence('{where!} splinted with {pos}.', fields, { pos: 'supine' })).toBe('');
  });

  it('joins multiselect values', () => {
    expect(fillSentence('Skin {skin}.', fields, { skin: ['pale', 'cool', 'clammy'] })).toBe(
      'Skin pale, cool and clammy.',
    );
  });

  it('removes optional groups with empty placeholders and tidies commas', () => {
    const t = 'Vitals: [HR {hr}, ][SpO2 {spo2}].';
    expect(fillSentence(t, fields, { hr: 88, spo2: 97 })).toBe('Vitals: HR 88, SpO2 97%.');
    expect(fillSentence(t, fields, { hr: 88 })).toBe('Vitals: HR 88.');
    expect(fillSentence(t, fields, { spo2: 97 })).toBe('Vitals: SpO2 97%.');
    expect(fillSentence(t, fields, {})).toBe('');
  });

  it('does not re-substitute braces typed by the user', () => {
    expect(fillSentence('[At {where}, ]patient found {pos}.', fields, { where: '{pos}', pos: 'supine' })).toBe(
      'At {pos}, patient found supine.',
    );
  });

  it('keeps a sentence starting with ! even when every placeholder is empty', () => {
    expect(fillSentence('!Oxygen administered[ at {hr}].', fields, {})).toBe('Oxygen administered.');
    expect(fillSentence('!Oxygen administered[ at {hr}].', fields, { hr: 15 })).toBe('Oxygen administered at 15.');
  });

  it('capitalises and adds a full stop', () => {
    expect(fillSentence('{t}', fields, { t: true })).toBe('Scene secured.');
  });

  it('renders a checklist as a count with what is missing', () => {
    const t = 'Patient alert[, {ao}].';
    expect(fillSentence(t, fields, { ao: ['person', 'place', 'time', 'event'] })).toBe('Patient alert, AOx4.');
    expect(fillSentence(t, fields, { ao: ['place', 'time', 'event'] })).toBe('Patient alert, AOx3 (missing Person).');
    expect(fillSentence(t, fields, { ao: ['person', 'place'] })).toBe('Patient alert, AOx2 (missing Time and Event).');
    expect(fillSentence(t, fields, { ao: [] })).toBe('Patient alert, AOx0 (missing Person, Place, Time and Event).');
    // Not assessed: the only placeholder is empty, so the sentence is dropped.
    expect(fillSentence(t, fields, {})).toBe('');
  });

  it('renders GCS total and parts', () => {
    expect(gcsTotal({ e: 4, v: 5, m: 6 })).toBe(15);
    expect(gcsTotal({ e: 4 })).toBeUndefined();
    expect(fillSentence('GCS {g}.', fields, { g: { e: 3, v: 4, m: 6 } })).toBe('GCS 13/15 (E3 V4 M6).');
    expect(fillSentence('GCS {g}.', fields, { g: { e: 3 } })).toBe('');
  });
});

describe('renderReport', () => {
  it('builds all three boxes from the long bone template', () => {
    const report = reportFromTemplate(TEMPLATES[0], getBlock);
    const out = renderReport(report, getBlock);
    expect(out.onScene).toContain('Primary assessment performed, no immediate life threats identified.');
    expect(out.onScene).toContain('by toboggan');
    expect(out.atBase).toContain('On arrival at base, patient reassessed');
    expect(out.signsSymptoms.startsWith('On scene:')).toBe(true);
    // No unfilled placeholders or brackets leak through.
    for (const text of Object.values(out)) expect(text).not.toMatch(/[{}[\]]/);
  });

  it('does not repeat base findings already reported on scene', () => {
    const out = renderReport(
      {
        scene: [{ uid: '1', blockId: 'note', values: { finding: 'Pain to left knee' } }],
        base: [
          { uid: '2', blockId: 'note', values: { finding: 'pain to left knee' } },
          { uid: '3', blockId: 'note', values: { finding: 'Swelling increased' } },
        ],
      },
      getBlock,
    );
    expect(out.signsSymptoms).toBe('On scene: Pain to left knee.\n\nAt base: Swelling increased.');
  });

  it('every block renders without leaking syntax when empty', () => {
    for (const t of TEMPLATES) {
      const r = reportFromTemplate(t, getBlock);
      const out = renderReport(r, getBlock);
      for (const text of Object.values(out)) expect(text).not.toMatch(/[{}[\]]/);
    }
  });
});
