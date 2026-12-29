# ir-editable-cell

A table cell that turns into a control once clicked or typed over. The cell handles opening, saving, cancelling, focus and the keyboard. The control is an `editor` you plug in, and only exists while its cell is open.

```tsx
import { dateEditor, inputEditor, selectEditor } from '@/components/ui/ir-editable-cell/editors';

<ir-editable-cell label="Name" value={room.name} validate={name => name !== ''} onCellCommit={e => rename(room, e.detail)}>
  {room.name}
</ir-editable-cell>

<ir-editable-cell editor={inputEditor({ mask: 'price' })} ...>
<ir-editable-cell editor={selectEditor({ options: [{ value: 'usd', label: 'USD' }] })} ...>
<ir-editable-cell editor={dateEditor({ minDate: '2026-01-01' })} ...>
```

The default slot is what the closed cell shows: text, tags, an icon. For a read-only cell, render the content without `ir-editable-cell`.

## Your own editor

Only `render` is needed. Call `cell.change(value)` as the user edits, or `cell.commit(value)` when picking is the whole edit. `cell-editor.ts` documents the rest.

```tsx
const rangeEditor: CellEditor = {
  render: cell => <input type="range" aria-label={cell.label} value={cell.value} onInput={e => cell.change((e.target as HTMLInputElement).value)} />,
};
```

## Arrow keys

Give the table the three handlers of `grid-navigation.ts`, and it becomes a single tab stop walked with the arrow keys:

```tsx
<table role="grid" ref={observeGrid} onFocusin={handleGridFocus} onKeyDown={handleGridKeyDown}>
```

## Styling

The cell is in the shadow DOM. Style it from outside through its parts:

| Part            | What it is                          |
| --------------- | ----------------------------------- |
| `display`       | The closed cell                     |
| `editor`        | The box around the control          |
| `control`       | The control itself                  |
| `control-base`  | The frame of a text field or a list |
| `control-input` | The text in a text field or a list  |
| `control-popup` | What a list or a calendar opens     |
| `option`        | An option of a list                 |

```css
ir-editable-cell::part(display):hover {
  background: var(--wa-color-neutral-fill-quiet);
}
ir-editable-cell::part(control-base) {
  border-radius: 0;
}
```

And by its state, alone or together with a part:

| State             | When                                    |
| ----------------- | --------------------------------------- |
| `:state(editing)` | The cell is open                        |
| `:state(invalid)` | The cell holds a value that was refused |
| `:state(blank)`   | The cell has no value                   |

```css
ir-editable-cell:state(editing) {
  z-index: 2;
}
ir-editable-cell:state(invalid)::part(control-base) {
  border-width: 2px;
}
ir-editable-cell:state(blank)::part(display) {
  background: var(--wa-color-warning-fill-quiet);
}
```

In your own editor, set `part` on the control, and `exportparts` to expose what is inside it.

Three variables adjust the size: `--cell-padding-block`, `--cell-padding-inline` and `--cell-editor-min-width`.

## In large tables

- Give rows a `key`, so an open cell stays with its row.
- Build an editor once per column rather than once per cell when its options are long.

<!-- Auto Generated Below -->


## Overview

A table cell that turns into a control once clicked: a text field, a list, a calendar, or your own `editor`.
Enter, F2, Space, or simply typing over it, open it too, as in a spreadsheet.

Leaving the cell commits. Enter also opens the cell below, Tab the next one, and Shift goes the other way.
Escape drops the edit. `grid-navigation.ts` adds the arrow keys to a table.

## Properties

| Property             | Attribute | Description                                                                                                              | Type                         | Default       |
| -------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------- | ------------- |
| `editor`             | --        | The control the cell turns into: `inputEditor()`, `selectEditor()`, `dateEditor()` or your own. A text field by default. | `CellEditor<HTMLElement>`    | `TEXT_EDITOR` |
| `label` _(required)_ | `label`   | Name of the field, usually the column header.                                                                            | `string`                     | `undefined`   |
| `validate`           | --        | Whether a value can be committed. One that cannot stays open and is marked invalid.                                      | `(value: string) => boolean` | `undefined`   |
| `value`              | `value`   | The value to edit, as text.                                                                                              | `string`                     | `''`          |


## Events

| Event        | Description                                               | Type                  |
| ------------ | --------------------------------------------------------- | --------------------- |
| `cellCommit` | The new value, trimmed. Not emitted when nothing changed. | `CustomEvent<string>` |


## Methods

### `edit() => Promise<void>`

Opens the cell, or returns to it if its value was refused.

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                             |
| ---- | --------------------------------------- |
|      | What the cell shows while it is closed. |


## Shadow Parts

| Part              | Description                          |
| ----------------- | ------------------------------------ |
| `"control"`       | The control itself.                  |
| `"control-base"`  | The frame of a text field or a list. |
| `"control-input"` | The text in a text field or a list.  |
| `"control-popup"` | What a list or a calendar opens.     |
| `"display"`       | The closed cell.                     |
| `"editor"`        | The box around the control.          |
| `"option"`        | An option of a list.                 |


## Dependencies

### Used by

 - [ir-city-pois-table](../../ir-countries/ir-country-editor-drawer/ir-city-editor-drawer/ir-city-pois-table)
 - [ir-countries-table](../../ir-countries/ir-countries-table)
 - [ir-country-cities-table](../../ir-countries/ir-country-editor-drawer/ir-country-cities-table)
 - [ir-country-marketplaces-table](../../ir-countries/ir-country-editor-drawer/ir-country-marketplaces-table)

### Depends on

- [ir-input](../ir-input)
- [ir-date-select](../date-picker/ir-date-select)

### Graph
```mermaid
graph TD;
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-city-pois-table --> ir-editable-cell
  ir-countries-table --> ir-editable-cell
  ir-country-cities-table --> ir-editable-cell
  ir-country-marketplaces-table --> ir-editable-cell
  style ir-editable-cell fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
