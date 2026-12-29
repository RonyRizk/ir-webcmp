import { AttachInternals, Component, Element, Event, EventEmitter, Method, Prop, State, h } from '@stencil/core';
import type { CellEdit, CellEditor } from './cell-editor';
import { inputEditor } from './editors';
import { focusStop, getCellBelow, getCellBeside, isPrintable } from './grid-navigation';
import { REFUSED_EDIT } from './refused-edit';

const TEXT_EDITOR = inputEditor();

/** Events of the controls that a table, drawer or dialog around the cell would take for its own. */
const PRIVATE_EVENTS = ['input', 'change', 'text-change', 'input-blur', 'wa-show', 'wa-after-show', 'wa-hide', 'wa-after-hide', 'wa-clear', 'dateChanged'];

/**
 * A table cell that turns into a control once clicked: a text field, a list, a calendar, or your own `editor`.
 * Enter, F2, Space, or simply typing over it, open it too, as in a spreadsheet.
 *
 * Leaving the cell commits. Enter also opens the cell below, Tab the next one, and Shift goes the other way.
 * Escape drops the edit. `grid-navigation.ts` adds the arrow keys to a table.
 *
 * @slot - What the cell shows while it is closed.
 * @part display - The closed cell.
 * @part editor - The box around the control.
 * @part control - The control itself.
 * @part control-base - The frame of a text field or a list.
 * @part control-input - The text in a text field or a list.
 * @part control-popup - What a list or a calendar opens.
 * @part option - An option of a list.
 *
 * @cssstate editing - The cell is open.
 * @cssstate invalid - The cell holds a value that was refused.
 * @cssstate blank - The cell has no value.
 */
@Component({
  tag: 'ir-editable-cell',
  styleUrl: 'ir-editable-cell.css',
  // Focusing the cell focuses the button or the control inside it.
  shadow: { delegatesFocus: true },
})
export class IrEditableCell implements CellEdit, EventListenerObject {
  @Element() el: HTMLIrEditableCellElement;

  @AttachInternals() internals: ElementInternals;

  /** Name of the field, usually the column header. */
  @Prop() label!: string;
  /** The value to edit, as text. */
  @Prop() value: string = '';
  /** The control the cell turns into: `inputEditor()`, `selectEditor()`, `dateEditor()` or your own. A text field by default. */
  @Prop() editor: CellEditor = TEXT_EDITOR;
  /** Whether a value can be committed. One that cannot stays open and is marked invalid. */
  @Prop() validate?: (value: string) => boolean;

  @State() isEditing: boolean = false;
  @State() isInvalid: boolean = false;
  /** Until the control has the focus, the cell keeps it, along with what is typed. */
  @State() isEditorFocused: boolean = false;

  /** The new value, trimmed. Not emitted when nothing changed. */
  @Event({ bubbles: false }) cellCommit: EventEmitter<string>;

  draft: string = '';
  typed: string = '';
  caret: 'all' | 'end' = 'all';

  private displayRef: HTMLButtonElement;
  private editorRef: HTMLElement;
  /** What takes focus after the next render. */
  private pendingFocus: 'editor' | 'display' | null = null;

  /** Opens the cell, or returns to it if its value was refused. */
  @Method()
  async edit(): Promise<void> {
    if (this.isEditing) this.focusEditor();
    else this.open('all');
  }

  /** Tables hand over a new `validate` and `editor` on every render. A closed cell shows neither. */
  componentShouldUpdate(next: unknown, previous: unknown, prop: string) {
    if (prop === 'validate') return false;
    if (prop === 'editor' && !this.isEditing) return this.getText(next as CellEditor) !== this.getText(previous as CellEditor);
    return true;
  }

  componentDidRender() {
    this.setState('editing', this.isEditing);
    this.setState('invalid', this.isInvalid);
    this.setState('blank', !this.value);

    const target = this.pendingFocus;
    this.pendingFocus = null;
    if (target === 'display') this.displayRef.focus();
    if (target === 'editor') this.focusEditor();
  }

  change(value: string) {
    this.draft = value;
    this.setInvalid(false);
  }

  commit(value: string) {
    this.draft = value;
    this.save(true);
  }

  cancel() {
    // When a click elsewhere closed the control, the focus belongs there now.
    if (this.isEditing) this.close(this.el.matches(':focus-within'));
  }

  /** Listens around the open control. */
  handleEvent(event: Event) {
    switch (event.type) {
      case 'keydown':
        if (!this.editor.keepsKey?.(event as KeyboardEvent)) this.handleEditKey(event as KeyboardEvent);
        return;
      case 'focusout':
        if (!this.editorRef.contains((event as FocusEvent).relatedTarget as Node)) this.save(false);
        return;
      default:
        event.stopPropagation();
    }
  }

  private listenAround(editorRef: HTMLElement | null) {
    if (!editorRef || editorRef === this.editorRef) return;
    this.editorRef = editorRef;
    // Captured on the way in: some controls keep the keys pressed in them to themselves.
    editorRef.addEventListener('keydown', this, { capture: true });
    editorRef.addEventListener('focusout', this);
    PRIVATE_EVENTS.forEach(type => editorRef.addEventListener(type, this));
  }

