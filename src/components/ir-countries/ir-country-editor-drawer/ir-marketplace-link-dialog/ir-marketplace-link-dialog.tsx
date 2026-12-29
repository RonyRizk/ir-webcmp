import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { v4 } from 'uuid';
import { MarketplaceSchema, type Marketplace } from '@/services/countries';
import { t } from '@/services/locale/t';

/** Select value for "create one instead of picking". */
const NEW_MARKETPLACE = 'new';

/** Links the country to a marketplace: an existing one, or a new one created from its name. */
@Component({
  tag: 'ir-marketplace-link-dialog',
  styleUrl: 'ir-marketplace-link-dialog.css',
  scoped: true,
})
export class IrMarketplaceLinkDialog {
  @Prop() open: boolean = false;
  /** Marketplaces the country is not linked to yet. */
  @Prop() available: Marketplace[] = [];

  @State() selection: string = '';
  @State() name: string = '';

  /** The name of the marketplace to link. Whoever listens decides whether it already exists. */
  @Event() marketplaceChosen: EventEmitter<string>;
  @Event() marketplaceDialogClose: EventEmitter<void>;

  private formId = `marketplace-form__id-${v4()}`;

  @Watch('open')
  handleOpenChange() {
    this.selection = '';
    this.name = '';
  }

  private submit() {
    const chosen = this.selection === NEW_MARKETPLACE ? this.name : this.available.find(marketplace => marketplace.id.toString() === this.selection)?.name;
    const result = MarketplaceSchema.shape.name.safeParse(chosen);
    if (result.success) this.marketplaceChosen.emit(result.data);
  }

  render() {
    return (
      <Host data-testid="marketplace-link-dialog">
        <ir-dialog
          label={t('Lcz_LinkMarketplace', { fallback: 'Link marketplace' })}
          open={this.open}
          lightDismiss={false}
          onIrDialogHide={e => {
            e.stopPropagation();
            this.marketplaceDialogClose.emit();
          }}
        >
          {this.open && (
            <form
              id={this.formId}
              class="marketplace-link__form"
              onSubmit={e => {
                e.preventDefault();
                this.submit();
              }}
            >
              <ir-validator schema={MarketplaceSchema.shape.name} value={this.selection} valueEvent="">
                <wa-select
                  size="s"
                  label={t('Lcz_Marketplace', { fallback: 'Marketplace' })}
                  value={this.selection}
                  defaultValue={this.selection}
                  onchange={e => (this.selection = (e.target as HTMLSelectElement).value)}
                >
                  {this.available.map(marketplace => (
                    <wa-option key={marketplace.id} value={marketplace.id.toString()}>
                      {marketplace.name}
                    </wa-option>
                  ))}
                  <wa-option value={NEW_MARKETPLACE}>{t('Lcz_NewMarketplace', { fallback: 'New marketplace' })}</wa-option>
                </wa-select>
              </ir-validator>
              {this.selection === NEW_MARKETPLACE && (
                <ir-validator schema={MarketplaceSchema.shape.name} value={this.name} valueEvent="text-change input input-change">
                  <ir-input label={t('Lcz_Name', { fallback: 'Name' })} value={this.name} onText-change={(e: CustomEvent<string>) => (this.name = e.detail)}></ir-input>
                </ir-validator>
              )}
            </form>
          )}
          <div slot="footer" class="ir-dialog__footer">
            <ir-custom-button size="m" data-dialog="close" appearance="filled" variant="neutral">
              {t('Lcz_Cancel', { fallback: 'Cancel' })}
            </ir-custom-button>
            <ir-custom-button size="m" type="submit" form={this.formId} appearance="accent" variant="brand">
              {t('Lcz_Link', { fallback: 'Link' })}
            </ir-custom-button>
          </div>
        </ir-dialog>
      </Host>
    );
  }
}
