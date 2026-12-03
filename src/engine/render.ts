import type {
  BlockDef,
  BlockInstance,
  Field,
  FieldValue,
  GcsValue,
  Option,
  RenderedBlock,
  RenderedReport,
  Report,
  Values,
} from './types';

/** "a" → "a"; "a,b" → "a and b"; "a,b,c" → "a, b and c" */
export function joinList(items: string[]): string {
  const parts = items.filter((s) => s.trim() !== '');
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export function gcsTotal(g: GcsValue | undefined): number | undefined {
  if (!g || g.e == null || g.v == null || g.m == null) return undefined;
  return g.e + g.v + g.m;
}

function optionPhrase(o: Option): string {
  return o.phrase ?? o.label.toLowerCase();
}

/** Text for one placeholder, or '' when the field is empty. */
export function phraseFor(field: Field, value: FieldValue, sub?: string): string {
  switch (field.type) {
    case 'select': {
      const o = field.options.find((x) => x.value === value);
      return o ? optionPhrase(o) : '';
    }
    case 'multiselect': {
      const vals = Array.isArray(value) ? value : [];
      return joinList(
        field.options.filter((o) => vals.includes(o.value)).map(optionPhrase),
      );
    }
    case 'checklist': {
      if (!Array.isArray(value)) return '';
      const missing = field.options.filter((o) => !value.includes(o.value)).map(optionPhrase);
      const count = field.options.length - missing.length;
      return `${field.prefix}${count}${missing.length ? ` (missing ${joinList(missing)})` : ''}`;
    }
    case 'text':
    case 'site':
    case 'time':
      return typeof value === 'string' ? value.trim() : '';
    case 'number':
      if (typeof value !== 'number' || Number.isNaN(value)) return '';
      return field.unit ? `${value}${field.unit}` : String(value);
    case 'confirm':
      return value === true ? field.phrase : '';
    case 'toggle':
      if (value === true) return field.phrase;
      if (value === false) return field.offPhrase ?? '';
      return '';
    case 'gcs': {
      const g = (value ?? {}) as GcsValue;
      if (sub === 'e' || sub === 'v' || sub === 'm') {
        const n = g[sub];
        return n == null ? '' : String(n);
      }
      const t = gcsTotal(g);
      return t == null ? '' : `${t}/15 (E${g.e} V${g.v} M${g.m})`;
    }
  }
}

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)(?:\.([a-z]))?(!)?(?:\|([^}]*))?\}/g;
const GROUP = /\[([^\]]*)\]/g;

/** Tidy spacing and punctuation, capitalise the first letter. */
export function tidySentence(s: string): string {
  let out = s
    .replace(/\s+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/([,;:])(?:\s*[,;])+/g, '$1')
    .replace(/:\s*,/g, ':')
    .replace(/[,;:]\s*\./g, '.')
    .replace(/^[\s,;:]+/, '')
    .trim();
  if (!out) return '';
  out = out[0].toUpperCase() + out.slice(1);
  if (!/[.!?]$/.test(out)) out += '.';
  return out;
}

/**
 * Fill one sentence template.
 *
 * - `{id}`          the field's phrase
 * - `{id|text}`     fallback text when the field is empty
 * - `{id!}`         required: the whole sentence is dropped when empty
 * - `{id.e}`        sub-value (GCS components e / v / m)
 * - `[ ... ]`       optional group: removed when any placeholder inside it is empty
 *
 * The sentence is dropped when it has placeholders and none of them are filled.
 * Start the template with `!` to always keep it (e.g. '!Oxygen administered[ at {flow}].').
 */
export function fillSentence(rawTemplate: string, fields: Field[], values: Values): string {
  const always = rawTemplate.startsWith('!');
  const template = always ? rawTemplate.slice(1) : rawTemplate;
  let total = 0;
  let filled = 0;
  let missingRequired = false;

  /** Text for a placeholder, or null when empty with no fallback. */
  const resolve = (id: string, sub?: string, fallback?: string): string | null => {
    const field = fields.find((f) => f.id === id);
    const text = field ? phraseFor(field, values[id], sub) : '';
    if (text) return text;
    if (fallback !== undefined) return fallback;
    return null;
  };

  // Filled groups are swapped for markers so user text is never re-scanned for placeholders.
  const kept: string[] = [];
  const withGroups = template.replace(GROUP, (_m, inner: string) => {
    let ok = true;
    let groupFilled = 0;
    const r = inner.replace(PLACEHOLDER, (_p, id: string, sub?: string, _req?: string, fb?: string) => {
      total++;
      const t = resolve(id, sub, fb);
      if (t === null) {
        ok = false;
        return '';
      }
      if (t) groupFilled++;
      return t;
    });
    if (!ok) return '';
    filled += groupFilled;
    kept.push(r);
    return `\u0000${kept.length - 1}\u0000`;
  });

  const out = withGroups.replace(
    PLACEHOLDER,
    (_p, id: string, sub?: string, req?: string, fb?: string) => {
      total++;
      const t = resolve(id, sub, fb);
      if (t === null) {
        if (req) missingRequired = true;
        return '';
      }
      if (t) filled++;
      return t;
    },
  );

  if (missingRequired || (!always && total > 0 && filled === 0)) return '';
  return tidySentence(out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => kept[Number(i)]));
}

/** True when every confirm field in the block has been confirmed. */
export function isConfirmed(def: BlockDef, values: Values): boolean {
  return def.fields.every((f) => f.type !== 'confirm' || values[f.id] === true);
}

export function renderBlock(def: BlockDef, values: Values): RenderedBlock {
  if (!isConfirmed(def, values)) return { narrative: [], findings: [] };
  const fill = (ts: string[]) =>
    ts.map((t) => fillSentence(t, def.fields, values)).filter(Boolean);
  return { narrative: fill(def.narrative), findings: fill(def.findings) };
}

/** Values a fresh instance of a block starts with. */
export function defaultValues(def: BlockDef): Values {
  const v: Values = {};
  for (const f of def.fields) {
    if ('default' in f && f.default !== undefined) v[f.id] = f.default;
  }
  return v;
}

function dedupe(xs: string[]): string[] {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = x.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export type BlockLookup = (id: string) => BlockDef | undefined;

function renderPhase(blocks: BlockInstance[], lookup: BlockLookup) {
  const narrative: string[] = [];
  const findings: string[] = [];
  for (const b of blocks) {
    const def = lookup(b.blockId);
    if (!def) continue;
    const r = renderBlock(def, b.values);
    narrative.push(...r.narrative);
    findings.push(...r.findings);
  }
  return { narrative: narrative.join(' '), findings: dedupe(findings) };
}

export function renderReport(
  report: Pick<Report, 'scene' | 'base'>,
  lookup: BlockLookup,
): RenderedReport {
  const scene = renderPhase(report.scene, lookup);
  const base = renderPhase(report.base, lookup);

  const ss: string[] = [];
  if (scene.findings.length) ss.push(`On scene: ${scene.findings.join(' ')}`);
  // Only list base findings not already reported on scene.
  const sceneKeys = new Set(scene.findings.map((f) => f.toLowerCase()));
  const baseNew = base.findings.filter((f) => !sceneKeys.has(f.toLowerCase()));
  if (baseNew.length) ss.push(`At base: ${baseNew.join(' ')}`);

  return { signsSymptoms: ss.join('\n\n'), onScene: scene.narrative, atBase: base.narrative };
}
