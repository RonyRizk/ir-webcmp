import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { t } from '@/services/locale/t';

export interface Removal {
  /** The question, naming what goes. */
  message: string;
  /** Label of the button that goes ahead, e.g. "Delete". */
  confirmLabel: string;
  apply: () => void;
}

/** Asks before anything is removed from a country or city draft. */
@Component({
  tag: 'ir-removal-dialog',
  styleUrl: 'ir-removal-dialog.css',
  scoped: true,
})
export class IrRemovalDialog {
  /** The removal waiting for an answer. The dialog is open while this is set. */
  @Prop() removal: Removal | null = null;

  /** The last removal, kept so the text does not vanish while the dialog closes. */
  @State() shown: Removal | null = null;

  @Event() removalDialogClose: EventEmitter<void>;

  @Watch('removal')
  handleRemovalChange(removal: Removal | null) {
    if (removal) this.shown = removal;
  }

  private confirm() {
    // Null once answered, so a double click cannot apply it twice.
    this.removal?.apply();
    this.removalDialogClose.emit();
  }

  render() {
    return (
      <Host data-testid="removal-dialog">
        <ir-dialog
          label={t('Lcz_Alert', { fallback: 'Alert' })}
          open={!!this.removal}
          lightDismiss={false}
          onIrDialogHide={e => {
            e.stopPropagation();
            this.removalDialogClose.emit();
          }}
        >
          <span>{this.shown?.message}</span>
          <div slot="footer" class="ir-dialog__footer">
            <ir-custom-button size="m" data-dialog="close" appearance="filled" variant="neutral">
              {t('Lcz_Cancel', { fallback: 'Cancel' })}
            </ir-custom-button>
            <ir-custom-button size="m" appearance="accent" variant="danger" onClickHandler={() => this.confirm()}>
              {this.shown?.confirmLabel}
            </ir-custom-button>
          </div>
        </ir-dialog>
      </Host>
    );
  }
}
