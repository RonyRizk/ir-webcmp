import type WaInput from '@awesome.me/webawesome/dist/components/input/input';
import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import type { ICountry } from '@/models/IBooking';
import { t } from '@/services/locale/t';
import { createCountrySearch, type CountrySearch } from './country-search';

/** ARIA element references. The DOM types TypeScript ships do not have them yet. */
type ComboboxInput = HTMLInputElement & { ariaControlsElements: Element[]; ariaActiveDescendantElement: Element | null };

/**
 * The searchable list `ir-phone-picker` opens. It is only in the page while open, so a closed picker
 * costs no rows, and typing a phone number never renders this list again.
 */
@Component({
  tag: 'ir-phone-country-list',
  styleUrl: 'ir-phone-country-list.css',
  shadow: true,
})
export class IrPhoneCountryList {
  /** The countries to choose from. */
  @Prop() countries: ICountry[] = [];
  /** The country the number belongs to now. */
  @Prop() selected?: ICountry;

  @State() private results: ICountry[] = [];
  @State() private activeIndex = 0;

  /** Fires with the country the user picked. */
  @Event({ eventName: 'country-pick', bubbles: false, composed: false }) countryPick: EventEmitter<ICountry>;
  /** Fires when the user gives up with Escape. */
  @Event({ eventName: 'country-cancel', bubbles: false, composed: false }) countryCancel: EventEmitter<void>;

  private search: CountrySearch;
  private searchField?: WaInput;
  private combobox?: ComboboxInput;
  private listbox?: HTMLElement;

  componentWillLoad() {
    this.handleCountriesChange();
  }

  async componentDidLoad() {
    await this.searchField.updateComplete;
    const input = this.searchField?.input as ComboboxInput | undefined;
    if (!input) return;
    this.combobox = input;
    // The input sits in wa-input's shadow root, where ids from here do not resolve. Element references do.
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-label', this.searchLabel());
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'true');
    input.ariaControlsElements = [this.listbox];
    this.showActiveOption();
    this.centerActiveOption();
    this.searchField.focus({ preventScroll: true });
  }

  componentDidRender() {
    this.showActiveOption();
  }

  @Watch('countries')
  protected handleCountriesChange() {
    this.search = createCountrySearch(this.countries);
    this.results = this.countries;
    this.activeIndex = Math.max(0, this.results.indexOf(this.selected));
  }

  private searchLabel() {
    return t('Lcz_SearchCountry', { fallback: 'Search country' });
  }

  private handleSearch = (event: Event) => {
    event.stopPropagation();
    this.results = this.search(this.searchField.value ?? '');
    this.activeIndex = 0;
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    const last = this.results.length - 1;
    switch (event.key) {
      case 'ArrowDown':
        this.activeIndex = this.activeIndex >= last ? 0 : this.activeIndex + 1;
        break;
      case 'ArrowUp':
        this.activeIndex = this.activeIndex <= 0 ? Math.max(0, last) : this.activeIndex - 1;
        break;
      case 'Enter':
        if (event.isComposing) return;
        if (this.results[this.activeIndex]) this.countryPick.emit(this.results[this.activeIndex]);
        break;
      case 'Escape':
        this.countryCancel.emit();
        break;
      default:
        return;
    }
    // Handled here: a drawer or form around the picker must not close or submit as well.
    event.preventDefault();
    event.stopPropagation();
  };

  private handleClick = (event: MouseEvent) => {
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (option) this.countryPick.emit(this.results[Number(option.dataset.index)]);
  };

  /** Points assistive tech at the active option, and scrolls the list (never the page) to it. */
  private showActiveOption() {
    const option = this.listbox?.querySelector<HTMLElement>('.option--active') ?? null;
    if (this.combobox) this.combobox.ariaActiveDescendantElement = option;
    if (!option) return;
    const { offsetTop: top, offsetHeight: height } = option;
    const { scrollTop, clientHeight } = this.listbox;
    if (top < scrollTop) this.listbox.scrollTop = top;
    else if (top + height > scrollTop + clientHeight) this.listbox.scrollTop = top + height - clientHeight;
  }

  /** Opens with the neighbours of the current country in view on both sides. */
  private centerActiveOption() {
    const option = this.listbox?.querySelector<HTMLElement>('.option--active');
    if (option) this.listbox.scrollTop = option.offsetTop - (this.listbox.clientHeight - option.offsetHeight) / 2;
  }

  render() {
    const title = t('Lcz_SelectACountry', { fallback: 'Select a country' });
    return (
      <Host onKeyDown={this.handleKeyDown}>
        <wa-input
          class="search"
          part="search"
          size="s"
          type="text"
          autocomplete="off"
          placeholder={this.searchLabel()}
          ref={el => (this.searchField = el as unknown as WaInput)}
          oninput={this.handleSearch}
          onchange={event => event.stopPropagation()}
        >
          <wa-icon slot="start" name="magnifying-glass" aria-hidden="true"></wa-icon>
        </wa-input>
        <div
          class="listbox"
          part="listbox"
          role="listbox"
          // Browsers make scrollable areas a Tab stop. The options are reached from the search field.
          tabIndex={-1}
          aria-label={title}
          ref={el => (this.listbox = el)}
          onClick={this.handleClick}
          // Focus stays in the search field while the list is clicked or scrolled.
          onMouseDown={event => event.preventDefault()}
        >
          {this.results.map((country, index) => (
            <div
              key={country.id}
              class={{ 'option': true, 'option--active': index === this.activeIndex }}
              part="option"
              role="option"
              aria-selected={String(country === this.selected)}
              data-index={index}
            >
              <img class="flag" src={country.flag} alt="" loading="lazy" decoding="async" />
              <span class="name">{country.name}</span>
              <bdi class="dial-code" dir="ltr">
                {country.phone_prefix}
              </bdi>
            </div>
          ))}
        </div>
        <p class={{ 'empty': true, 'empty--visible': !this.results.length }} part="empty" role="status">
          {this.results.length ? '' : t('Lcz_NoResultsFound', { fallback: 'No results found' })}
        </p>
      </Host>
    );
  }
}
