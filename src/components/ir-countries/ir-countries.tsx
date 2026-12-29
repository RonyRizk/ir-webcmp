import { Component, Prop, State, Watch, h } from '@stencil/core';
import ApiClient from '@/models/ApiClient';
import { CountriesService, withMarketplaceNames, type Country } from '@/services/countries';
import { LanguageSync } from '@/services/locale/language-sync';
import { LocaleController } from '@/services/locale/locale.controller';
import { SCREEN_TABLES } from '@/services/locale/screen-tables';
import { t } from '@/services/locale/t';
import { showToast } from '@/utils/utils';
import { upsertById } from './draft-items';
import { trackViewportTop } from './fill-viewport';
import { InterceptorError } from '../ir-interceptor/InterceptorError';
import type { CountryChange } from './ir-countries-table/ir-countries-table';
import type { CountrySetup } from './types';

@Component({
  tag: 'ir-countries',
  styleUrl: 'ir-countries.css',
  scoped: true,
})
export class IrCountries {
  /** Authentication token issued by the PMS backend. Nothing loads until it is set. */
  @Prop() ticket: string;
  /** Overrides the default API base URL. */
  @Prop() baseurl: string;
  /** Two-letter language code used for translations. */
  @Prop() language: string = 'en';

  @State() isLoading: boolean = true;
  /** The countries as last saved, or null until they are loaded. */
  @State() countries: Country[] | null = null;
  /** Why the countries could not be loaded. */
  @State() loadError: string = '';
  /** Edits made in the table that are not saved yet, oldest first. */
  @State() pendingChanges: CountryChange[] = [];
  @State() setup: CountrySetup = { currencies: [], levelTwoNamings: [], gmtOffsets: [], marketplaces: [] };
  @State() isEditorOpen: boolean = false;
  /** The country being edited, or null while creating one. */
  @State() selectedCountry: Country | null = null;

  private apiClientService = new ApiClient();
  private countriesService = new CountriesService();
  private languageSync = new LanguageSync(SCREEN_TABLES.countries, () => this.load());

  /** Loads and saves of countries, one at a time. Settles once every one so far has succeeded or failed. */
  private queue: Promise<void> = Promise.resolve();

  private cardRef?: HTMLElement;
  /** The card being tracked. Loading again, on a language switch, replaces it. */
  private trackedCard?: HTMLElement;
  private stopTracking?: () => void;

  componentWillLoad() {
    this.authenticate();
  }

  componentDidLoad() {
    this.languageSync.connect();
  }

  disconnectedCallback() {
    this.languageSync.disconnect();
    this.stopTracking?.();
  }

  componentDidRender() {
    if (this.cardRef === this.trackedCard) return;
    this.stopTracking?.();
    this.trackedCard = this.cardRef;
    this.stopTracking = this.cardRef && trackViewportTop(this.cardRef);
  }

  @Watch('language')
  handleLanguageChange(next: string, previous: string) {
    this.languageSync.propChanged(next, previous);
  }

  @Watch('ticket')
  handleTicketChange(next: string, previous: string) {
    if (next !== previous) this.authenticate();
  }

  private authenticate() {
    if (!this.ticket) return;
    if (this.baseurl) this.apiClientService.setBaseUrl(this.baseurl);
    this.apiClientService.setApiClient(this.ticket);
    this.load();
  }

  private async load() {
    this.isLoading = !this.countries;
    // Started first: it selects the language the other requests are sent in. Without labels there are still the fallbacks.
    const labels = LocaleController.load({ language: this.language, tables: SCREEN_TABLES.countries }).catch(error => console.error(error));
    this.loadSetup();
    // In turn with the saves: countries read before a save must not replace what it saved.
    this.queue = this.queue.then(() => this.loadCountries());
    await Promise.all([this.queue, labels]);
    this.isLoading = false;
  }

  private async loadCountries() {
    try {
      this.countries = await this.countriesService.getCountries();
    } catch (error) {
      console.error(error);
      this.loadError = error instanceof InterceptorError ? error.message : t('Lcz_SomethingWentWrong', { fallback: 'Something went wrong' });
    }
  }

