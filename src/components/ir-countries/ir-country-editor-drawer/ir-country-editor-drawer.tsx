import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { v4 } from 'uuid';
import { CountriesService, CountrySchema, type City, type Country, type Marketplace } from '@/services/countries';
import { t } from '@/services/locale/t';
import { showToast } from '@/utils/utils';
import { CountBadge } from '../count-badge';
import { nextDraftId, removeById, upsertById } from '../draft-items';
import type { Removal } from '../ir-removal-dialog/ir-removal-dialog';
import { returnToRefusedEdit } from '@/components/ui/ir-editable-cell/refused-edit';
import type { CountrySetup } from '../types';

/** `null` marks a picker nobody has answered yet; `CountrySchema` rejects it on save. */
const createBlankCountry = (): Country => ({
  id: -1,
  ref: '',
  english_name: '',
  abbreviation: '',
  gmt_offset: null,
  currency: null,
  phone_prefix: '',
  level_two_naming: null,
  cities: [],
  marketplaces: [],
});

const createBlankCity = (id: number): City => ({ id, name: '', gmt_offset: null, latitude: null, longitude: null, permalink: '', pois: [] });

/** Marks the first tab and its panel. Left to the tab group, it sometimes selects none while the drawer slides in. */
const SELECTED = { active: true };

/** The country editor. Owns the draft: nothing reaches the page until Save succeeds. */
@Component({
  tag: 'ir-country-editor-drawer',
  styleUrl: 'ir-country-editor-drawer.css',
  scoped: true,
})
export class IrCountryEditorDrawer {
  @Element() el: HTMLIrCountryEditorDrawerElement;

  @Prop({ reflect: true }) open: boolean = false;
  /** The country to edit. Leave empty to create one. */
  @Prop() country: Country | null = null;
  @Prop() setup: CountrySetup;
  /** Every saved country, to show which ones share a marketplace. */
  @Prop() countries: Country[] = [];

  @State() draft: Country = createBlankCountry();
  @State() isSaving: boolean = false;
  /** The city open in the city drawer. */
  @State() editedCity: City | null = null;
  @State() isLinkingMarketplace: boolean = false;
  /** The removal waiting for the user's confirmation. */
  @State() removal: Removal | null = null;

  /** The country as saved, or null when it has to be read again: see `CountriesService.saveCountry`. */
  @Event() countrySaved: EventEmitter<Country | null>;
  @Event() countryEditorClose: EventEmitter<void>;

  private countriesService = new CountriesService();
  private formId = `country-form__id-${v4()}`;

  // Props arrive one at a time, so `open` can change before `country`: watch both.
  @Watch('open')
  @Watch('country')
  resetDraft() {
    if (this.open) this.draft = this.country ? structuredClone(this.country) : createBlankCountry();
  }

  private isLinked(marketplace: Marketplace) {
    return this.draft.marketplaces.some(linked => linked.id === marketplace.id);
  }

  private linkMarketplace(name: string) {
    const known = [...this.setup.marketplaces, ...this.draft.marketplaces];
    const marketplace = known.find(existing => existing.name.toLowerCase() === name.toLowerCase()) ?? { id: nextDraftId(this.draft.marketplaces), name };
    // One that is already linked may have been renamed in the draft: linking it again must not undo that.
    if (!this.isLinked(marketplace)) this.updateDraft({ marketplaces: [...this.draft.marketplaces, marketplace] });
    this.isLinkingMarketplace = false;
  }

  /** The draft's marketplaces with every country linked to them, the draft included. */
  private get linkedMarketplaces() {
    const others = this.countries.filter(country => country.id !== this.draft.id);
    return this.draft.marketplaces.map(marketplace => ({
      ...marketplace,
      countryNames: [this.draft, ...others.filter(country => country.marketplaces.some(linked => linked.id === marketplace.id))]
        .map(country => country.english_name)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    }));
  }

  private updateDraft(changes: Partial<Country>) {
    this.draft = { ...this.draft, ...changes };
  }

  private askToRemoveCity(city: City) {
    this.removal = {
      message:
        city.pois.length > 0
          ? t('Lcz_AreYouSureDeleteCityWithPois', { fallback: 'Are you sure you want to delete %1? Its POIs will be deleted too.', params: [city.name] })
          : t('Lcz_AreYouSureDeleteNamed', { fallback: 'Are you sure you want to delete %1?', params: [city.name] }),
      confirmLabel: t('Lcz_Delete', { fallback: 'Delete' }),
      apply: () => this.updateDraft({ cities: removeById(this.draft.cities, city.id) }),
    };
  }

  private askToUnlinkMarketplace(marketplace: Marketplace) {
    this.removal = {
      message: t('Lcz_AreYouSureUnlinkMarketplace', { fallback: 'Are you sure you want to unlink %1 from this country?', params: [marketplace.name] }),
      confirmLabel: t('Lcz_Unlink', { fallback: 'Unlink' }),
      apply: () => this.updateDraft({ marketplaces: removeById(this.draft.marketplaces, marketplace.id) }),
    };
  }

