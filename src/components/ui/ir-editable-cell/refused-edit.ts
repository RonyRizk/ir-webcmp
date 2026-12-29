import type WaTabGroup from '@awesome.me/webawesome/dist/components/tab-group/tab-group.js';

/** Set by `ir-editable-cell` on itself while it holds a value that cannot be committed. */
export const REFUSED_EDIT = 'data-refused-edit';

/**
 * Takes the user back to a table cell whose text was refused, in another tab if need be.
 * Returns whether there was one: saving would then drop the text without a word.
 */
export function returnToRefusedEdit(container: HTMLElement): boolean {
  const cell = container.querySelector<HTMLIrEditableCellElement>(`ir-editable-cell[${REFUSED_EDIT}]`);
  if (!cell) return false;
  const panel = cell.closest('wa-tab-panel');
  if (panel) (panel.closest('wa-tab-group') as unknown as WaTabGroup).active = panel.getAttribute('name');
  // The panel only becomes visible, and so focusable, once the tab group has rendered.
  requestAnimationFrame(() => requestAnimationFrame(() => cell.edit()));
  return true;
}
