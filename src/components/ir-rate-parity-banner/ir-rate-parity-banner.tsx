import type WaCallout from '@awesome.me/webawesome/dist/components/callout/callout';
import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import moment from 'moment';
import { nextRateParityRun } from '@/components/ir-rate-parity-alert/utils';
import ApiClient from '@/models/ApiClient';
import { SystemService } from '@/services/system';
import type { RateParityAlertItem } from '@/services/system/types';
import { LanguageSync } from '@/services/locale/language-sync';
import { LocaleController } from '@/services/locale/locale.controller';
import { SCREEN_TABLES } from '@/services/locale/screen-tables';
import { t } from '@/services/locale/t';
import { connectStandIn, disconnectStandIn, markStandIn, needsStandIn } from '@/stores/page-services.store';
import { formatPercent } from '@/utils/number';
import { dismissRateParityAlertUntilNextRun, isRateParityAlertDismissed } from './rate-parity-dismissal';
import { readStoredRateParity, storeRateParity, type StoredRateParity } from './rate-parity-storage';

export type NativeCallout = WaCallout;

/** Requests on their way, so banners that need the same rates at the same time share one. */
const pendingRates = new Map<string, Promise<StoredRateParity>>();

/**
 * Warns a hotel that an OTA undercuts its direct rate, according to the latest Google Hotels rate parity run. It loads
 * the run itself and shows nothing at all until then, when the run fails to load, or when it doesn't list the property.
 * It keeps the property's rates in session storage for `cacheDays` days, or until the next Thursday run if that comes
 * first (see rate-parity-storage.ts).
 *
 * Clicking the alert opens ir-rate-parity-drawer. Its X asks whether to hide it until the page reloads or, through a
 * cookie, until the next Thursday run (see rate-parity-dismissal.ts).
 *
 * It can sit alone on a page or inside another component: it brings an ir-toast and an ir-interceptor only while nothing
 * else on the page provides them (see page-services.store.ts).
 *
 * @part banner - The alert's box. Set `border-radius: 0` on it for square corners. Not `base`, which its buttons already export.
 * @part icon - The wrapper around the warning icon.
 * @part message - The wrapper around the title and the buttons.
 * @part title - The alert's sentence, with the arrow at its end.
 * @part arrow - The arrow icon that ends the sentence. Set `font-size` on it to resize it; it follows the sentence's size otherwise.
 * @part actions - The wrapper around the X.
 * @part dismiss-icon - The X icon. Set `font-size` on it to resize it.
 */
@Component({
  tag: 'ir-rate-parity-banner',
  styleUrl: 'ir-rate-parity-banner.css',
  shadow: true,
})
export class IrRateParityBanner {
  @Element() el: HTMLIrRateParityBannerElement;

  /** Authentication token issued by the PMS backend. */
  @Prop() ticket: string;
  /** ID of the property (hotel) to check. */
  @Prop() propertyid: number;
  /** Two-letter language code used for translations and API locale. */
  @Prop() language: string = '';
  /** API base URL override. */
  @Prop() baseurl: string;
  /** How many days the property's rates stay in session storage once stored. The next Thursday run ends them sooner. */
  @Prop() cacheDays: number = 5;
  /** The alert's size: its text, padding, icons and buttons. */
  @Prop() size: NativeCallout['size'] = 's';

  /** The property's row in the latest rate parity run, when an OTA undercuts its direct rate; null otherwise. */
  @State() item: RateParityAlertItem | null = null;
  /** When that run checked the rates (`run_datetime_utc`); the drawer shows it with the next check. */
  @State() checkedAt: string | null = null;
  @State() isDrawerOpen = false;
  @State() isDismissOpen = false;
  /** Hidden "for now": until the page reloads. */
  @State() isHiddenForNow = false;

  /** Emitted with `true` when the alert appears and `false` when it goes away, so the host page can make room for it. */
  @Event() rateParityBannerVisibilityChange: EventEmitter<boolean>;

  private apiClient = new ApiClient();
  private systemService = new SystemService();
  /** Only passes `language` on, to switch the strings. The rates don't depend on the language, so it isn't connected to reload them. */
  private languageSync = new LanguageSync(SCREEN_TABLES.rateParityBanner, () => {});
  /** Drops a response that lands after a newer load started. */
  private loadSeq = 0;
  private wasVisible = false;
  /** Set once rendered: the interceptor must be on the page before the first request, and props set earlier are read then. */
  private isReady = false;

  connectedCallback() {
    connectStandIn(this.el);
  }