  /** Loads the lists of the pickers. The page does not wait for them: each fills in when it arrives. */
  private loadSetup() {
    this.loadList('currencies', this.countriesService.getCurrencies());
    this.loadList('levelTwoNamings', this.countriesService.getLevelTwoNamings());
    this.loadList('gmtOffsets', this.countriesService.getGmtOffsets());
    this.loadList('marketplaces', this.countriesService.getMarketplaces());
  }

  private async loadList<K extends keyof CountrySetup>(name: K, request: Promise<CountrySetup[K]>) {
    try {
      const list = await request;
      this.setup = { ...this.setup, [name]: list };
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * Takes over what a save returned. A country can create marketplaces, and rename those that other countries share.
   * Without a country, its new items have ids only the backend knows, so everything is read again.
   */
  private async storeCountry(saved: Country | null) {
    if (!saved) {
      await Promise.all([this.loadCountries(), this.loadList('marketplaces', this.countriesService.getMarketplaces())]);
      return;
    }
    this.countries = upsertById(this.countries, saved).map(country => withMarketplaceNames(country, saved.marketplaces));
    this.setup = { ...this.setup, marketplaces: saved.marketplaces.reduce(upsertById, this.setup.marketplaces) };
  }

  /** The countries with the pending edits applied, so an edit shows at once, and is gone if its save fails. */
  private get editedCountries(): Country[] {
    return this.pendingChanges.reduce((countries, { id, changes }) => countries.map(country => (country.id === id ? { ...country, ...changes } : country)), this.countries);
  }

  /** Saves one edit at a time, so each builds on the outcome of the one before. */
  private handleCountryChange(change: CountryChange) {
    this.pendingChanges = [...this.pendingChanges, change];
    this.queue = this.queue.then(() => this.saveCountryChange(change));
  }

  private async saveCountryChange(change: CountryChange) {
    try {
      const country = this.countries.find(({ id }) => id === change.id);
      await this.storeCountry(await this.countriesService.saveCountry({ ...country, ...change.changes }));
      showToast({ type: 'success', description: '', title: t('Lcz_SavedSuccessfully', { fallback: 'Saved Successfully' }) });
    } catch (error) {
      // `ir-interceptor` has told the user why.
      console.error(error);
    } finally {
      this.pendingChanges = this.pendingChanges.filter(pending => pending !== change);
    }
  }

  /** Waits for the edits made in the table, or the drawer would open on, and save back, the values before them. */
  private async editCountry({ id }: Country) {
    await this.queue;
    this.openEditor(this.countries.find(country => country.id === id));
  }

  private openEditor(country: Country | null) {
    this.selectedCountry = country;
    this.isEditorOpen = true;
  }

  render() {
    if (this.isLoading) {
      return <ir-loading-screen></ir-loading-screen>;
    }
    if (!this.countries) {
      return (
        <ir-page label={t('Lcz_Countries', { fallback: 'Countries' })} data-testid="ir-countries">
          <wa-card appearance="plain">
            <ir-empty-state message={this.loadError}></ir-empty-state>
          </wa-card>
        </ir-page>
      );
    }
    return (
      <ir-page label={t('Lcz_Countries', { fallback: 'Countries' })} data-testid="ir-countries">
        <ir-custom-button slot="page-header" variant="brand" onClickHandler={() => this.openEditor(null)}>
          <wa-icon name="plus" slot="start"></wa-icon>
          {t('Lcz_NewCountry', { fallback: 'New country' })}
        </ir-custom-button>
        <wa-card appearance="plain" class="countries__card" ref={el => (this.cardRef = el)}>
          <ir-countries-table
            countries={this.editedCountries}
            setup={this.setup}
            onEditCountry={e => this.editCountry(e.detail)}
            onCountryChange={e => this.handleCountryChange(e.detail)}
          ></ir-countries-table>
        </wa-card>
        <ir-country-editor-drawer
          open={this.isEditorOpen}
          country={this.selectedCountry}
          setup={this.setup}
          countries={this.countries}
          onCountrySaved={e => (this.queue = this.queue.then(() => this.storeCountry(e.detail)))}
          onCountryEditorClose={() => (this.isEditorOpen = false)}
        ></ir-country-editor-drawer>
      </ir-page>
    );
  }
}
