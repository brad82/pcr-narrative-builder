import { describe, expect, it } from 'vitest';
import { BLOCKS, getBlock } from '.';
import { defaultValues, renderBlock } from '../engine/render';
import { searchBlocks } from './tree';

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)/g;
const protocols = BLOCKS.filter((b) => b.id.startsWith('tx-'));

describe('treatment protocols', () => {
  it('has unique block ids', () => {
    const ids = BLOCKS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only uses placeholders for fields the block has', () => {
    for (const b of BLOCKS) {
      const ids = new Set(b.fields.map((f) => f.id));
      for (const t of [...b.narrative, ...b.findings]) {
        for (const [, id] of t.matchAll(PLACEHOLDER)) {
          expect(ids.has(id), `${b.id}: {${id}} in "${t}"`).toBe(true);
        }
      }
    }
  });

  it('renders a sentence for every protocol with default values', () => {
    for (const b of protocols) {
      const out = renderBlock(b, defaultValues(b));
      expect(out.narrative.length, b.id).toBeGreaterThan(0);
      expect(out.narrative[0], b.id).toMatch(/^[A-Z].*\.$/);
    }
  });

  it('writes the shock protocol as one sentence plus Load and Go', () => {
    const def = getBlock('tx-shock')!;
    const out = renderBlock(def, { ...defaultValues(def), time: '10:42' });
    expect(out.narrative[0]).toBe(
      'Treated for shock at 10:42: external bleeding controlled, high-flow oxygen given, kept warm, laid down, handled gently, nothing given by mouth, monitored closely with vital signs and history recorded and patient reassured.',
    );
    expect(out.narrative[1]).toBe('Load and Go declared and EMS activated.');
  });

  it('leaves "if needed" steps unticked', () => {
    const def = getBlock('tx-shock')!;
    expect(defaultValues(def).steps).not.toContain('ventilate');
  });

  it('can be found by common words', () => {
    expect(searchBlocks(BLOCKS, 'epipen').map((b) => b.id)).toEqual(
      expect.arrayContaining(['tx-anaphylaxis', 'epinephrine']),
    );
    expect(searchBlocks(BLOCKS, 'collarbone')[0].id).toBe('tx-clavicle');
  });
});
