// Pure data types. No React imports: this folder must port to the iPhone app as-is.

export type Phase = 'scene' | 'base';

/** Practitioner licence, lowest to highest. Each tier can use every block of the tiers below it. */
export type Licence = 'afa' | 'emr' | 'pcp';
export type BlockPhase = Phase | 'any';

export interface Option {
  value: string;
  /** Shown on the button. */
  label: string;
  /** Inserted into the narrative. Defaults to label (lower-cased) when omitted. */
  phrase?: string;
}

interface FieldBase {
  id: string;
  label: string;
  /** Short help text under the field. */
  hint?: string;
}

export type Field =
  | (FieldBase & { type: 'select'; options: Option[]; default?: string })
  | (FieldBase & { type: 'multiselect'; options: Option[]; default?: string[] })
  | (FieldBase & { type: 'text'; multiline?: boolean; default?: string })
  /**
   * Injury site picked on a body map, then editable as text. Value is the text, e.g. "left forearm".
   * `multiple` lets the user pick several areas ("face and both feet").
   */
  | (FieldBase & { type: 'site'; multiple?: boolean; default?: string })
  /** `scale` shows one button per whole number from min to max instead of a text box. */
  | (FieldBase & {
      type: 'number';
      unit?: string;
      scale?: { min: number; max: number };
      default?: number;
    })
  | (FieldBase & { type: 'time'; default?: string })
  /**
   * Tick list summarised as a count, e.g. orientation: "AOx3 (missing Person)".
   * Value is the ticked option values. [] means none ticked (count 0); undefined means not assessed.
   */
  | (FieldBase & {
      type: 'checklist';
      options: Option[];
      /** Text before the count, e.g. "AOx". */
      prefix: string;
      default?: string[];
    })
  /** Toggle. `phrase` is inserted when on; `offPhrase` when off (optional). */
  | (FieldBase & { type: 'toggle'; phrase: string; offPhrase?: string; default?: boolean })
  /**
   * Safety confirmation, e.g. "no contraindications met". Value is true once confirmed.
   * Until every confirm field in a block is true, the block adds nothing to the narrative,
   * and the picker asks for confirmation before adding the block.
   */
  | (FieldBase & {
      type: 'confirm';
      /** Heading above the list, e.g. "Contraindications to Ibuprofen". */
      prompt: string;
      items: string[];
      /** Button text, e.g. "Confirm: none met". */
      button: string;
      /** Inserted into the narrative once confirmed. */
      phrase: string;
    })
  /** Glasgow Coma Scale: value is { e, v, m }. Placeholders: {id}, {id.e}, {id.v}, {id.m}. */
  | (FieldBase & { type: 'gcs' });

export type FieldType = Field['type'];

export interface GcsValue {
  e?: number;
  v?: number;
  m?: number;
}

export type FieldValue = string | string[] | number | boolean | GcsValue | undefined;
export type Values = Record<string, FieldValue>;

export interface BlockDef {
  id: string;
  title: string;
  phase: BlockPhase;
  /** Folders above this block in the "Add block" picker, e.g. ['Standard Treatments', 'Musculoskeletal']. */
  path: string[];
  /** Extra search words, e.g. synonyms and abbreviations. */
  keywords?: string[];
  /** Lowest licence allowed to add this block. Omitted means every licence. */
  licence?: Licence;
  fields: Field[];
  /**
   * Sentences for the On Scene / At Base box.
   * `{fieldId}` is replaced by the field's phrase. `{fieldId|fallback}` uses fallback when empty.
   * A sentence is dropped when every placeholder in it is empty (and has no fallback).
   */
  narrative: string[];
  /** Sentences for the Signs/Symptoms box. Same rules as narrative. */
  findings: string[];
}

export interface BlockInstance {
  uid: string;
  blockId: string;
  values: Values;
}

export interface Report {
  id: string;
  createdAt: number;
  updatedAt: number;
  label?: string;
  scene: BlockInstance[];
  base: BlockInstance[];
  /** Manual edits to the generated text. When set, they replace the generated output. */
  overrides?: Partial<RenderedReport>;
}

export interface RenderedBlock {
  narrative: string[];
  findings: string[];
}

export interface RenderedReport {
  signsSymptoms: string;
  onScene: string;
  atBase: string;
}

export interface Template {
  id: string;
  title: string;
  description: string;
  scene: { blockId: string; values?: Values }[];
  base: { blockId: string; values?: Values }[];
}
