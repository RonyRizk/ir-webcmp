import { Component, Host, Prop, State, Watch, h } from '@stencil/core';
import moment from 'moment';
import ApiClient from '@/models/ApiClient';
import { SystemService } from '@/services/system';
import type { RateParityAlert, RateParityAlertItem } from '@/services/system/types';
import { LocaleController } from '@/services/locale/locale.controller';
import { SCREEN_TABLES } from '@/services/locale/screen-tables';
import { t } from '@/services/locale/t';
import { DEFAULT_RATE_PARITY_FILTERS, filterRateParityItems, formatRateParityCheckDates, getRateParityCountries, type RateParityFilters } from './utils';

const SUPER_ADMIN_USER_TYPE = '1';

/** Whether the signed-in user, which login leaves in local storage, is a Super Admin. Missing or unreadable means no. */
function isStoredUserSuperAdmin(): boolean {
  try {
    return JSON.parse(localStorage.getItem('UserInfo_b'))?.USER_TYPE_CODE?.toString() === SUPER_ADMIN_USER_TYPE;
  } catch {
    return false;
  }
}

type RateParityTab = 'table' | 'chart';

/** Google Hotels rate parity alert: properties whose direct rate is undercut by an OTA. Superadmin / MPO only. */
@Component({
  tag: 'ir-rate-parity-alert',
  styleUrl: 'ir-rate-parity-alert.css',
  scoped: true,
})
export class IrRateParityAlert {
  @Prop() language: string = '';
  @Prop() ticket: string = '';
  @Prop() baseUrl: string;

  @State() isPageLoading = true;
  @State() errorMessage = '';
  @State() alert: RateParityAlert | null = null;
  @State() filters: RateParityFilters = DEFAULT_RATE_PARITY_FILTERS;
  @State() activeTab: RateParityTab = 'table';
  @State() selectedItem: RateParityAlertItem | null = null;
  /** Only a Super Admin gets the chart tab. */
  @State() isSuperAdmin = false;

  private apiClient = new ApiClient();
  private systemService = new SystemService();

  componentWillLoad() {
    if (this.baseUrl) {
      this.apiClient.setBaseUrl(this.baseUrl);
    }
    if (this.ticket) {
      this.apiClient.setApiClient(this.ticket);
      // Not returned: Stencil would hold the first render (and the loading screen) until the request settles.
      this.initializeApp();
    }
  }

  @Watch('ticket')
  ticketChanged(newValue: string, oldValue: string) {
    if (!newValue || newValue === oldValue) {
      return;
    }
    this.apiClient.setApiClient(newValue);
    this.initializeApp();
  }

  private async initializeApp() {
    this.isPageLoading = true;
    this.errorMessage = '';
    this.isSuperAdmin = isStoredUserSuperAdmin();
    try {
      const [alert] = await Promise.all([
        this.systemService.getExposedOtaRateParityAlert({ run_date: moment().format('YYYY-MM-DD') }),
        LocaleController.load({ language: this.language, tables: SCREEN_TABLES.rateParityAlert }),
      ]);
      this.alert = alert;
    } catch (error) {
      console.error('Failed to load rate parity alert', error);
      this.errorMessage = t('Lcz_UnableToLoadRateParityAlert', { fallback: 'Unable to load the rate parity alert right now. Please try again.' });
    } finally {
      this.isPageLoading = false;
    }
  }

  private handleApplyFilters = (e: CustomEvent<RateParityFilters>) => {
    e.stopImmediatePropagation();
    e.stopPropagation();
    this.filters = e.detail;
  };

  private handleTabShow = (e: CustomEvent<{ name: string }>) => {
    this.activeTab = e.detail.name as RateParityTab;
  };

  private handleOpenDetails = (e: CustomEvent<RateParityAlertItem>) => {
    e.stopPropagation();
    this.selectedItem = e.detail;
  };

  render() {
    if (this.isPageLoading) {
      return <ir-loading-screen></ir-loading-screen>;
    }
    const items = this.alert?.items ?? [];
    const visibleItems = filterRateParityItems(items, this.filters);
    const filterableTable = (
      <div class="rate-parity-content">
        <ir-rate-parity-alert-filters
          filters={this.filters}
          countries={getRateParityCountries(items)}
          properties={items}
          onApplyFilters={this.handleApplyFilters}
        ></ir-rate-parity-alert-filters>
        <ir-rate-parity-alert-table items={visibleItems} onOpenRateParityDetails={this.handleOpenDetails}></ir-rate-parity-alert-table>
      </div>
    );
    return (
      <Host>
        <ir-page
          label={t('Lcz_RateParityAlert', { fallback: 'Rate Parity Alert' })}
          description={this.alert?.run_datetime_utc ? formatRateParityCheckDates(this.alert.run_datetime_utc) : undefined}
        >
          {this.errorMessage && (
            <wa-callout size="s" appearance="filled-outlined" variant="danger">
              {this.errorMessage}
            </wa-callout>
          )}
          {this.isSuperAdmin ? (
            <wa-tab-group active={this.activeTab} activation="manual" onwa-tab-show={this.handleTabShow}>
              <wa-tab panel="table">{t('Lcz_Table', { fallback: 'Table' })}</wa-tab>
              <wa-tab panel="chart">{t('Lcz_Chart', { fallback: 'Chart' })}</wa-tab>
              <wa-tab-panel name="table">{filterableTable}</wa-tab-panel>
              <wa-tab-panel name="chart">
                <ir-rate-parity-alert-chart items={items}></ir-rate-parity-alert-chart>
              </wa-tab-panel>
            </wa-tab-group>
          ) : (
            filterableTable
          )}
          <ir-rate-parity-drawer
            open={!!this.selectedItem}
            item={this.selectedItem}
            checkedAt={this.alert?.run_datetime_utc}
            onRateParityDrawerClosed={() => (this.selectedItem = null)}
          ></ir-rate-parity-drawer>
        </ir-page>
      </Host>
    );
  }
}
