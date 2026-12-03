import { licenceAllows } from '../engine/licence';
import type { BlockDef, Licence, Phase } from '../engine/types';
import * as base from './base';
import * as meds from './medications';
import * as scene from './scene';
import * as env from './treatments/environmental';
import * as medical from './treatments/medical';
import * as msk from './treatments/msk';
import * as other from './treatments/other';
import * as trauma from './treatments/trauma';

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
  // Treatment protocols (CSP Patroller's Manual 2022). Order: each file's ORDER list.
  ...trauma.ORDER,
  ...msk.ORDER,
  ...medical.ORDER,
  ...env.ORDER,
  ...other.ORDER,
  // Medications
  meds.oxygen,
  meds.acetaminophen,
  meds.ibuprofen,
  meds.penthrox,
  meds.entonox,
  meds.asa,
  meds.epinephrine,
  meds.inhaler,
  meds.nitroglycerin,
  meds.glucose,
  meds.naloxone,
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
