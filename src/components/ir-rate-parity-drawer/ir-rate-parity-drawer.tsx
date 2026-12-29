import { Component, Element, Event, EventEmitter, Prop, VNode, h } from '@stencil/core';
import { ChannelLabel } from '@/components/ir-rate-parity-alert/ChannelLabel';
import { formatRateParityCheckDates, getGoogleHotelsUrl } from '@/components/ir-rate-parity-alert/utils';
import { OptimizerDescription } from '@/components/ir-smart-discount/OptimizerDescription';
import type { RateParityAlertItem, RateParityChannel } from '@/services/system/types';
import { t } from '@/services/locale/t';
import { formatDate } from '@/utils/date';
import { formatAmount, formatPercent } from '@/utils/number';

const DISCOUNTS_URL = 'https://x.igloorooms.com/manage/acpromodiscounts.aspx';
const IGLOOROOMS_LOGO_URL = 'https://x.igloorooms.com/app-assets/images/portrait/small/avatar-s-19.png';

/**
 * Google Hotels rate parity details for one property: the official website rate against the
 * lowest reseller rate, and the smart discount that closes the gap. The rates come in as `item`; only the smart discount
 * loads and saves by itself, with the ticket its host already set.
 */
@Component({
  tag: 'ir-rate-parity-drawer',
  styleUrl: 'ir-rate-parity-drawer.css',
  scoped: true,
})
export class IrRateParityDrawer {
  @Prop({ reflect: true }) open: boolean;
  /** The alert row to display. */
  @Prop() item: RateParityAlertItem | null;
  /** When the run that produced `item` checked the rates (the alert's `run_datetime_utc`, UTC). Omitted, no dates show. */
  @Prop() checkedAt?: string;

  @Element() el: HTMLElement;

  /** Emitted when the drawer is dismissed. */
  @Event() rateParityDrawerClosed: EventEmitter<{ source: Element }>;

  private handleDrawerHide = (event: CustomEvent<{ source: Element }>) => {
    event.stopImmediatePropagation();
    event.stopPropagation();
    this.rateParityDrawerClosed.emit({ source: event.detail?.source ?? this.el });
  };

