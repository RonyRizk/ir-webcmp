import { OverflowAdd, OverflowRelease } from '@/decorators/OverflowLock';
import { focusAutofocusField } from '@/utils/autofocus';
import { SlotManager } from '@/utils/slot';
import type WaDialog from '@awesome.me/webawesome/dist/components/dialog/dialog';
import { Component, Element, Event, EventEmitter, Method, Prop, State, Watch, h } from '@stencil/core';

const SLOT_NAMES = ['label', 'header-actions', 'footer'] as const;

@Component({
  tag: 'ir-dialog',
  styleUrl: 'ir-dialog.css',
  shadow: true,
})
export class IrDialog {
  @Element() el: HTMLIrDialogElement;
  /**
   * The dialog's label as displayed in the header.
   * You should always include a relevant label, as it is required for proper accessibility.
   * If you need to display HTML, use the label slot instead.
   */
  @Prop({ reflect: true }) label: string;

  /**
   * Indicates whether or not the dialog is open.
   * Toggle this attribute to show and hide the dialog.
   * It goes back to `false` by itself when the user dismisses the dialog.
   */
  @Prop({ reflect: true, mutable: true }) open: boolean;

  /**
   * Disables the header.
   * This will also remove the default close button.
   */
  @Prop({ reflect: true, attribute: 'without-header' }) withoutHeader: boolean;

  /**
   * When enabled, the dialog will be closed when the user clicks outside of it.
   */
  @Prop({ attribute: 'light-dismiss' }) lightDismiss: boolean = true;

  /**
   * Emitted when the dialog opens.
   */
  @Event({ bubbles: true, composed: true }) irDialogShow: EventEmitter<void>;

  /**
   * Emitted once each time the dialog is requested to close.
   * Calling event.preventDefault() will prevent the dialog from closing.
   * You can inspect event.detail.source to see which element caused the dialog to close.
   * If the source is the dialog element itself, the user has pressed Escape or the dialog has been closed programmatically.
   * Avoid using this unless closing the dialog will result in destructive behavior such as data loss.
   */
  @Event({ bubbles: true, composed: true }) irDialogHide: EventEmitter<{ source: Element }>;

  /**
   * Emitted after the dialog opens and all animations are complete.
   */
  @Event({ bubbles: true, composed: true }) irDialogAfterShow: EventEmitter<void>;

  /**
   * Emitted after the dialog closes and all animations are complete.
   */
  @Event({ bubbles: true, composed: true }) irDialogAfterHide: EventEmitter<void>;

  @State() private slotStateVersion = 0; // Trigger re-renders when slots change

  private slotManager: SlotManager;
  private dialogRef?: WaDialog;
  /** True from the moment `wa-dialog` requests to close until the close animation is over. */
  private isClosing = false;

  // Slots are tracked per connection, so a dialog that is moved in the DOM keeps working.
  connectedCallback() {
    this.slotManager = new SlotManager(this.el, SLOT_NAMES, () => this.slotStateVersion++, { shallow: true });
    this.slotManager.initialize();
    this.slotManager.setupListeners();
    this.slotStateVersion++;
  }

  disconnectedCallback() {
    this.slotManager.destroy();
    this.isClosing = false;
  }

  @Method()
  async openModal() {
    this.open = true;
  }

  @Method()
  async closeModal() {
    this.open = false;
  }

  /**
   * Pushes `open` to the native dialog by hand instead of through JSX. `wa-dialog` changes its own `open`, which a
   * virtual DOM diff cannot see, and setting it to `false` while it is closing makes it request the close again.
   */
  @Watch('open')
  syncOpen() {
    if (this.dialogRef && !this.isClosing) {
      this.dialogRef.open = !!this.open;
    }
  }

  private readonly setDialogRef = (el?: HTMLElement) => {
    this.dialogRef = el as WaDialog;
    this.syncOpen();
  };

  /**
   * Nested Web Awesome components (dropdowns, selects, tooltips) emit their own
   * composed `wa-show`/`wa-hide`, which bubble through the slot into these
   * handlers. Acting on them would close the dialog when a menu closes, so only
   * the dialog's own events count.
   */
  private isOwnEvent(e: Event): boolean {
    return e.target === e.currentTarget;
  }

  private readonly handleWaShow = (e: CustomEvent<void>) => {
    if (this.isOwnEvent(e)) {
      this.emitDialogShow(e);
    }
  };

  private readonly handleWaHide = (e: CustomEvent<{ source: Element }>) => {
    if (this.isOwnEvent(e)) {
      this.emitDialogHide(e);
    }
  };

  private readonly handleWaAfterShow = (e: CustomEvent<void>) => {
    if (this.isOwnEvent(e)) {
      e.stopImmediatePropagation();
      this.irDialogAfterShow.emit();
      focusAutofocusField(this.el, this.dialogRef);
    }
  };

  private readonly handleWaAfterHide = async (e: CustomEvent<void>) => {
    if (!this.isOwnEvent(e)) {
      return;
    }
    e.stopImmediatePropagation();
    this.irDialogAfterHide.emit();
    // Lets wa-dialog settle on closed first, otherwise it would not notice being reopened.
    await this.dialogRef?.updateComplete;
    this.isClosing = false;
    this.syncOpen();
  };

  @OverflowAdd()
  private emitDialogShow(e: CustomEvent<void>) {
    e.stopImmediatePropagation();
    this.irDialogShow.emit();
  }

  @OverflowRelease()
  private emitDialogHide(e: CustomEvent<{ source: Element }>) {
    e.stopImmediatePropagation();
    // A second click on a close button during the animation requests the close again.
    if (this.isClosing) {
      return;
    }
    // Set before emitting, so a listener that turns `open` off does not request the close again either.
    this.isClosing = true;
    if (this.irDialogHide.emit(e.detail).defaultPrevented) {
      e.preventDefault();
      this.isClosing = false;
      this.open = true;
      return;
    }
    this.open = false;
  }

  render() {
    return (
      <wa-dialog
        ref={this.setDialogRef}
        onwa-hide={this.handleWaHide}
        onwa-show={this.handleWaShow}
        onwa-after-hide={this.handleWaAfterHide}
        onwa-after-show={this.handleWaAfterShow}
        label={this.label ?? ''}
        id="dialog-overview"
        style={{ '--width': 'var(--ir-dialog-width,31rem)' }}
        without-header={this.withoutHeader}
        lightDismiss={this.lightDismiss}
        exportparts="dialog, header, header-actions, title, close-button, close-button__base, body, footer"
      >
        {this.slotManager.hasSlot('header-actions') && <slot name="header-actions" slot="header-actions"></slot>}
        {this.slotManager.hasSlot('label') && <slot name="label" slot="label"></slot>}
        <slot></slot>
        {this.slotManager.hasSlot('footer') && <slot name="footer" slot="footer"></slot>}
      </wa-dialog>
    );
  }
}
