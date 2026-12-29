import { h } from '@stencil/core';
import type WaSelect from '@awesome.me/webawesome/dist/components/select/select.js';
import type { JSX } from '@/components';
import type { DateChangeEvent } from '@/components/ui/date-picker/ir-date-select/ir-date-select';
import type { CellEditor } from './cell-editor';

/** The cell sets these itself. */
type OwnProps = 'label' | 'value' | 'defaultValue' | 'date';

/** A text field. Takes the props of `ir-input`, such as `inputmode`, `mask` or `maxlength`. */
export const inputEditor = (props: Omit<JSX.IrInput, OwnProps | 'autocorrect'> = {}): CellEditor<HTMLInputElement> => ({
  isText: true,
  render: cell => (
    <ir-input
      part="control"
      exportparts="base:control-base, input:control-input"
      {...props}
      label={cell.label}
      value={cell.value}
      aria-invalid={String(cell.isInvalid)}
      onText-change={(event: CustomEvent<string>) => cell.change(event.detail)}
    ></ir-input>
  ),
  getTarget: (control: HTMLIrInputElement) => control.getNativeInput(),
  start(input, cell) {
    if (cell.typed) {
      input.value = cell.draft;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    }
    input.focus();
    if (cell.typed || cell.caret === 'end') input.setSelectionRange(input.value.length, input.value.length);
    else input.select();
  },
});

export interface EditableCellOption {
  value: string;
  label: string;
}

/** A list that opens with the cell, and saves on picking. Typing over the cell goes to the option that starts with it. */
export const selectEditor = ({ options }: { options: EditableCellOption[] }): CellEditor<HTMLElement> => ({
  getText: value => options.find(option => option.value === value)?.label ?? '',
  // Enter picks the highlighted option.
  keepsKey: event => event.key === 'Enter',
  render: cell => (
    <wa-select
      part="control"
      exportparts="combobox:control-base, display-input:control-input, listbox:control-popup"
      size="s"
      label={cell.label}
      value={cell.value}
      defaultValue={cell.value}
      onchange={event => cell.commit((event.target as HTMLSelectElement).value)}
      onwa-after-hide={() => cell.cancel()}
    >
      {options.map(option => (
        <wa-option part="option" key={option.value} value={option.value}>
          {option.label}
        </wa-option>
      ))}
    </wa-select>
  ),
  getTarget: control => (control as unknown as WaSelect).updateComplete.then(() => control),
  start(control, { typed }) {
    // The select only listens to the keyboard once this event is over.
    const typeIntoList = () => queueMicrotask(() => [...typed].forEach(key => control.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }))));
    if (typed) control.addEventListener('wa-show', typeIntoList, { once: true });
    control.focus();
    (control as unknown as WaSelect).show();
  },
});

/** A calendar that opens with the cell, and saves on picking. The value is a YYYY-MM-DD date. Takes the props of `ir-date-select`. */
export const dateEditor = (props: Omit<JSX.IrDateSelect, OwnProps | 'range' | 'dates' | 'multipleDates' | 'timepicker'> = {}): CellEditor<HTMLElement> => ({
  // Enter and Tab are for the calendar.
  keepsKey: event => event.key !== 'Escape',
  render: cell => (
    <ir-date-select
      part="control"
      exportparts="body:control-popup"
      {...props}
      aria-invalid={String(cell.isInvalid)}
      date={cell.value || null}
      onDateChanged={(event: CustomEvent<DateChangeEvent>) => cell.commit(event.detail.start?.format('YYYY-MM-DD') ?? '')}
    ></ir-date-select>
  ),
  async getTarget(control: HTMLIrDateSelectElement) {
    await control.show();
    return control.shadowRoot.querySelector<HTMLElement>('[role="combobox"]');
  },
});
