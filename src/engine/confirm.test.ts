import { describe, expect, it } from 'vitest';
import { getBlock } from '../blocks';
import { defaultValues, isConfirmed, renderBlock } from './render';
import { duplicateBlock, newInstance, newReport } from './report';

describe('confirm fields (medication contraindications)', () => {
  const ibu = getBlock('ibuprofen')!;

  it('adds nothing to the narrative until confirmed', () => {
    const v = { ...defaultValues(ibu), dose: '400' };
    expect(isConfirmed(ibu, v)).toBe(false);
    expect(renderBlock(ibu, v).narrative).toEqual([]);
  });

  it('writes the screening sentence once confirmed', () => {
    const out = renderBlock(ibu, { ...defaultValues(ibu), contra: true, dose: '400' }).narrative;
    expect(out[0]).toBe('Patient screened for contraindications to Ibuprofen; none present.');
    expect(out).toContain('Ibuprofen 400 mg given PO.');
  });

  it('every medication has a non-empty contraindication list', () => {
    for (const id of ['oxygen', 'acetaminophen', 'ibuprofen', 'penthrox', 'entonox']) {
      const f = getBlock(id)!.fields.find((x) => x.type === 'confirm');
      expect(f && f.type === 'confirm' && f.items.length).toBeGreaterThan(0);
    }
  });

  it('a duplicated medication must be confirmed again', () => {
    const r = { ...newReport(), scene: [newInstance('ibuprofen', getBlock, { contra: true, dose: '400' })] };
    const d = duplicateBlock(r, 'scene', 0, getBlock);
    expect(d.scene[0].values.contra).toBe(true);
    expect(d.scene[1].values.contra).toBeUndefined();
    expect(d.scene[1].values.dose).toBe('400');
  });
});
