import type { VNode } from '@stencil/core';

/** An edit in progress: what `ir-editable-cell` hands to its editor. */
export interface CellEdit {
  /** Name of the field, for the control's accessible name. */
  readonly label: string;
  /** The value the cell had when it opened. */
  readonly value: string;
  /** The value so far, including what was typed over the cell before the control was ready. */
  readonly draft: string;
  /** What was typed over the cell before the control was ready. */
  readonly typed: string;
  /** Where the caret goes: over the whole text, or after it. */
  readonly caret: 'all' | 'end';
  /** Whether the draft was refused by the cell's `validate`. */
  readonly isInvalid: boolean;
  /** Keeps the draft up to date. It is saved when the user leaves the cell. */
  change(value: string): void;
  /** Saves right away and closes the cell, for controls where picking is the whole edit. */
  commit(value: string): void;
  /** Closes the cell without saving. */
  cancel(): void;
}

/**
 * The control a cell turns into. Only one exists at a time, in the open cell, so it can be as rich as needed.
 *
 * The cell already places it, focuses it, saves when the focus leaves, handles Enter, Tab and Escape,
 * and keeps its events from reaching the table and the drawer or dialog around it.
 */
export interface CellEditor<Target extends HTMLElement = HTMLElement> {
  /** Renders a single element: the control. */
  render(cell: CellEdit): VNode;
  /** What takes the focus, if not the control itself. May wait for the control to be ready. */
  getTarget?(control: HTMLElement): Target | undefined | Promise<Target | undefined>;
  /** Puts the focus in the control. Focuses the target by default. */
  start?(target: Target, cell: CellEdit): void;
  /** Whether typing over the cell writes its new value. Otherwise `start` finds the keys in `typed`. */
  isText?: boolean;
  /** Keys the control needs for itself, among Enter, Tab and Escape. */
  keepsKey?(event: KeyboardEvent): boolean;
  /** How a value reads aloud, when it is not the text on screen. */
  getText?(value: string): string;
}
