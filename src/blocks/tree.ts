import type { BlockDef } from '../engine/types';

// Pure helpers for the "Add block" picker. No React: ports to the iPhone app.

export interface Folder {
  name: string;
  folders: Folder[];
  blocks: BlockDef[];
}

/** Nest blocks into folders by their `path`, keeping definition order. */
export function buildTree(blocks: BlockDef[]): Folder {
  const root: Folder = { name: '', folders: [], blocks: [] };
  for (const b of blocks) {
    let node = root;
    for (const name of b.path) {
      let next = node.folders.find((f) => f.name === name);
      if (!next) {
        next = { name, folders: [], blocks: [] };
        node.folders.push(next);
      }
      node = next;
    }
    node.blocks.push(b);
  }
  return root;
}

/** Folder at the given path, or undefined if it doesn't exist. */
export function folderAt(root: Folder, path: string[]): Folder | undefined {
  let node: Folder | undefined = root;
  for (const name of path) {
    node = node?.folders.find((f) => f.name === name);
  }
  return node;
}

/** Number of blocks in a folder and all its sub-folders. */
export function countBlocks(f: Folder): number {
  return f.blocks.length + f.folders.reduce((n, c) => n + countBlocks(c), 0);
}

/**
 * Blocks matching every word of the query (case-insensitive) in title, path or keywords.
 * Ranked: title starts with the query, then title contains it, then other matches.
 */
export function searchBlocks(blocks: BlockDef[], query: string): BlockDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);

  const scored: { b: BlockDef; score: number; i: number }[] = [];
  blocks.forEach((b, i) => {
    const title = b.title.toLowerCase();
    const haystack = [title, ...b.path, ...(b.keywords ?? [])].join(' ').toLowerCase();
    if (!words.every((w) => haystack.includes(w))) return;
    const score = title.startsWith(q) ? 0 : title.includes(q) ? 1 : 2;
    scored.push({ b, score, i });
  });
  return scored.sort((a, z) => a.score - z.score || a.i - z.i).map((s) => s.b);
}
