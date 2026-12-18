import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import type { RateParityAlertItem } from '@/services/system/types';
import { t } from '@/services/locale/t';
import { ChannelLabel } from '../ChannelLabel';
import { formatStay, getGoogleHotelsUrl } from '../utils';
import { formatAmount, formatCount, formatPercent } from '@/utils/number';

@Component({
  tag: 'ir-rate-parity-alert-table',
  styleUrl: 'ir-rate-parity-alert-table.css',
  scoped: true,
})
export class IrRateParityAlertTable {
  /** Rows to show, already filtered and sorted by the caller. */
  @Prop() items: RateParityAlertItem[] = [];

  /** Emitted when the user asks for a row's channel-level details. */
  @Event() openRateParityDetails: EventEmitter<RateParityAlertItem>;

  private renderRow(item: RateParityAlertItem) {
    const nightsLabel = item.los_nights === 1 ? t('Lcz_Night', { fallback: 'night' }) : t('Lcz_Nights', { fallback: 'nights' });
    const lowestOta = item.channels.find(channel => channel.channel_name === item.lowest_ota_name);
    const viewMoreId = `rate-parity-view-more-${item.ac_id}`;
    const viewMoreLabel = t('Lcz_ViewMore', { fallback: 'View more' });
    const googleHotelsId = `rate-parity-google-hotels-${item.ac_id}`;
    const googleHotelsLabel = t('Lcz_SearchOnGoogleHotels', { fallback: 'Search on Google Hotels' });
    const openDetails = () => this.openRateParityDetails.emit(item);
    return (
      <tr key={item.ac_id} data-testid="rate-parity-row" class={{ 'task-table-row ir-table-row': true }}>
        <td class="cell--left property-column">
          <div class="cell-stack">
            <ir-custom-button link data-testid="rate-parity-property" onClickHandler={openDetails}>
              <span class="property-name">{item.property_name}</span>
            </ir-custom-button>
            <p class="value--secondary">
              {item.aname} · {item.country}
            </p>
          </div>
        </td>
        <td class="cell--left">
          <div class="cell-stack">
            <p class="value--primary">{formatStay(item.checkin_date, item.checkout_date)}</p>
            <p class="value--secondary">
              {formatCount(item.los_nights)} {nightsLabel}
            </p>
          </div>
        </td>
        <td class="cell--align-end">
          <div class="cell-stack">
            <p class="value--primary">{formatAmount(item.currency_symbol, item.direct_nightly)}</p>
            {item.direct_room_name && <p class="value--secondary room-name">{item.direct_room_name}</p>}
          </div>
        </td>
        <td class="cell--align-end">
          <div class="cell-stack">
            <p class="value--primary">{formatAmount(item.currency_symbol, item.lowest_ota_nightly)}</p>
            <p class="value--secondary lowest-ota" data-testid="rate-parity-lowest-ota">
              <ChannelLabel logoId={`rate-parity-lowest-ota-${item.ac_id}`} name={item.lowest_ota_name} icon={lowestOta?.channel_icon} />
            </p>
          </div>
        </td>
        <td class="cell--align-end">
          <div class="cell-stack">
            <p>
              <wa-badge variant="danger" appearance="filled" pill data-testid="rate-parity-gap">
                {formatPercent(item.pct_higher, { maximumFractionDigits: 1, signDisplay: 'always' })}
              </wa-badge>
            </p>
            <p class="value--secondary" data-testid="rate-parity-gap-amount">
              {formatAmount(item.currency_symbol, item.direct_nightly - item.lowest_ota_nightly)}
            </p>
          </div>
        </td>
        <td class="cell--align-end">
          <wa-tooltip for={googleHotelsId}>{googleHotelsLabel}</wa-tooltip>
          <ir-custom-button
            id={googleHotelsId}
            class="row-action-btn"
            variant="neutral"
            appearance="plain"
            href={getGoogleHotelsUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="rate-parity-google-hotels"
          >
            <wa-icon name="google" family="brands" label={googleHotelsLabel}></wa-icon>
          </ir-custom-button>
          <wa-tooltip for={viewMoreId}>{viewMoreLabel}</wa-tooltip>
          <ir-custom-button id={viewMoreId} class="row-action-btn" variant="neutral" appearance="plain" data-testid="rate-parity-view-more" onClickHandler={openDetails}>
            <wa-icon class="ir-flip-rtl" name="chevron-right" label={viewMoreLabel}></wa-icon>
          </ir-custom-button>
        </td>
      </tr>
    );
  }

  render() {
    const records = this.items ?? [];

    if (records.length === 0) {
      return (
        <wa-card class="channel-table__card">
          <div class="channel-table__empty-wrapper">
            <ir-empty-state message={t('Lcz_NoDataFound', { fallback: 'No data found' })}></ir-empty-state>
          </div>
        </wa-card>
      );
    }

    return (
      <wa-card class="channel-table__card">
        <div class="channel-table__scroll">
          <table class="table data-table">
            <thead class="table-header">
              <tr>
                <th class="cell--left property-column">
                  {t('Lcz_Property', { fallback: 'Property' })} ({formatCount(records.length)})
                </th>
                <th class="cell--left">{t('Lcz_Dates', { fallback: 'Dates' })}</th>
                <th class="cell--align-end">{t('Lcz_DirectRate', { fallback: 'Direct rate' })}</th>
                <th class="cell--align-end">{t('Lcz_LowestOta', { fallback: 'Lowest OTA' })}</th>
                <th class="cell--align-end">{t('Lcz_Difference', { fallback: 'Difference' })}</th>
                <th class="cell--align-end">
                  <span class="sr-only">{t('Lcz_Actions', { fallback: 'Actions' })}</span>
                </th>
              </tr>
            </thead>
            <tbody>{records.map(item => this.renderRow(item))}</tbody>
          </table>
        </div>
      </wa-card>
    );
  }
}
