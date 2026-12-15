import { Component, Event, EventEmitter, h, Prop, State, Watch } from '@stencil/core';
import WaSelect from '@awesome.me/webawesome/dist/components/select/select';
import { t } from '@/services/locale/t';
import type { RateParityAlertItem } from '@/services/system/types';
import { DEFAULT_RATE_PARITY_FILTERS, filterRateParityItems, type RateParityFilters } from '../utils';

/** Filter bar above the table, same structure as ir-city-ledger-folio-filters: edit locally, emit on Search or when a property is picked. */
@Component({
  tag: 'ir-rate-parity-alert-filters',
  styleUrl: 'ir-rate-parity-alert-filters.css',
  scoped: true,
})
export class IrRateParityAlertFilters {
  /** The filters currently applied to the table. */
  @Prop() filters: RateParityFilters = DEFAULT_RATE_PARITY_FILTERS;
  /** Countries to offer, already sorted. */
  @Prop() countries: string[] = [];
  /** Properties to suggest in the search box. */
  @Prop() properties: RateParityAlertItem[] = [];

  /** What the user has entered but not necessarily searched for yet. */
  @State() draft: RateParityFilters;

  /** Emitted when the user presses Search or Enter, picks a suggested property, or clears the search box. */
  @Event() applyFilters: EventEmitter<RateParityFilters>;

  componentWillLoad() {
    this.draft = this.filters;
  }

  @Watch('filters')
  filtersChanged(newValue: RateParityFilters) {
    this.draft = newValue;
  }

  private updateDraft(params: Partial<RateParityFilters>) {
    this.draft = { ...this.draft, ...params };
  }

  private applyDraft() {
    this.applyFilters.emit(this.draft);
  }

  /** Typing waits for Search; emptying the box applies right away so the table is not left filtered by a search that is gone. */
  private handleSearchText = (e: CustomEvent<string>) => {
    const wasCleared = this.draft.search !== '' && e.detail === '';
    this.updateDraft({ search: e.detail });
    if (wasCleared) {
      this.applyDraft();
    }
  };

  private handlePropertyPicked = (e: CustomEvent<string | string[]>) => {
    this.updateDraft({ search: e.detail as string });
    this.applyDraft();
  };

  /** Properties in the chosen country, A→Z. The autocomplete narrows them down as the user types. */
  private get suggestions() {
    return filterRateParityItems(this.properties, { search: '', country: this.draft.country }).sort((a, b) => a.property_name.localeCompare(b.property_name));
  }

  /**
   * ir-autocomplete is shadow DOM, so its inner input is not part of the form and Enter would not submit it (same as ir-auth).
   * While a suggestion is highlighted, the autocomplete keeps Enter for itself to pick it.
   */
  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.isComposing && (e.target as HTMLElement).tagName === 'IR-AUTOCOMPLETE') {
      e.preventDefault();
      (e.currentTarget as HTMLFormElement).requestSubmit();
    }
  };

  render() {
    return (
      <form
        class="filters-bar"
        onKeyDown={this.handleKeyDown}
        data-testid="rate-parity-filters"
        onSubmit={e => {
          e.preventDefault();
          this.applyDraft();
        }}
      >
        <wa-select
          class="filters-bar__country-select"
          size="s"
          data-testid="rate-parity-country"
          aria-label={t('Lcz_Country', { fallback: 'Country' })}
          value={this.draft.country}
          withClear={this.draft.country !== 'all'}
          onchange={e => this.updateDraft({ country: (e.target as WaSelect).value?.toString() || 'all' })}
          onwa-clear={() => this.updateDraft({ country: 'all' })}
        >
          <wa-option value="all">{t('Lcz_AllCountries', { fallback: 'All countries' })}</wa-option>
          {this.countries.map(country => (
            <wa-option key={country} value={country}>
              {country}
            </wa-option>
          ))}
        </wa-select>
        <ir-autocomplete
          class="filters-bar__search-input"
          data-testid="rate-parity-search"
          value={this.draft.search}
          placeholder={t('Lcz_SearchProperties', { fallback: 'Search properties' })}
          withClear
          onText-change={this.handleSearchText}
          onCombobox-change={this.handlePropertyPicked}
        >
          <wa-icon name="magnifying-glass" slot="start" class="filters-bar__search-icon"></wa-icon>
          {filterRateParityItems(this.properties, this.draft).length === 0 && (
            <div class="filters-bar__no-results" role="status">
              {t('Lcz_NoResultsFound', { fallback: 'No results found' })}
            </div>
          )}
          {this.suggestions.map(property => (
            <ir-autocomplete-option key={property.ac_id} label={property.property_name} value={property.property_name}>
              {property.property_name}
              <span slot="end" class="filters-bar__option-code">
                {property.aname}
              </span>
            </ir-autocomplete-option>
          ))}
        </ir-autocomplete>
        <wa-tooltip for="rate-parity-search-button">{t('Lcz_Search', { fallback: 'Search' })}</wa-tooltip>
        <ir-custom-button id="rate-parity-search-button" variant="neutral" appearance="outlined" type="submit" data-testid="rate-parity-submit">
          <wa-icon name="magnifying-glass" label={t('Lcz_Search', { fallback: 'Search' })}></wa-icon>
        </ir-custom-button>
      </form>
    );
  }
}
