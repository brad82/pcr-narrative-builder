import { describe, expect, it } from 'vitest';
import { BODY_REGIONS, regionsFromText, siteText } from './bodyMap';

describe('siteText', () => {
  it('names one region with its side', () => {
    expect(siteText(['forearm-l'])).toBe('left forearm');
    expect(siteText(['face'])).toBe('face');
  });

  it('lists several regions head to toe', () => {
    expect(siteText(['foot-r', 'face', 'hand-l'])).toBe('face, left hand and right foot');
  });

  it('collapses left + right to "both"', () => {
    expect(siteText(['face', 'foot-l', 'foot-r'])).toBe('face and both feet');
    expect(siteText(['lower-leg-l', 'lower-leg-r'])).toBe('both lower legs');
  });

  it('is empty with nothing picked', () => {
    expect(siteText([])).toBe('');
  });
});

describe('regionsFromText', () => {
  it('round-trips siteText', () => {
    const picks = ['face', 'upper-back', 'hand-l', 'foot-l', 'foot-r'];
    expect(regionsFromText(siteText(picks)).sort()).toEqual([...picks].sort());
  });

  it('round-trips every single region', () => {
    for (const r of BODY_REGIONS) expect(regionsFromText(siteText([r.id]))).toEqual([r.id]);
  });

  it('ignores typed text it does not know', () => {
    expect(regionsFromText('left distal forearm')).toEqual([]);
    expect(regionsFromText('Left hand and something')).toEqual(['hand-l']);
  });
});
