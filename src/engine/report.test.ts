import { describe, expect, it } from 'vitest';
import { getBlock } from '../blocks';
import { addBlock, newInstance, newReport, reorderBlock } from './report';
import type { Report } from './types';

const withBlocks = (ids: string[]): Report =>
  ids.reduce((r, id) => addBlock(r, 'scene', newInstance(id, getBlock)), newReport());

const order = (r: Report) => r.scene.map((b) => b.blockId);

describe('reorderBlock', () => {
  const r = withBlocks(['approach', 'primary', 'smr', 'transport']);

  it('moves a block down past several others', () => {
    expect(order(reorderBlock(r, 'scene', 0, 2))).toEqual(['primary', 'smr', 'approach', 'transport']);
  });

  it('moves a block up to the top', () => {
    expect(order(reorderBlock(r, 'scene', 3, 0))).toEqual(['transport', 'approach', 'primary', 'smr']);
  });

  it('leaves the report unchanged for the same or out-of-range positions', () => {
    expect(reorderBlock(r, 'scene', 1, 1)).toBe(r);
    expect(reorderBlock(r, 'scene', 0, 9)).toBe(r);
  });

  it('keeps each block and its values', () => {
    const moved = reorderBlock(r, 'scene', 0, 3);
    expect(moved.scene.map((b) => b.uid).sort()).toEqual(r.scene.map((b) => b.uid).sort());
  });
});
