import { inlineSign } from '@/utils/direction';

/** What the arrow keys land on: the editable cells, and the buttons and links of a row. Read-only cells are skipped. */
const STOPS = 'tbody :is(ir-editable-cell, wa-button, button, a[href])';

/** Rows a PageUp or PageDown jumps. */
const PAGE_ROWS = 10;

type Step = 1 | -1;

/** The stop last focused, if any. */
const tabStops = new WeakMap<HTMLTableElement, HTMLElement>();
const observedTables = new WeakSet<HTMLTableElement>();

const pendingTables = new WeakSet<HTMLTableElement>();

const getStops = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>(STOPS));
const getColumn = (stop: HTMLElement) => stop.closest('td').cellIndex;

/** The row that many rows away, not counting those without stops. Short of that many, the last one on the way. */
function walkRows(row: HTMLTableRowElement, distance: number): HTMLTableRowElement {
  let reached = row;
  let next = row;
  let left = Math.abs(distance);
  while (left > 0 && (next = (distance > 0 ? next.nextElementSibling : next.previousElementSibling) as HTMLTableRowElement)) {
    if (!next.querySelector(STOPS)) continue;
    reached = next;
    left--;
  }
  return reached;
}

/** The stop in the same column as another, or in the closest column that has one. */
function getClosestStop(row: HTMLTableRowElement, from: HTMLElement): HTMLElement {
  const column = getColumn(from);
  const distance = (stop: HTMLElement) => Math.abs(getColumn(stop) - column);
  const stops = getStops(row);
  const closest = Math.min(...stops.map(distance));
  const candidates = stops.filter(stop => distance(stop) === closest);
  // A cell may hold several buttons: stay on the same one.
  const position = getStops(from.closest('td')).indexOf(from);
  return candidates[Math.min(position, candidates.length - 1)];
}

/** A key that types a character, rather than being a command. */
export const isPrintable = (event: KeyboardEvent) => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

const setTabIndex = (stop: HTMLElement | undefined, tabindex: '0' | '-1') => {
  if (stop && stop.getAttribute('tabindex') !== tabindex) stop.setAttribute('tabindex', tabindex);
};

/** Rows come and go with the search and the pages: without the stop last focused, Tab goes to the first one. */
function syncTabStops(table: HTMLTableElement) {
  const stops = getStops(table);
  const tabStop = table.contains(tabStops.get(table) ?? null) ? tabStops.get(table) : stops[0];
  stops.forEach(stop => setTabIndex(stop, stop === tabStop ? '0' : '-1'));
}

/** Buttons change the table one by one as they render: going through it once per frame is enough. */
function scheduleSync(table: HTMLTableElement) {
  if (pendingTables.has(table)) return;
  pendingTables.add(table);
  requestAnimationFrame(() => {
    pendingTables.delete(table);
    syncTabStops(table);
  });
}

/** Makes the table a single tab stop, walked with the arrow keys. Safe to call on every render. */
export function observeGrid(table: HTMLTableElement | null) {
  if (!table || observedTables.has(table)) return;
  observedTables.add(table);
  // Buttons render after the table does, each in its own time.
  new MutationObserver(() => scheduleSync(table)).observe(table, { childList: true, subtree: true });
  syncTabStops(table);
}

/** Whatever takes the focus, by click or by key, becomes the tab stop. */
export function handleGridFocus(event: FocusEvent) {
  const stop = (event.target as HTMLElement).closest<HTMLElement>(STOPS);
  const table = event.currentTarget as HTMLTableElement;
  const previous = tabStops.get(table);
  if (!stop || stop === previous) return;
  tabStops.set(table, stop);
  // Without a previous one, the tab stop is still the first of the table.
  if (!previous) return syncTabStops(table);
  setTabIndex(previous, '-1');
  setTabIndex(stop, '0');
}

export function focusStop(stop: HTMLElement) {
  // focus() may scroll further than needed: "nearest" keeps the table still while the cell is in view.
  stop.focus({ preventScroll: true });
  stop.closest('td').scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

export function handleGridKeyDown(event: KeyboardEvent) {
  const stop = (event.target as HTMLElement).closest<HTMLElement>(STOPS);
  // Keys typed in an open cell, or in a header, are not for the grid.
  if (!stop || stop.hasAttribute('data-editing')) return;
  const row = stop.closest('tr');
  const jumpsToEdge = event.ctrlKey || event.metaKey;

  const go = (next: HTMLElement | undefined) => {
    event.preventDefault();
    if (next) focusStop(next);
  };
  const goBeside = (step: number) => {
    const stops = getStops(row);
    go(stops[stops.indexOf(stop) + step]);
  };
  const goBelow = (distance: number) => go(getClosestStop(walkRows(row, distance), stop));

  switch (event.key) {
    // Arrow keys are physical, columns follow the reading direction.
    case 'ArrowRight':
      return goBeside(inlineSign());
    case 'ArrowLeft':
      return goBeside(-inlineSign());
    case 'ArrowDown':
      return goBelow(1);
    case 'ArrowUp':
      return goBelow(-1);
    case 'PageDown':
      return goBelow(PAGE_ROWS);
    case 'PageUp':
      return goBelow(-PAGE_ROWS);
    case 'Home':
      return go(getStops(jumpsToEdge ? walkRows(row, -Infinity) : row)[0]);
    case 'End':
      return go(getStops(jumpsToEdge ? walkRows(row, Infinity) : row).pop());
  }
}

/** Goes from row to row until one has the cell looked for. */
function findCell(cell: HTMLIrEditableCellElement, step: Step, find: (row: HTMLTableRowElement) => HTMLIrEditableCellElement | undefined) {
  let row = cell.closest('tr');
  while (row && (row = (step > 0 ? row.nextElementSibling : row.previousElementSibling) as HTMLTableRowElement)) {
    const found = find(row);
    if (found) return found;
  }
  return undefined;
}

/** The next editable cell down (1) or up (-1) in the same column, if any. */
export function getCellBelow(cell: HTMLIrEditableCellElement, step: Step): HTMLIrEditableCellElement | undefined {
  const column = cell.closest('td')?.cellIndex;
  return findCell(cell, step, row => row.cells[column]?.querySelector('ir-editable-cell') ?? undefined);
}

/** The next (1) or previous (-1) editable cell in reading order, going on to the neighbouring rows. */
export function getCellBeside(cell: HTMLIrEditableCellElement, step: Step): HTMLIrEditableCellElement | undefined {
  const getCells = (row: HTMLTableRowElement) => Array.from(row.querySelectorAll('ir-editable-cell'));
  const row = cell.closest('tr');
  if (!row) return undefined;
  const cells = getCells(row);
  return cells[cells.indexOf(cell) + step] ?? findCell(cell, step, next => getCells(next).at(step > 0 ? 0 : -1));
}
