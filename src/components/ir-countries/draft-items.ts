interface Identified {
  id?: number;
}

/** Id for an item the backend has not seen yet: negative and unique within its list. */
export function nextDraftId(items: Identified[]): number {
  return Math.min(0, ...items.map(item => item.id)) - 1;
}

/** Replaces the item with the same id, or appends it. */
export function upsertById<T extends Identified>(items: T[], item: T): T[] {
  return items.some(existing => existing.id === item.id) ? items.map(existing => (existing.id === item.id ? item : existing)) : [...items, item];
}

export function removeById<T extends Identified>(items: T[], id: number): T[] {
  return items.filter(item => item.id !== id);
}
