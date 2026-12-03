import type { Template } from '../engine/types';

export const TEMPLATES: Template[] = [
  {
    id: 'long-bone',
    title: 'Isolated Long Bone Injury',
    description: 'Limb injury, spine cleared, splinted and tobogganed to base.',
    scene: [
      { blockId: 'approach' },
      { blockId: 'primary', values: { skin: ['normal', 'warm', 'dry'] } },
      { blockId: 'smr', values: { decision: 'cleared' } },
      {
        blockId: 'focused',
        values: { signs: ['pain', 'tender', 'swelling'], weight: 'no', csm: 'intact' },
      },
      { blockId: 'stabilization', values: { method: 'vacuum', csmBefore: 'intact', csmAfter: 'intact' } },
      {
        blockId: 'transport',
        values: { method: 'toboggan', position: 'supine', packaging: ['blankets'] },
      },
    ],
    base: [
      { blockId: 'reassessment' },
      { blockId: 'secondary' },
      { blockId: 'vitals' },
      { blockId: 'splinting', values: { splint: 'existing', csmBefore: 'intact', csmAfter: 'intact' } },
      { blockId: 'painRelief', values: { methods: ['immob', 'cold', 'elevation', 'reassure'] } },
      { blockId: 'disposition', values: { rec: 'private', accepted: 'yes', advice: ['worse'] } },
    ],
  },
  {
    id: 'head',
    title: 'Isolated Head Injury',
    description: 'Head strike, spinal assessment, neuro checks and GCS at base.',
    scene: [
      { blockId: 'approach' },
      { blockId: 'primary' },
      { blockId: 'smr' },
      { blockId: 'neuro' },
      { blockId: 'transport', values: { method: 'toboggan', position: 'supine' } },
    ],
    base: [
      { blockId: 'reassessment' },
      { blockId: 'secondary' },
      { blockId: 'neuro', values: { pupils: 'perrl', motor: 'intact' } },
      { blockId: 'gcs' },
      { blockId: 'vitals' },
      {
        blockId: 'disposition',
        values: { rec: 'private', advice: ['head', 'worse', 'drive', 'alone'] },
      },
    ],
  },
];
