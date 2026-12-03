import { createStore, del, entries, get, set, clear } from 'idb-keyval';
import { isLicence } from '../engine/licence';
import type { Licence, Report } from '../engine/types';

// All data stays on this device (IndexedDB). Nothing is sent anywhere.

const store = createStore('pcr-builder', 'reports');
const CURRENT_KEY = 'pcr-builder:current';

export async function saveReport(r: Report): Promise<void> {
  await set(r.id, r, store);
  localStorage.setItem(CURRENT_KEY, r.id);
}

export async function loadReport(id: string): Promise<Report | undefined> {
  return get<Report>(id, store);
}

export async function loadCurrent(): Promise<Report | undefined> {
  const id = localStorage.getItem(CURRENT_KEY);
  return id ? loadReport(id) : undefined;
}

export async function listReports(): Promise<Report[]> {
  const all = await entries<string, Report>(store);
  return all.map(([, r]) => r).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteReport(id: string): Promise<void> {
  await del(id, store);
  if (localStorage.getItem(CURRENT_KEY) === id) localStorage.removeItem(CURRENT_KEY);
}

export async function deleteAllReports(): Promise<void> {
  await clear(store);
  localStorage.removeItem(CURRENT_KEY);
}

// Licence is a device setting, not part of a report.
const LICENCE_KEY = 'pcr-builder:licence';

/** undefined until the user has picked one (first launch). */
export function loadLicence(): Licence | undefined {
  const v = localStorage.getItem(LICENCE_KEY);
  return isLicence(v) ? v : undefined;
}

export function saveLicence(l: Licence): void {
  localStorage.setItem(LICENCE_KEY, l);
}
