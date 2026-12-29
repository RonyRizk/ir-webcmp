import { Component, Element, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { nextRateParityRun } from '@/components/ir-rate-parity-alert/utils';
import ApiClient from '@/models/ApiClient';
import type { ExtraInfo } from '@/models/booking.dto';
import { PropertyService } from '@/services/property.service';
import { RoomService } from '@/services/room.service';
import { LanguageSync } from '@/services/locale/language-sync';
import { LocaleController } from '@/services/locale/locale.controller';
import { SCREEN_TABLES } from '@/services/locale/screen-tables';
import { t } from '@/services/locale/t';
import { formatDate } from '@/utils/date';
import { showToast } from '@/utils/utils';
import { OptimizerDescription } from './OptimizerDescription';
import type WaCard from '@awesome.me/webawesome/dist/components/card/card';

const ENABLED_KEY = 'SMART_PARITY_ENABLED';
const PERCENTAGE_KEY = 'SMART_PARITY_UNDERCUT_PCT';
/** The percentages offered: '0' matches the lowest price, '1' to '15' go under it. */
const PERCENTAGES = Array.from({ length: 16 }, (_, percentage) => String(percentage));

/** The settings by the key they are stored under. */
type Settings = { [ENABLED_KEY]: '0' | '1'; [PERCENTAGE_KEY]: string };

/**
 * Smart discount settings of a property, which hotels know as the Direct Rate Optimizer: whether its direct price follows
 * the lowest OTA price, and whether it matches it or by how many percent it stays under it. Its
 * Save button stores them, and so does calling `save()` or submitting the form it is in or that `form` names.
 *
 * @part card - The card around the settings. Set `--spacing` on it to change the space inside.
 * @part card-header - The top of the card.
 * @part card-header-content - Inside `card-header`: the row with the title and the switch.
 * @part card-heading - The title and its description.
 * @part card-title - The title, when `label` sets one.
 * @part card-title-heading - The `h4` around the title. Style `card-title` instead for the text, whose color can't be changed here.
 * @part card-description - The sentence under the title.
 * @part card-description-name - The feature's name in that sentence.
 * @part card-body - The inside of the card, under its header.
 * @part card-body-content - Inside `card-body`: holds the content, and the loader over it.
 * @part content - The dropdown, the note and the Save button. Set `max-inline-size` on it to change how wide they get.
 * @part loader - Covers the content while the settings load.
 * @part loader-spinner - The spinner in the loader.
 * @part loader-spinner-base - The spinner's drawing.
 * @part switch - The switch with its On or Off label.
 * @part switch-base - The wrapper inside the switch.
 * @part switch-control - The track of the switch.
 * @part switch-thumb - The knob of the switch.
 * @part switch-label - The label of the switch.
 * @part switch-name - What the switch turns on, only there for screen readers.
 * @part switch-state - The word On or Off.
 * @part switch-state-on - The same word, only while on.
 * @part select - The dropdown.
 * @part select-form-control - The wrapper inside the dropdown.
 * @part select-label - The dropdown's label, only there for screen readers.
 * @part select-input - The wrapper around the dropdown's box and its list.
 * @part select-combobox - The dropdown's box.
 * @part select-display-input - The chosen option's text.
 * @part select-expand-icon - The dropdown's arrow.
 * @part select-listbox - The list of options.
 * @part option - An option.
 * @part option-label - The text of an option.
 * @part option-checked-icon - The check mark of the chosen option.
 * @part callout - The note about the next update.
 * @part callout-icon - The wrapper around the note's icon.
 * @part callout-symbol - The note's icon.
 * @part callout-symbol-svg - The drawing of the note's icon.
 * @part callout-message - The text of the note.
 * @part save-button - The Save button's place in the content. Its look is on the parts below, named by `ir-custom-button`.
 * @part base - The Save button itself.
 * @part label - The Save button's text.
 * @part spinner - The Save button's spinner while saving.
 */
@Component({
  tag: 'ir-smart-discount',
  styleUrl: 'ir-smart-discount.css',
  shadow: true,
})
export class IrSmartDiscount {
  @Element() el: HTMLIrSmartDiscountElement;

  /** Authentication token issued by the PMS backend. Leave it out inside a component that already set one. */
  @Prop() ticket: string;
  /** ID of the property (hotel) the settings belong to. */
  @Prop() propertyid: number;
  /** Two-letter language code used for translations and API locale. */
  @Prop() language: string = '';
  /** API base URL override. */
  @Prop() baseurl: string;
  /** Id of the form whose submission saves the settings. Without it, the form around the component does, if there is one. */
  @Prop() form: string;

  /** Title of the card. Without it, the card has none. */
  @Prop() label: string;
  /** The card's look, as on `wa-card`. The default has no visible border, background or shadow. */
  @Prop({ reflect: true }) appearance: WaCard['appearance'] = 'plain';

  /** Leaves the switch out: saving then always turns the discount on. */
  @Prop() hideSwitch: boolean = false;

  /** The settings as shown; null until they have loaded. */
  @State() settings: Settings | null = null;

  /** Also until there is a property and a ticket to load with. */
  @State() isLoading = true;
  /** Set by the first save, so an empty percentage isn't marked before the user is done. */
  @State() showsErrors = false;

  private apiClient = new ApiClient();
  private roomService = new RoomService();
  private propertyService = new PropertyService();
  /** Only passes `language` on, to switch the strings: the settings don't depend on the language. */
  private languageSync = new LanguageSync(SCREEN_TABLES.smartDiscount, () => {});
  /** The settings as stored, so only what changed is saved. */
  private stored: Settings | null = null;
  /** Drops a response that lands after a newer load started. */
  private loadSeq = 0;
  /** The save on its way, which a second call joins. */
  @State() pendingSave: Promise<boolean> | null = null;
  private formEl: HTMLFormElement | null = null;

  connectedCallback() {
    this.attachForm();
  }

  componentWillLoad() {
    if (this.baseurl) {
      this.apiClient.setBaseUrl(this.baseurl);
    }
    this.load();
  }

  disconnectedCallback() {
    this.detachForm();
  }

  @Watch('form')
  attachForm() {
    this.detachForm();
    this.formEl = this.form ? (this.el.getRootNode() as Document | ShadowRoot).querySelector<HTMLFormElement>(`form[id="${CSS.escape(this.form)}"]`) : this.el.closest('form');
    this.formEl?.addEventListener('submit', this.handleFormSubmit);
  }

  private detachForm() {
    this.formEl?.removeEventListener('submit', this.handleFormSubmit);
    this.formEl = null;
  }

  /** The browser would leave the page, and drop the requests with it. */
  private handleFormSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    this.save();
  };

  @Watch('ticket')
  @Watch('propertyid')
  @Watch('hideSwitch')
  handlePropertyChange() {
    this.load();
  }

  @Watch('language')
  languageChanged(next: string, previous: string) {
    this.languageSync.propChanged(next, previous);
  }

  private async load() {
    const seq = ++this.loadSeq;
    this.settings = null;
    this.isLoading = true;
    this.showsErrors = false;
    if (this.ticket) {
      this.apiClient.setApiClient(this.ticket);
    }
    if (!this.propertyid || !this.apiClient.getToken()) {
      return;
    }
    try {
      // Every string has an English fallback, so the settings show without them too.
      const localeReady = LocaleController.load({ language: this.language, tables: SCREEN_TABLES.smartDiscount }).catch(error =>
        console.error('Failed to load the smart discount strings', error),
      );
      const [{ My_Result: property }] = await Promise.all([
        // Also refreshes the shared property store, so it asks for everything the calendar does: less would drop data other screens read.
        this.roomService.getExposedProperty({
          id: this.propertyid,
          language: LocaleController.language,
          is_backend: true,
          include_units_hk_status: true,
          include_sales_rate_plans: true,
        }),
        localeReady,
      ]);
      if (seq === this.loadSeq) {
        this.stored = this.readSettings(property.extra_info);
        this.settings = this.hideSwitch ? { ...this.stored, [ENABLED_KEY]: '1' } : this.stored;
      }
    } catch (error) {
      // ir-interceptor already told the user.
      console.error('Failed to load the smart discount', error);
    } finally {
      if (seq === this.loadSeq) {
        this.isLoading = false;
      }
    }
  }

  private readSettings(extras: ExtraInfo[] | null): Settings {
    const valueOf = (key: string) => extras?.find(extra => extra.key === key)?.value;
    const percentage = valueOf(PERCENTAGE_KEY);
    return { [ENABLED_KEY]: valueOf(ENABLED_KEY) === '1' ? '1' : '0', [PERCENTAGE_KEY]: PERCENTAGES.includes(percentage) ? percentage : '' };
  }

  /** Turning the discount on takes a percentage. */
  private get lacksPercentage() {
    return this.settings?.[ENABLED_KEY] === '1' && !this.settings[PERCENTAGE_KEY];
  }

  /**
   * Stores the settings that changed, each with its own request, and tells the user. Resolves to whether they are all
   * stored: false when the percentage is missing, a request failed, or there is nothing to save yet.
   */
  @Method()
  async save(): Promise<boolean> {
    if (!this.settings) {
      return false;
    }
    this.showsErrors = true;
    if (this.lacksPercentage) {
      return false;
    }
    this.pendingSave ??= this.saveChanges().finally(() => (this.pendingSave = null));
    return this.pendingSave;
  }

  private async saveChanges(): Promise<boolean> {
    // What the user saved, whatever changes while the requests are on their way.
    const { settings, propertyid, loadSeq } = this;
    try {
      // Turning on comes last and turning off first, so the discount never runs on a percentage it wasn't meant to.
      const keys = settings[ENABLED_KEY] === '1' ? ([PERCENTAGE_KEY, ENABLED_KEY] as const) : ([ENABLED_KEY, PERCENTAGE_KEY] as const);
      for (const key of keys) {
        const value = settings[key];
        if (value === this.stored[key]) {
          continue;
        }
        await this.propertyService.setAcExtra({ AC_ID: propertyid, EXTRA_KEY: key, EXTRA_VALUE: value });
        if (loadSeq !== this.loadSeq) {
          return false;
        }
        this.stored = { ...this.stored, [key]: value };
      }
    } catch (error) {
      // ir-interceptor already told the user. What is stored stays so: saving again only sends the rest.
      console.error('Failed to save the smart discount', error);
      return false;
    }
    showToast({ type: 'success', title: t('Lcz_SavedSuccessfully', { fallback: 'Saved Successfully' }), description: '', position: 'top-right' });
    return true;
  }

  private update(changes: Partial<Settings>) {
    this.settings = { ...this.settings, ...changes };
  }

  private describe(percentage: string) {
    return percentage === '0' ? t('Lcz_MatchLowestPrice', { fallback: 'Match lowest price' }) : t('Lcz_LowerByPercentage', { fallback: 'Lower by %1%', params: [percentage] });
  }

  private renderSwitch(enabled: boolean) {
    return (
      <wa-switch
        size="l"
        part="switch"
        exportparts="base: switch-base, control: switch-control, thumb: switch-thumb, label: switch-label"
        class={`smart-discount__switch ${this.settings ? '' : 'smart-discount--hidden'}`}
        checked={enabled}
        defaultChecked={enabled}
        onchange={e => this.update({ [ENABLED_KEY]: (e.target as HTMLInputElement).checked ? '1' : '0' })}
      >
        <span part="switch-name" class="smart-discount__name">
          {t('Lcz_DirectRateOptimizer', { fallback: 'Direct Rate Optimizer' })}
        </span>{' '}
        <span part={enabled ? 'switch-state switch-state-on' : 'switch-state'} class={{ 'smart-discount__state': true, 'smart-discount__state--on': enabled }}>
          {enabled ? t('Lcz_SwitchOn', { fallback: 'On' }) : t('Lcz_Off', { fallback: 'Off' })}
        </span>
      </wa-switch>
    );
  }

  render() {
    const enabled = this.settings?.[ENABLED_KEY] === '1';
    const percentage = this.settings?.[PERCENTAGE_KEY] ?? '';
    return (
      <Host>
        <wa-card part="card" exportparts="header: card-header, body: card-body,title:card-title" class="smart-discount__card" appearance={this.appearance}>
          {(this.label || !this.hideSwitch) && (
            <div key="header" slot="header" part="card-header-content" class="smart-discount__header">
              {this.label && (
                <div part="card-heading" class="smart-discount__heading">
                  <h4 part="card-title-heading" class="smart-discount__title">
                    {/* The global stylesheet colors headings with !important: on the text inside, a page can still change the color through the part. */}
                    <span part="card-title" class="smart-discount__title-text">
                      {this.label}
                    </span>
                  </h4>
                  <OptimizerDescription />
                </div>
              )}
              {!this.hideSwitch && this.renderSwitch(enabled)}
            </div>
          )}
          <div part="card-body-content" class="smart-discount__body">
            {this.isLoading && (
              <div key="loader" part="loader" class="smart-discount__loader">
                <wa-spinner part="loader-spinner" exportparts="base: loader-spinner-base"></wa-spinner>
              </div>
            )}
            {/* Takes up its space while loading, so the card keeps its height. */}
            <div key="content" part="content" class={{ 'smart-discount__content': true, 'smart-discount--hidden': this.isLoading }}>
              {/* A new one when its strings change: it wouldn't notice, and would keep showing the chosen option in the previous language. */}
              <wa-select
                key={this.describe('0')}
                part="select"
                exportparts="form-control: select-form-control, form-control-label: select-label, form-control-input: select-input, combobox: select-combobox, display-input: select-display-input, expand-icon: select-expand-icon, listbox: select-listbox"
                class="smart-discount__percentage"
                size="s"
                label={t('Lcz_DiscountPercentage', { fallback: 'Discount percentage' })}
                placeholder={t('Lcz_SelectPlaceholder', { fallback: 'Select...' })}
                aria-invalid={String(this.showsErrors && this.lacksPercentage)}
                disabled={!enabled}
                value={percentage}
                defaultValue={percentage}
                onchange={e => this.update({ [PERCENTAGE_KEY]: (e.target as HTMLSelectElement).value })}
              >
                {PERCENTAGES.map(value => (
                  <wa-option key={value} value={value} part="option" exportparts="label: option-label, checked-icon: option-checked-icon">
                    {this.describe(value)}
                  </wa-option>
                ))}
              </wa-select>
              <wa-callout variant="brand" size="s" part="callout" exportparts="icon: callout-icon, message: callout-message">
                <wa-icon slot="icon" name="circle-info" part="callout-symbol" exportparts="svg: callout-symbol-svg"></wa-icon>
                {t('Lcz_AutomaticUpdatesTakeEffectOn', {
                  fallback: 'Automatic updates will take effect on %1',
                  params: [formatDate(nextRateParityRun(new Date()), 'dddd, D MMMM')],
                })}
              </wa-callout>
              <ir-custom-button part="save-button" variant="brand" disabled={!this.settings} loading={!!this.pendingSave} onClickHandler={() => this.save()}>
                {t('Lcz_Save', { fallback: 'Save' })}
              </ir-custom-button>
            </div>
          </div>
        </wa-card>
      </Host>
    );
  }
}
