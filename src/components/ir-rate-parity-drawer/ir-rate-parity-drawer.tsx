import { Component, Element, Event, EventEmitter, Prop, h } from '@stencil/core';
import { ChannelLabel } from '@/components/ir-rate-parity-alert/ChannelLabel';
import type { RateParityAlertItem } from '@/services/system/types';
import { t } from '@/services/locale/t';
import { formatAmount, formatPercent } from '@/utils/number';

const DISCOUNTS_URL = 'https://x.igloorooms.com/manage/acpromodiscounts.aspx';

/**
 * Google Hotels rate parity details for one property: the official website rate against the
 * lowest reseller rate. Data-only (no fetching) so it can be reused outside the alert page.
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

  private renderContent() {
    const item = this.item;
    // Only channels that match or undercut the direct rate matter here.
    const channels = item.channels.filter(channel => channel.nightly_price <= item.direct_nightly);
    const maxPrice = Math.max(0, ...channels.map(channel => channel.nightly_price));
    return (
      <div class="rate-parity">
        <div class="rate-parity__rates">
          <wa-callout variant="danger" appearance="filled" size="m" data-testid="rate-parity-direct">
            <p>{t('Lcz_YourOfficialWebsite', { fallback: 'Your official website' })}</p>
            <strong>{this.formatPrice(item.direct_nightly)}</strong>
          </wa-callout>
          <wa-callout variant="success" appearance="filled" size="m" data-testid="rate-parity-lowest">
            <p>{t('Lcz_LowestResellerRate', { fallback: 'Lowest reseller rate' })}</p>
            <strong>{this.formatPrice(item.lowest_ota_nightly)}</strong>
          </wa-callout>
        </div>
        <div>
          <wa-badge variant="danger" appearance="filled" pill style={{ fontSize: 'var(--wa-font-size-m)' }} data-testid="rate-parity-gap">
            {t('Lcz_YourDirectRateIsHigher', { fallback: 'Your direct rate is %1 higher', params: [formatPercent(item.pct_higher, { maximumFractionDigits: 1 })] })}
          </wa-badge>
        </div>
        <wa-divider></wa-divider>
        <div class="rate-parity__channels">
          {channels.map((channel, index) => (
            <div key={channel.channel_name} class="occ-row" data-testid="rate-parity-channel">
              <span class="occ-label" data-testid="rate-parity-channel-name">
                <ChannelLabel logoId={`rate-parity-logo-${item.ac_id}-${index}`} name={channel.channel_name} icon={channel.channel_icon} offerUrl={channel.offer_url} />
              </span>
              <wa-progress-bar
                class={`occ-bar ${channel.is_official_site ? 'occ-bar--official' : ''}`}
                value={this.barValue(channel.nightly_price, maxPrice)}
                label={channel.channel_name}
              ></wa-progress-bar>
              <span class="occ-value" data-testid="rate-parity-channel-price">
                {this.formatPrice(channel.nightly_price)}
              </span>
            </div>
          ))}
        </div>
        <p class="rate-parity__note" data-testid="rate-parity-note">
          {t('Lcz_RateParityGoogleHotelsNote', { fallback: 'Rates observed on Google Hotels. Booking and cancellation conditions may vary.' })}
        </p>
        <wa-divider></wa-divider>
        <section class="rate-parity__fix" data-testid="rate-parity-fix">
          <h3 class="rate-parity__heading">{t('Lcz_HowToFix', { fallback: 'How to fix' })}</h3>
          <p>{t('Lcz_RateParityHowToFixNote', { fallback: 'Add a discount so that your direct rate matches or beats the lowest reseller rate.' })}</p>
          <ir-custom-button variant="brand" appearance="outlined" href={DISCOUNTS_URL} target="_blank" rel="noopener noreferrer" data-testid="rate-parity-fix-link">
            {t('Lcz_GoToDiscounts', { fallback: 'Go to Discounts' })}
            <wa-icon slot="end" name="arrow-up-right-from-square"></wa-icon>
          </ir-custom-button>
        </section>
      </div>
    );
  }

  /** Progress value: the price as a share of the highest channel price, rounded to 2 decimals. */
  private barValue(price: number, maxPrice: number) {
    if (!maxPrice) {
      return 0;
    }
    return Math.round((price / maxPrice) * 10000) / 100;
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
        {this.item && this.renderContent()}
      </ir-drawer>
    );
  }
}
