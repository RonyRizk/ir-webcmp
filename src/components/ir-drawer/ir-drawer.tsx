import { OverflowAdd, OverflowRelease } from '@/decorators/OverflowLock';
import { focusAutofocusField } from '@/utils/autofocus';
import { SlotManager } from '@/utils/slot';
import type WaDrawer from '@awesome.me/webawesome/dist/components/drawer/drawer';
import { Component, Element, Event, EventEmitter, h, Prop, State, Watch } from '@stencil/core';

export type NativeDrawer = WaDrawer;

const SLOT_NAMES = ['label', 'header-actions', 'footer'] as const;

@Component({
  tag: 'ir-drawer',
  styleUrl: 'ir-drawer.css',
  shadow: true,
})
export class IrDrawer {
  @Element() el: HTMLIrDrawerElement;

  /**
   * Indicates whether or not the drawer is open. Toggle this attribute to show and hide the drawer.
   * It goes back to `false` by itself when the user dismisses the drawer.
   */
  @Prop({ reflect: true, mutable: true }) open: boolean;
  /**
   * The drawer's label as displayed in the header. You should always include a relevant label, as it is required for
   * proper accessibility. If you need to display HTML, use the `label` slot instead.
   */
  @Prop({ reflect: true }) label: NativeDrawer['label'];
  /** The direction from which the drawer will open. */
  @Prop({ reflect: true }) placement: NativeDrawer['placement'] = 'end';
  /** Disables the header. This will also remove the default close button. */
  @Prop({ reflect: true }) withoutHeader: boolean;
  /** When enabled, the drawer will be closed when the user clicks outside of it. */
  @Prop({ reflect: true }) lightDismiss: boolean = true;

  @State() private slotStateVersion = 0; // Trigger re-renders when slots change

  /** Emitted when the drawer opens. */
  @Event() drawerShow: EventEmitter<void>;
  /** Emitted once each time the drawer is requesting to close. Calling event.preventDefault() will prevent the drawer from closing. You can inspect event.detail.source to see which element caused the drawer to close. If the source is the drawer element itself, the user has pressed Escape or the drawer has been closed programmatically. Avoid using this unless closing the drawer will result in destructive behavior such as data loss. */
  @Event() drawerHide: EventEmitter<{ source: Element }>;

  private slotManager: SlotManager;
  private drawerRef?: NativeDrawer;
  /** True from the moment `wa-drawer` requests to close until the close animation is over. */
  private isClosing = false;

  // Slots are tracked per connection, so a drawer that is moved in the DOM keeps working.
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

  /**
   * Pushes `open` to the native drawer by hand instead of through JSX. `wa-drawer` changes its own `open`, which a
   * virtual DOM diff cannot see, and setting it to `false` while it is closing makes it request the close again.
   */
  @Watch('open')
  syncOpen() {
    if (this.drawerRef && !this.isClosing) {
      this.drawerRef.open = !!this.open;
    }
  }

  private readonly setDrawerRef = (el?: HTMLElement) => {
    this.drawerRef = el as NativeDrawer;
    this.syncOpen();
  };

  /** Components inside the drawer (selects, tooltips, dialogs) emit the same bubbling `wa-*` events. */
  private isOwnEvent(e: Event): boolean {
    return e.target === e.currentTarget;
  }

  private readonly handleWaShow = (e: CustomEvent<void>) => {
    if (this.isOwnEvent(e)) {
      this.emitDrawerShow(e);
    }
  };

  private readonly handleWaHide = (e: CustomEvent<{ source: Element }>) => {
    if (this.isOwnEvent(e)) {
      this.emitDrawerHide(e);
    }
  };

  private readonly handleWaAfterShow = (e: CustomEvent<void>) => {
    if (this.isOwnEvent(e)) {
      focusAutofocusField(this.el, this.drawerRef);
    }
  };

  // Left to bubble: ir-toast-provider listens to `wa-after-hide` to move toasts out of the closed drawer.
  private readonly handleWaAfterHide = async (e: CustomEvent<void>) => {
    if (!this.isOwnEvent(e)) {
      return;
    }
    // Lets wa-drawer settle on closed first, otherwise it would not notice being reopened.
    await this.drawerRef?.updateComplete;
    this.isClosing = false;
    this.syncOpen();
  };

  @OverflowAdd()
  private emitDrawerShow(e: CustomEvent<void>) {
    e.stopImmediatePropagation();
    this.drawerShow.emit();
  }

  @OverflowRelease()
  private emitDrawerHide(e: CustomEvent<{ source: Element }>) {
    e.stopImmediatePropagation();
    // A second click on a close button during the animation requests the close again.
    if (this.isClosing) {
      return;
    }
    // Set before emitting, so a listener that turns `open` off does not request the close again either.
    this.isClosing = true;
    if (this.drawerHide.emit(e.detail).defaultPrevented) {
      e.preventDefault();
      this.isClosing = false;
      this.open = true;
      return;
    }
    this.open = false;
  }

  render() {
    return (
      <wa-drawer
        ref={this.setDrawerRef}
        onwa-show={this.handleWaShow}
        onwa-hide={this.handleWaHide}
        onwa-after-show={this.handleWaAfterShow}
        onwa-after-hide={this.handleWaAfterHide}
        class="ir__drawer"
        label={this.label ?? ''}
        placement={this.placement}
        withoutHeader={this.withoutHeader}
        lightDismiss={this.lightDismiss}
        exportparts="dialog, header, header-actions, title, close-button, close-button__base, body, footer"
      >
        {this.slotManager.hasSlot('header-actions') && <slot name="header-actions" slot="header-actions"></slot>}
        {this.slotManager.hasSlot('label') && <slot name="label" slot="label"></slot>}
        <slot></slot>
        {this.slotManager.hasSlot('footer') && <slot name="footer" slot="footer"></slot>}
      </wa-drawer>
    );
  }
}
