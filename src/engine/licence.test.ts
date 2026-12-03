import { describe, expect, it } from 'vitest';
import { blocksForPhase } from '../blocks';
import { licenceAllows } from './licence';

const ids = (bs: { id: string }[]) => bs.map((b) => b.id);

describe('licenceAllows', () => {
  it('allows blocks with no licence to everyone', () => {
    expect(licenceAllows('afa', undefined)).toBe(true);
  });
  it('allows the same and lower tiers, not higher', () => {
    expect(licenceAllows('emr', 'afa')).toBe(true);
    expect(licenceAllows('emr', 'emr')).toBe(true);
    expect(licenceAllows('emr', 'pcp')).toBe(false);
  });
});

describe('blocksForPhase with a licence', () => {
  it('hides medications above the licence', () => {
    const afa = ids(blocksForPhase('base', 'afa'));
    expect(afa).toContain('oxygen');
    expect(afa).not.toContain('ibuprofen');
    expect(afa).not.toContain('penthrox');
    expect(afa).toContain('vitals');

    const emr = ids(blocksForPhase('base', 'emr'));
    expect(emr).toContain('ibuprofen');
    expect(emr).not.toContain('penthrox');

    expect(ids(blocksForPhase('base', 'pcp'))).toEqual(ids(blocksForPhase('base')));
  });
});
