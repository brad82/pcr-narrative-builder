import { defaultValues, type BlockLookup } from './render';
import type { BlockInstance, Phase, Report, Template, Values } from './types';

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export function newInstance(blockId: string, lookup: BlockLookup, values?: Values): BlockInstance {
  const def = lookup(blockId);
  return {
    uid: uid(),
    blockId,
    values: { ...(def ? defaultValues(def) : {}), ...values },
  };
}

export function newReport(): Report {
  const now = Date.now();
  return { id: uid(), createdAt: now, updatedAt: now, scene: [], base: [] };
}

export function reportFromTemplate(t: Template, lookup: BlockLookup): Report {
  return {
    ...newReport(),
    label: t.title,
    scene: t.scene.map((b) => newInstance(b.blockId, lookup, b.values)),
    base: t.base.map((b) => newInstance(b.blockId, lookup, b.values)),
  };
}

// Immutable list operations for one phase.

export function addBlock(r: Report, phase: Phase, inst: BlockInstance): Report {
  return { ...r, [phase]: [...r[phase], inst] };
}

export function removeBlock(r: Report, phase: Phase, uidToRemove: string): Report {
  return { ...r, [phase]: r[phase].filter((b) => b.uid !== uidToRemove) };
}

export function moveBlock(r: Report, phase: Phase, index: number, delta: -1 | 1): Report {
  const list = [...r[phase]];
  const to = index + delta;
  if (to < 0 || to >= list.length) return r;
  [list[index], list[to]] = [list[to], list[index]];
  return { ...r, [phase]: list };
}

/** Move a block from one position to another (drag and drop). */
export function reorderBlock(r: Report, phase: Phase, from: number, to: number): Report {
  const list = [...r[phase]];
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return r;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
  return { ...r, [phase]: list };
}

/** Copy a block below itself. Confirmations are cleared so the copy must be confirmed again. */
export function duplicateBlock(r: Report, phase: Phase, index: number, lookup: BlockLookup): Report {
  const list = [...r[phase]];
  const src = list[index];
  const values = structuredClone(src.values);
  for (const f of lookup(src.blockId)?.fields ?? []) {
    if (f.type === 'confirm') delete values[f.id];
  }
  list.splice(index + 1, 0, { ...src, uid: uid(), values });
  return { ...r, [phase]: list };
}

export function setValues(r: Report, phase: Phase, uidToSet: string, values: Values): Report {
  return {
    ...r,
    [phase]: r[phase].map((b) => (b.uid === uidToSet ? { ...b, values } : b)),
  };
}