  private formatPrice(value: number) {
    return formatAmount(this.item.currency_symbol, value, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  /** The same Google Hotels search as the property's row in the alert table. */
  private renderGoogleHotelsLink() {
    return (
      <ir-custom-button
        slot="header-actions"
        class="google-hotels-btn"
        size="s"
        variant="neutral"
        appearance="outlined"
        href={getGoogleHotelsUrl(this.item)}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="rate-parity-google-hotels"
      >
        <wa-icon slot="start" name="google" family="brands"></wa-icon>
        {t('Lcz_ViewOnGoogle', { fallback: 'View on Google' })}
        <wa-icon slot="end" name="arrow-up-right-from-square" label={t('Lcz_OpensInNewTab', { fallback: 'Opens in a new tab' })}></wa-icon>
      </ir-custom-button>
    );
  }

  /** A rate in the layout of ir-dashboard's summary cards: the figure beside an icon tile, the label under both. */
  private renderRateCard(label: string, price: string, icon: VNode, tone: 'danger' | 'success') {
    return (
      <wa-card class="rate-card">
        <span class="rate-card__value" data-testid="rate-parity-rate-value">
          {price}
        </span>
        <span class={`rate-card__icon rate-card__icon--${tone}`} aria-hidden="true">
          {icon}
        </span>
        <span class="rate-card__label" data-testid="rate-parity-rate-label">
          {label}
        </span>
      </wa-card>
    );
  }

  /** The direct rate first, then the resellers from the cheapest. */
  private renderChannels(channels: RateParityChannel[], maxPrice: number) {
    const { ac_id, checkin_date, checkout_date, direct_nightly, lowest_ota_nightly } = this.item;
    const sorted = [...channels].sort((a, b) => Number(b.is_official_site) - Number(a.is_official_site) || a.nightly_price - b.nightly_price);
    return (
      <section class="channels">
        <div class="channels__header">
          <div class="channels__title">
            <h3 class="rate-parity__heading">{t('Lcz_NightlyRateByChannel', { fallback: 'Nightly rate by channel' })}</h3>
            <span class="channels__stay" data-testid="rate-parity-stay">
              {formatDate(checkin_date, 'MMM DD')} <wa-icon class="ir-flip-rtl" name="arrow-right"></wa-icon> {formatDate(checkout_date, 'MMM DD')}
            </span>
          </div>
          {this.checkedAt && (
            <p class="channels__checked" data-testid="rate-parity-check-dates">
              {formatRateParityCheckDates(this.checkedAt)}
            </p>
          )}
        </div>
        <div class="channels__rows">
          {sorted.map((channel, index) => {
            const isLowest = !channel.is_official_site && channel.nightly_price < direct_nightly && channel.nightly_price <= lowest_ota_nightly;
            return (
              <div key={channel.channel_name} class="occ-row" data-testid="rate-parity-channel">
                <span class="occ-label" data-testid="rate-parity-channel-name">
                  <ChannelLabel logoId={`rate-parity-logo-${ac_id}-${index}`} name={channel.channel_name} icon={channel.channel_icon} />
                </span>
                <wa-progress-bar
                  class={`occ-bar ${channel.is_official_site ? 'occ-bar--official' : ''} ${isLowest ? 'occ-bar--lowest' : ''}`}
                  value={this.barValue(channel.nightly_price, maxPrice)}
                  label={channel.channel_name}
                ></wa-progress-bar>
                <span class={{ 'occ-value': true, 'occ-value--key': channel.is_official_site || isLowest }} data-testid="rate-parity-channel-price">
                  {this.formatPrice(channel.nightly_price)}
                </span>
              </div>
            );
          })}
        </div>
        <wa-callout size="s" variant="warning">
          <wa-icon slot="icon" name="triangle-exclamation"></wa-icon>
          {t('Lcz_RateParityGoogleHotelsNote', { fallback: 'Rates observed on Google Hotels. Booking and cancellation conditions may vary.' })}
        </wa-callout>
      </section>
    );
  }

  private renderContent() {
    const item = this.item;
    // Only channels that match or undercut the direct rate matter here.
    const channels = item.channels.filter(channel => channel.nightly_price <= item.direct_nightly);
    const maxPrice = Math.max(0, ...channels.map(channel => channel.nightly_price));
    const directRate = this.formatPrice(item.direct_nightly);
    const lowestRate = this.formatPrice(item.lowest_ota_nightly);
    return (
      <div class="rate-parity">
        <div class="rate-parity__summary">
          <h3 class="rate-parity__verdict" data-testid="rate-parity-gap">
            <span class="rate-parity__verdict-text">
              {t('Lcz_YourDirectRateIsHigher', { fallback: 'Your direct rate is %1 higher', params: [formatPercent(item.pct_higher, { maximumFractionDigits: 1 })] })}
            </span>
          </h3>
          {/* The CSS sizes both prices, and decides whether the cards fit side by side, from the longer price. */}
          <div class="rate-parity__rates" style={{ '--count-chars': String(Math.max(directRate.length, lowestRate.length)) }}>
            {this.renderRateCard(
              t('Lcz_YourOfficialWebsite', { fallback: 'Your official website' }),
              directRate,
              <img class="rate-card__logo" src={IGLOOROOMS_LOGO_URL} alt="" />,
              'danger',
            )}
            {this.renderRateCard(t('Lcz_LowestResellerRate', { fallback: 'Lowest reseller rate' }), lowestRate, <wa-icon name="tag"></wa-icon>, 'success')}
          </div>
        </div>
        <wa-divider></wa-divider>
        {this.renderChannels(channels, maxPrice)}
        <wa-divider></wa-divider>
        <section class="rate-parity__fix" data-testid="rate-parity-fix">
          <h3 class="rate-parity__heading">{t('Lcz_HowToFix', { fallback: 'How to fix' })}</h3>
          {/* <p>{t('Lcz_RateParityHowToFixNote', { fallback: 'Add a discount so that your direct rate matches or beats the lowest reseller rate.' })}</p> */}
          <ir-custom-button variant="brand" appearance="outlined" href={DISCOUNTS_URL} target="_blank" rel="noopener noreferrer" data-testid="rate-parity-fix-link">
            {t('Lcz_GoToDiscounts', { fallback: 'Apply your own Discounts' })}
            <wa-icon slot="end" name="arrow-up-right-from-square"></wa-icon>
          </ir-custom-button>
          <div class="or-divider">
            <span class="or-divider__line"></span>
            <span class="or-divider__text">{t('Lcz_Or', { fallback: 'Or' })}</span>
            <span class="or-divider__line"></span>
          </div>
          <OptimizerDescription />
          {/* Only while open: it loads the property's settings. No switch: the sentence above offers to turn it on, and saving does. */}
          {this.open && <ir-smart-discount hideSwitch class="rate-parity__smart-discount" propertyid={item.ac_id}></ir-smart-discount>}
        </section>
      </div>
    );
  }

  /** A value as a percentage of the highest one, rounded to 2 decimals. */
  private barValue(value: number, max: number) {
    if (!max) {
      return 0;
    }
    return Math.round((value / max) * 10000) / 100;
  }

  render() {
    return (
      <ir-drawer
        open={this.open}
        label={this.item?.property_name ?? ''}
        onDrawerHide={this.handleDrawerHide}
        style={{
          '--ir-drawer-width': '40rem',
          '--ir-drawer-background-color': 'var(--wa-color-surface-default)',
        }}
      >
        {this.item && this.renderGoogleHotelsLink()}
        {this.item && this.renderContent()}
      </ir-drawer>
    );
  }
}
