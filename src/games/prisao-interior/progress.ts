import { PRISONS, type PrisonId } from "./content";
export const PROGRESS_KEY = "padh-games:prisao-interior:v1";
export type Progress = { version: 1; completed: PrisonId[] };
type StoragePort = Pick<Storage, "getItem" | "setItem">;
export function normalizeProgress(value: unknown): Progress {
  const ids = (value as { version?: unknown; completed?: unknown } | null)?.version === 1
    ? (value as { completed?: unknown }).completed : null;
  const raw = Array.isArray(ids) ? ids : [];
  return { version: 1, completed: PRISONS.map(p => p.id).filter(id => raw.includes(id)) };
}
export function readProgress(storage: StoragePort): Progress {
  try { return normalizeProgress(JSON.parse(storage.getItem(PROGRESS_KEY) || "null")); }
  catch { return normalizeProgress(null); }
}
export function completePrison(progress: Progress, id: PrisonId): Progress {
  return normalizeProgress({version: 1, completed: [...progress.completed, id]});
}
export function writeProgress(storage: StoragePort, progress: Progress): boolean {
  try { storage.setItem(PROGRESS_KEY, JSON.stringify(normalizeProgress(progress))); return true; }
  catch { return false; }
}