  private async save() {
    if (returnToRefusedEdit(this.el)) return;
    const result = CountrySchema.safeParse(this.draft);
    if (!result.success) return;
    try {
      this.isSaving = true;
      const saved = await this.countriesService.saveCountry(result.data);
      this.countrySaved.emit(saved);
      showToast({ type: 'success', description: '', title: t('Lcz_SavedSuccessfully', { fallback: 'Saved Successfully' }) });
      this.countryEditorClose.emit();
    } catch (error) {
      // `ir-interceptor` has told the user why.
      console.error(error);
    } finally {
      this.isSaving = false;
    }
  }

  render() {
    return (
      <Host data-testid="country-editor-drawer">
        <ir-drawer
          style={{ '--ir-drawer-width': '96rem' }}
          label={this.country ? t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [this.country.english_name] }) : t('Lcz_NewCountry', { fallback: 'New country' })}
          open={this.open}
          onDrawerHide={e => {
            e.stopPropagation();
            this.countryEditorClose.emit();
          }}
        >
          {this.open && (
            <div class="editor editor--split">
              <section class="editor__details" aria-label={t('Lcz_General', { fallback: 'General' })}>
                <wa-card appearance="plain" class="editor__card">
                  <ir-country-editor-form
                    formId={this.formId}
                    country={this.draft}
                    setup={this.setup}
                    onCountryFieldChange={e => this.updateDraft(e.detail)}
                    onCountryFormSubmit={() => this.save()}
                  ></ir-country-editor-form>
                </wa-card>
              </section>
              <div class="editor__lists">
                <wa-card appearance="plain" class="editor__card">
                  <wa-tab-group class="country-editor__tabs">
                    <wa-tab panel="cities" {...SELECTED}>
                      {t('Lcz_Cities', { fallback: 'Cities' })}
                      <CountBadge count={this.draft.cities.length}></CountBadge>
                    </wa-tab>
                    <wa-tab panel="marketplaces">
                      {t('Lcz_Marketplaces', { fallback: 'Marketplaces' })}
                      <CountBadge count={this.draft.marketplaces.length}></CountBadge>
                    </wa-tab>
                    <wa-tab-panel name="cities" {...SELECTED}>
                      <ir-country-cities-table
                        cities={this.draft.cities}
                        countryGmtOffset={this.draft.gmt_offset}
                        gmtOffsets={this.setup.gmtOffsets}
                        onCreateCity={() => (this.editedCity = createBlankCity(nextDraftId(this.draft.cities)))}
                        onEditCity={e => (this.editedCity = e.detail)}
                        onCityChange={e => this.updateDraft({ cities: upsertById(this.draft.cities, e.detail) })}
                        onRemoveCity={e => this.askToRemoveCity(e.detail)}
                      ></ir-country-cities-table>
                    </wa-tab-panel>
                    <wa-tab-panel name="marketplaces">
                      <ir-country-marketplaces-table
                        marketplaces={this.linkedMarketplaces}
                        savedMarketplaces={this.setup.marketplaces}
                        onMarketplaceChange={e => this.updateDraft({ marketplaces: upsertById(this.draft.marketplaces, e.detail) })}
                        onLinkMarketplace={() => (this.isLinkingMarketplace = true)}
                        onUnlinkMarketplace={e => this.askToUnlinkMarketplace(e.detail)}
                      ></ir-country-marketplaces-table>
                    </wa-tab-panel>
                  </wa-tab-group>
                </wa-card>
              </div>
            </div>
          )}
          <div slot="footer" class="editor__footer">
            <ir-custom-button size="m" data-drawer="close" appearance="filled" variant="neutral">
              {t('Lcz_Cancel', { fallback: 'Cancel' })}
            </ir-custom-button>
            <ir-custom-button size="m" type="submit" form={this.formId} loading={this.isSaving} appearance="accent" variant="brand">
              {t('Lcz_Save', { fallback: 'Save' })}
            </ir-custom-button>
          </div>
        </ir-drawer>
        {/* A sibling, not a child: close events bubble, and would close the country drawer too. */}
        <ir-city-editor-drawer
          city={this.editedCity}
          isNew={!this.draft.cities.some(city => city.id === this.editedCity?.id)}
          countryGmtOffset={this.draft.gmt_offset}
          gmtOffsets={this.setup.gmtOffsets}
          onCityDone={e => {
            this.updateDraft({ cities: upsertById(this.draft.cities, e.detail) });
            this.editedCity = null;
          }}
          onCityEditorClose={() => (this.editedCity = null)}
        ></ir-city-editor-drawer>
        <ir-marketplace-link-dialog
          open={this.isLinkingMarketplace}
          available={this.setup.marketplaces.filter(marketplace => !this.isLinked(marketplace))}
          onMarketplaceChosen={e => this.linkMarketplace(e.detail)}
          onMarketplaceDialogClose={() => (this.isLinkingMarketplace = false)}
        ></ir-marketplace-link-dialog>
        <ir-removal-dialog removal={this.removal} onRemovalDialogClose={() => (this.removal = null)}></ir-removal-dialog>
      </Host>
    );
  }
}
