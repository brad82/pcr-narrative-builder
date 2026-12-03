import { licenceAllows } from '../engine/licence';
import type { BlockDef, Licence, Phase } from '../engine/types';
import * as base from './base';
import * as meds from './medications';
import * as scene from './scene';

// Order here is the order in the "Add block" picker.
export const BLOCKS: BlockDef[] = [
  // Scene
  scene.approach,
  scene.transport,
  // Assessments
  scene.primary,
  base.secondary,
  base.reassessment,
  scene.rapidTrauma,
  base.neuro,
  scene.smr,
  scene.focused,
  base.csm,
  base.vitals,
  // Calculators
  base.gcs,
  // Standard Treatments
  scene.stabilization,
  base.splinting,
  base.painRelief,
  // Medications
  meds.oxygen,
  meds.acetaminophen,
  meds.ibuprofen,
  meds.penthrox,
  meds.entonox,
  // Disposition, Other
  base.disposition,
  base.note,
];

const byId = new Map(BLOCKS.map((b) => [b.id, b]));

export const getBlock = (id: string) => byId.get(id);

/** Blocks for a phase. With a licence, only blocks that licence may use. */
export const blocksForPhase = (phase: Phase, licence?: Licence) =>
  BLOCKS.filter(
    (b) => (b.phase === phase || b.phase === 'any') && (!licence || licenceAllows(licence, b.licence)),
  );