  componentWillLoad() {
    if (this.baseurl) {
      this.apiClient.setBaseUrl(this.baseurl);
    }
  }

  componentDidLoad() {
    this.isReady = true;
    this.load();
  }

  componentDidRender() {
    const isVisible = this.isVisible;
    if (isVisible !== this.wasVisible) {
      this.wasVisible = isVisible;
      this.rateParityBannerVisibilityChange.emit(isVisible);
    }
  }

  disconnectedCallback() {
    disconnectStandIn(this.el);
  }

  @Watch('ticket')
  ticketChanged(next: string, previous: string) {
    if (next !== previous) {
      this.load();
    }
  }

  @Watch('propertyid')
  propertyChanged(next: number, previous: number) {
    if (next !== previous) {
      this.item = null;
      this.isHiddenForNow = false;
      this.isDrawerOpen = false;
      this.isDismissOpen = false;
      this.load();
    }
  }

  @Watch('language')
  languageChanged(next: string, previous: string) {
    this.languageSync.propChanged(next, previous);
  }

  /** Finds the property in the latest rate parity run; the run only lists properties an OTA undercuts. Shows nothing until it lands, or if it fails. */
  private async load() {
    const seq = ++this.loadSeq;
    const { ticket, propertyid } = this;
    if (!this.isReady || !ticket || !propertyid || isRateParityAlertDismissed(propertyid)) {
      return;
    }
    const stored = readStoredRateParity(propertyid, this.cacheDays);
    if (stored && !stored.item) {
      this.item = null;
      return;
    }
    this.apiClient.setApiClient(ticket);
    try {
      const [, rates] = await Promise.all([
        // Every string has an English fallback, so the alert shows without them too.
        LocaleController.load({ language: this.language, tables: SCREEN_TABLES.rateParityBanner }).catch(error => console.error('Failed to load the rate parity strings', error)),
        stored ?? this.fetchRates(ticket, propertyid),
      ]);
      if (seq === this.loadSeq) {
        this.item = rates.item;
        this.checkedAt = rates.checkedAt;
      }
    } catch (error) {
      console.error('Failed to load the rate parity alert', error);
    }
  }

  /** The property's rates from the server, joining a request already on its way with the same ticket. */
  private fetchRates(ticket: string, propertyid: number): Promise<StoredRateParity> {
    const key = `${ticket}:${propertyid}`;
    if (!pendingRates.has(key)) {
      pendingRates.set(
        key,
        this.requestRates(propertyid).finally(() => pendingRates.delete(key)),
      );
    }
    return pendingRates.get(key);
  }

  /** Asks the server for the property's rates in the latest run, and keeps them for the next visits in this tab. */
  private async requestRates(propertyid: number): Promise<StoredRateParity> {
    const alert = await this.systemService.getExposedOtaRateParityAlert({ specific_property_id: propertyid });
    const rates = {
      item: alert?.items?.find(item => item.ac_id === propertyid) ?? null,
      checkedAt: alert?.run_datetime_utc ?? null,
      runDate: alert?.run_date ?? null,
    };
    storeRateParity(propertyid, rates);
    return rates;
  }

  /** Wraps the first `figure` in a translated sentence in a highlight; the sentence as is when the translation leaves it out. */
  private emphasize(sentence: string, figure: string) {
    const at = sentence.indexOf(figure);
    if (at === -1) {
      return sentence;
    }
    return [sentence.slice(0, at), <span class="dashboard-alert__figure">{figure}</span>, sentence.slice(at + figure.length)];
  }

  /** Whether the alert shows: the latest run lists the property and the hotel hasn't hidden it. */
  private get isVisible(): boolean {
    return !!this.item && !this.isHiddenForNow && !isRateParityAlertDismissed(this.propertyid);
  }

  /** Hides the alert on this page; `untilNextRun` also keeps it hidden on later visits until the next Thursday run. */
  private hide({ untilNextRun }: { untilNextRun: boolean }) {
    if (untilNextRun) {
      dismissRateParityAlertUntilNextRun(this.propertyid);
    }
    this.isHiddenForNow = true;
    this.isDismissOpen = false;
  }

  /**
   * A click anywhere on the alert does what its arrow does. Clicks on the arrow or the X are left to those buttons, so
   * the arrow doesn't act twice and hiding the alert doesn't also open it.
   */
  private handleBannerClick = (e: MouseEvent) => {
    if ((e.target as Element).closest('ir-custom-button')) {
      return;
    }
    this.isDrawerOpen = true;
  };

