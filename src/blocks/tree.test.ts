import { describe, expect, it } from 'vitest';
import { BLOCKS, blocksForPhase } from '.';
import { buildTree, countBlocks, folderAt, searchBlocks } from './tree';

const titles = (bs: { title: string }[]) => bs.map((b) => b.title);

describe('buildTree', () => {
  const root = buildTree(BLOCKS);

  it('puts top-level folders in definition order', () => {
    expect(root.folders.map((f) => f.name)).toEqual([
      'Scene',
      'Assessments',
      'Calculators',
      'Standard Treatments',
      'Medications',
      'Disposition',
      'Other',
    ]);
  });

  it('nests sub-folders', () => {
    const msk = folderAt(root, ['Standard Treatments', 'Musculoskeletal']);
    expect(titles(msk!.blocks)).toEqual([
      'Injury Stabilization',
      'Standard Treatment: Splinting',
      'Limb Fracture (general)',
      'Dislocation',
      'Sprain, Strain or Contusion (RICE)',
      'Repetitive Strain Injury',
    ]);
    expect(titles(folderAt(msk!, ['Splinting by Site'])!.blocks)).toContain('Femur');
    expect(folderAt(root, ['Nope'])).toBeUndefined();
  });

  it('counts every block', () => {
    expect(countBlocks(root)).toBe(BLOCKS.length);
  });
});

describe('medications', () => {
  it('has a Medications folder with all eleven', () => {
    expect(titles(folderAt(buildTree(BLOCKS), ['Medications'])!.blocks)).toEqual([
      'Oxygen',
      'Acetaminophen',
      'Ibuprofen',
      'Penthrox',
      'Entonox',
      'ASA (Aspirin)',
      'Epinephrine Auto-Injector (assist)',
      'Inhaler (assist)',
      'Nitroglycerin (assist)',
      'Oral Glucose',
      'Naloxone',
    ]);
  });

  it('finds medications by brand and generic names', () => {
    expect(titles(searchBlocks(BLOCKS, 'tylenol'))).toEqual(['Acetaminophen']);
    expect(titles(searchBlocks(BLOCKS, 'methoxyflurane'))).toEqual(['Penthrox']);
    expect(titles(searchBlocks(BLOCKS, 'nitrous'))).toEqual(['Entonox']);
  });
});

describe('searchBlocks', () => {
  it('matches keywords', () => {
    expect(titles(searchBlocks(BLOCKS, 'glasgow'))).toEqual(['GCS']);
    expect(titles(searchBlocks(BLOCKS, 'frac'))).toContain('Standard Treatment: Splinting');
  });

  it('needs every word to match', () => {
    expect(titles(searchBlocks(BLOCKS, 'pain relief'))).toEqual(['Standard Treatment: Pain Relief']);
  });

  it('ranks title matches first', () => {
    expect(searchBlocks(BLOCKS, 'gcs')[0].title).toBe('GCS');
  });

  it('returns nothing for an empty query', () => {
    expect(searchBlocks(BLOCKS, '  ')).toEqual([]);
  });
});

describe('phase filter', () => {
  it('keeps scene-only blocks out of At Base', () => {
    const base = titles(blocksForPhase('base'));
    expect(base).not.toContain('Approach');
    expect(base).toContain('GCS');
  });
});