  private async focusEditor() {
    const { editor } = this;
    const control = this.editorRef.firstElementChild as HTMLElement;
    const target = editor.getTarget ? await editor.getTarget(control) : control;
    // A fast Tab may have moved on already.
    if (!target || !this.isEditing || !control.isConnected) return;
    if (editor.start) editor.start(target, this);
    else target.focus();
    this.typed = '';
    this.isEditorFocused = true;
  }

  private getText({ getText }: CellEditor) {
    return getText ? getText(this.value) : this.value;
  }

  /** For styling only: a no-op where custom states are not supported. */
  private setState(name: 'editing' | 'invalid' | 'blank', isOn: boolean) {
    const states = this.internals?.states as unknown as Set<string> | undefined;
    if (isOn) states?.add(name);
    else states?.delete(name);
  }

  private setInvalid(isInvalid: boolean) {
    this.isInvalid = isInvalid;
    // Not left to the render: the click on Save that blurred the cell asks for it before that.
    this.el.toggleAttribute(REFUSED_EDIT, isInvalid);
  }

  private setEditing(isEditing: boolean) {
    this.isEditing = isEditing;
    // For the grid, which leaves the keys of an open cell alone.
    this.el.toggleAttribute('data-editing', isEditing);
    this.setInvalid(false);
  }

  private open(caret: 'all' | 'end') {
    if (this.isEditing) return;
    this.draft = this.value ?? '';
    this.typed = '';
    this.caret = caret;
    this.pendingFocus = 'editor';
    this.isEditorFocused = false;
    this.setEditing(true);
  }

  private close(returnFocus: boolean) {
    this.setEditing(false);
    this.pendingFocus = returnFocus ? 'display' : null;
  }

  /** Closes the cell, committing what changed. Returns false when the value is refused: the cell then stays open. */
  private save(returnFocus: boolean): boolean {
    // Closing removes the control, which blurs it: that must not commit a second time.
    if (!this.isEditing) return true;
    const value = this.draft.trim();
    const isChanged = value !== (this.value ?? '');
    if (isChanged && this.validate && !this.validate(value)) {
      this.setInvalid(true);
      return false;
    }
    this.close(returnFocus);
    if (isChanged) this.cellCommit.emit(value);
    return true;
  }

  /** Commits, then opens the next cell. Past either end of the table, the focus stays on this one. */
  private saveAndMove(next: HTMLIrEditableCellElement | undefined) {
    if (!this.save(!next) || !next) return;
    // Focused right away, so the keys typed before its control is ready are not lost.
    focusStop(next);
    next.edit();
  }

  /** Handles the keys that end an edit. Returns whether this was one of them. */
  private handleEditKey(event: KeyboardEvent): boolean {
    // Enter also accepts the word suggested by an input method, such as Japanese.
    if (!['Enter', 'Tab', 'Escape'].includes(event.key) || event.isComposing) return false;
    // Outside a table, Tab simply goes on to the next field, and leaving commits.
    if (event.key === 'Tab' && !this.el.closest('table')) return false;
    event.preventDefault();
    // Escape would also close the drawer around the table.
    event.stopPropagation();
    const step = event.shiftKey ? -1 : 1;
    if (event.key === 'Escape') this.close(true);
    else this.saveAndMove(event.key === 'Tab' ? getCellBeside(this.el, step) : getCellBelow(this.el, step));
    return true;
  }

  /** A character typed over the cell. The first one replaces the text, as it would with the text selected. */
  private type(character: string) {
    this.typed += character;
    if (this.editor.isText) this.draft = this.caret === 'all' ? this.typed : this.value + this.typed;
  }

  private handleDisplayKeyDown(event: KeyboardEvent) {
    if (this.isEditing) {
      // The control is not ready yet, but these keys are meant for it.
      event.stopPropagation();
      if (this.editor.keepsKey?.(event)) event.preventDefault();
      else if (!this.handleEditKey(event) && isPrintable(event)) {
        event.preventDefault();
        this.type(event.key);
      }
      return;
    }
    if (['Enter', 'F2', ' '].includes(event.key)) {
      event.preventDefault();
      this.open('all');
    } else if (isPrintable(event)) {
      event.preventDefault();
      this.open('all');
      this.type(event.key);
    }
  }

  render() {
    return [
      <button
        type="button"
        part="display"
        class={{
          'display': true,
          'display--text': this.editor.isText,
          'display--covered': this.isEditing && this.isEditorFocused,
        }}
        aria-label={`${this.label}: ${this.getText(this.editor) ?? ''}`}
        ref={el => (this.displayRef = el)}
        onClick={() => this.open('end')}
        onKeyDown={event => this.handleDisplayKeyDown(event)}
      >
        <slot></slot>
      </button>,
      this.isEditing && (
        // Focusable by click: otherwise clicking a plain part of the control, like a day in a calendar, would count as leaving it.
        <div part="editor" class="editor" tabindex="-1" ref={el => this.listenAround(el)}>
          {this.editor.render(this)}
        </div>
      ),
    ];
  }
}