  private renderBanner() {
    const gap = formatPercent(this.item.pct_higher, { maximumFractionDigits: 1 });
    return (
      <wa-callout
        part="banner"
        exportparts="icon, message"
        class="dashboard-alert rate-parity-banner"
        variant="danger"
        appearance="filled-outlined"
        size={this.size}
        data-testid="rate-parity-banner"
        onClick={this.handleBannerClick}
      >
        <wa-icon class="rate-parity-banner__alarm" slot="icon" name="triangle-exclamation"></wa-icon>
        <div class="dashboard-alert__row">
          <div class="dashboard-alert__content">
            <span part="title" class="dashboard-alert__title">
              {this.emphasize(t('Lcz_YourDirectRateIsHigherThan', { fallback: 'Your direct rate is %1 higher than %2!', params: [gap, this.item.lowest_ota_name] }), gap)}
              {/* Keeps the arrow on the last word's line when the sentence wraps. */}
              {'\u00a0'}
              <ir-custom-button
                class="dashboard-alert__open rate-parity-banner__open"
                iconBtn
                variant="danger"
                appearance="plain"
                size={this.size}
                data-testid="rate-parity-banner-open"
                onClickHandler={() => (this.isDrawerOpen = true)}
              >
                <wa-icon part="arrow" class="dashboard-alert__arrow ir-flip-rtl" name="arrow-right" label={t('Lcz_ViewDetails', { fallback: 'View details' })}></wa-icon>
              </ir-custom-button>
            </span>
          </div>
          <div part="actions" class="dashboard-alert__actions">
            <ir-custom-button
              class="dashboard-alert__dismiss"
              iconBtn
              variant="neutral"
              appearance="plain"
              size={this.size}
              data-testid="rate-parity-banner-dismiss"
              onClickHandler={() => (this.isDismissOpen = true)}
            >
              <wa-icon part="dismiss-icon" name="xmark" label={t('Lcz_HideAlert', { fallback: 'Hide alert' })}></wa-icon>
            </ir-custom-button>
          </div>
        </div>
      </wa-callout>
    );
  }

  /** Asks whether to hide the alert until the page reloads or until the next Thursday run. */
  private renderDismissDialog() {
    const nextRun = moment(nextRateParityRun(new Date())).format('dddd, D MMMM');
    return (
      <ir-dialog
        label={t('Lcz_HideDirectRateAlert', { fallback: 'Hide direct rate alert?' })}
        open={this.isDismissOpen}
        data-testid="rate-parity-dismiss-dialog"
        onIrDialogHide={(e: CustomEvent) => {
          e.stopPropagation();
          this.isDismissOpen = false;
        }}
      >
        <p class="rate-parity-dismiss__text">
          {t('Lcz_HideDirectRateAlertNote', {
            fallback: 'Hide the alert until %1, when rates are checked again, or just until you reload the page.',
            params: [nextRun],
          })}
        </p>
        <div slot="footer" class="rate-parity-dismiss__actions">
          <ir-custom-button variant="neutral" appearance="filled" size="m" data-testid="rate-parity-hide-now" onClickHandler={() => this.hide({ untilNextRun: false })}>
            {t('Lcz_JustForNow', { fallback: 'Just for now' })}
          </ir-custom-button>
          <ir-custom-button variant="danger" appearance="accent" size="m" data-testid="rate-parity-hide-until-next-run" onClickHandler={() => this.hide({ untilNextRun: true })}>
            {t('Lcz_UntilNextCheck', { fallback: 'Until the next check' })}
          </ir-custom-button>
        </div>
      </ir-dialog>
    );
  }

  render() {
    return (
      <Host class={{ 'is-hidden': !this.isVisible }}>
        {/* No handled endpoints: this interceptor never shows the full-page spinner. */}
        {needsStandIn('interceptor', this.el) && <ir-interceptor key="interceptor" ref={markStandIn} handledEndpoints={[]}></ir-interceptor>}
        {needsStandIn('toast', this.el) && <ir-toast key="toast" ref={markStandIn}></ir-toast>}
        {this.isVisible && this.renderBanner()}
        {this.item && (
          <ir-rate-parity-drawer
            open={this.isDrawerOpen}
            item={this.item}
            checkedAt={this.checkedAt}
            onRateParityDrawerClosed={() => (this.isDrawerOpen = false)}
          ></ir-rate-parity-drawer>
        )}
        {this.item && this.renderDismissDialog()}
      </Host>
    );
  }
}
