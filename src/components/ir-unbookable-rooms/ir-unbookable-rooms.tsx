import { Component, Prop, State, Watch, h } from '@stencil/core';
import ApiClient from '@/models/ApiClient';
import { PropertyService } from '@/services/property.service';
import type { AllowedProperties, FetchUnBookableRoomsResult } from '@/services/property/types';
import { t } from '@/services/locale/t';
import { LocaleController } from '@/services/locale/locale.controller';
import { LanguageSync } from '@/services/locale/language-sync';
import { SCREEN_TABLES } from '@/services/locale/screen-tables';

type UnbookableRoomsMode = 'default' | 'mpo';
type UnbookableRoomsFilters = { period_to_check: number; consecutive_period: number; country: string };

@Component({
  tag: 'ir-unbookable-rooms',
  styleUrl: 'ir-unbookable-rooms.css',
  scoped: true,
})
export class IrUnbookableRooms {
  @Prop() language: string = '';
  @Prop() ticket: string = '';
  @Prop() propertyid: number;
  @Prop({ reflect: true }) mode: UnbookableRoomsMode = 'default';
  //number in months
  @Prop() period_to_check: number = 2;
  //number in days
  @Prop() consecutive_period: number = 14;

  @State() isLoading = false;
  @State() errorMessage: string = '';
  @State() unbookableRooms: FetchUnBookableRoomsResult = [];
  @State() allowedProperties: AllowedProperties = null;
  @State() filters: UnbookableRoomsFilters = { period_to_check: 2, consecutive_period: 14, country: 'all' };
  @State() progressFilters = { period_to_check: 2, consecutive_period: 14 };
  @State() isPageLoading = true;

  private apiClientService = new ApiClient();
  private propertyService = new PropertyService();

  /** Re-runs init when the language changes so server-localized data follows. */
  private languageSync = new LanguageSync(SCREEN_TABLES.unbookableRooms, () => this.initializeApp());

  componentWillLoad() {
    this.filters = {
      country: 'all',
      period_to_check: this.normalizePositiveNumber(this.period_to_check, 2),
      consecutive_period: this.normalizePositiveNumber(this.consecutive_period, 14),
    };
    this.progressFilters = { period_to_check: this.filters.period_to_check, consecutive_period: this.filters.consecutive_period };

    if (this.ticket) {
      this.apiClientService.setApiClient(this.ticket);
      this.initializeApp();
    }
  }

  componentDidLoad() {
    this.languageSync.connect();
  }

  disconnectedCallback() {
    this.languageSync.disconnect();
  }

  @Watch('language')
  languageChanged(next: string, previous: string) {
    this.languageSync.propChanged(next, previous);
  }

  @Watch('ticket')
  ticketChanged(newValue: string, oldValue: string) {
    if (newValue === oldValue) {
      return;
    }
    this.apiClientService.setApiClient(this.ticket);
    this.initializeApp();
  }

  @Watch('mode')
  modeChanged(newValue: UnbookableRoomsMode, oldValue: UnbookableRoomsMode) {
    if (newValue === oldValue) {
      return;
    }
    this.initializeApp();
  }

  @Watch('propertyid')
  propertyIdChanged(newValue: number, oldValue: number) {
    if (newValue === oldValue) {
      return;
    }
    if (this.resolveMode() === 'default') {
      this.initializeApp();
    }
  }

  @Watch('period_to_check')
  periodToCheckChanged(newValue: number) {
    this.filters = { ...this.filters, period_to_check: this.normalizePositiveNumber(newValue, this.filters.period_to_check) };
  }

  @Watch('consecutive_period')
  consecutivePeriodChanged(newValue: number) {
    this.filters = { ...this.filters, consecutive_period: this.normalizePositiveNumber(newValue, this.filters.consecutive_period) };
  }

  private normalizePositiveNumber(value: number, fallback: number) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.floor(parsed);
    }
    return fallback;
  }

  private resolveMode(): UnbookableRoomsMode {
    return this.mode === 'mpo' ? 'mpo' : 'default';
  }

  private async initializeApp() {
    if (!this.ticket) {
      return;
    }
    try {
      this.errorMessage = '';
      this.isLoading = true;
      this.unbookableRooms = [];
      const localeReady = LocaleController.load({ language: this.language, tables: SCREEN_TABLES.unbookableRooms });

      if (this.resolveMode() === 'mpo') {
        this.allowedProperties = await this.propertyService.getExposedAllowedProperties();
      } else {
        this.allowedProperties = null;
      }

      await Promise.all([localeReady, this.fetchUnbookableRooms()]);
    } catch (error) {
      console.error('Failed to load unbookable rooms', error);
      this.errorMessage = t('Lcz_UnableToLoadUnbookableRooms', { fallback: 'Unable to load unbookable rooms right now. Please try again.' });
    } finally {
      this.isLoading = false;
      if (this.isPageLoading) {
        this.isPageLoading = false;
      }
    }
  }

  private async fetchUnbookableRooms() {
    const propertyIds = this.getPropertyIds();
    if (!propertyIds.length) {
      this.unbookableRooms = [];
      this.errorMessage =
        this.resolveMode() === 'mpo'
          ? t('Lcz_NoPropertiesAvailableToCheck', { fallback: 'No properties available to check.' })
          : t('Lcz_PropertyIdRequiredToLoadUnbookableRooms', { fallback: 'Property ID is required to load unbookable rooms.' });
      return;
    }

    const results = await this.propertyService.fetchUnBookableRooms({
      property_ids: propertyIds,
      period_to_check: this.filters.period_to_check * 30,
      consecutive_period: this.filters.consecutive_period,
    });

    this.unbookableRooms = results ?? [];
  }

  private getPropertyIds(): number[] {
    if (this.resolveMode() === 'mpo') {
      return this.allowedProperties?.map(property => property.id) ?? [];
    }
    const propertyId = Number(this.propertyid);
    return Number.isFinite(propertyId) && propertyId > 0 ? [propertyId] : [];
  }

  private handleFiltersChange = (event: CustomEvent<Partial<UnbookableRoomsFilters>>) => {
    this.filters = { ...this.filters, ...event.detail };
  };

  private handleRefresh = async () => {
    this.isLoading = true;
    this.errorMessage = '';
    try {
      if (this.resolveMode() === 'mpo' && !this.allowedProperties) {
        this.allowedProperties = await this.propertyService.getExposedAllowedProperties();
      }
      await this.fetchUnbookableRooms();
      this.progressFilters = {
        period_to_check: this.filters.period_to_check,
        consecutive_period: this.filters.consecutive_period,
      };
    } catch (error) {
      console.error('Failed to refresh unbookable rooms', error);
      this.errorMessage = t('Lcz_UnableToRefreshUnbookableRooms', { fallback: 'Unable to refresh unbookable rooms right now.' });
    } finally {
      this.isLoading = false;
    }
  };
  private handleFiltersReset = () => {
    this.filters = {
      country: 'all',
      consecutive_period: 14,
      period_to_check: 2,
    };
    this.handleRefresh();
  };

  render() {
    if (this.isPageLoading) {
      return <ir-loading-screen></ir-loading-screen>;
    }
    const totalIssues = this.unbookableRooms?.length ?? 0;
    const propertiesWithIssues = new Set(this.unbookableRooms?.map(entry => entry.property_id)).size;
    return (
      <ir-page label={t('Lcz_AvailabilityAlert', { fallback: 'Availability Alert' })}>
        {this.mode === 'mpo' && (
          <section class="summary" aria-live="polite">
            <ir-metric-card icon={'bed'} value={totalIssues} label={t('Lcz_AffectedRoomTypes', { fallback: 'Affected room types' })}></ir-metric-card>
            <ir-metric-card icon={'hotel'} value={propertiesWithIssues} label={t('Lcz_PropertiesImpacted', { fallback: 'Properties impacted' })}></ir-metric-card>
          </section>
        )}
        <section class="unbookable-rooms__content">
          <ir-unbookable-rooms-filters
            mode={this.mode}
            filters={this.filters}
            unbookableRooms={this.unbookableRooms}
            isLoading={this.isLoading}
            onFiltersChange={this.handleFiltersChange}
            onFiltersReset={this.handleFiltersReset}
            onFiltersSave={this.handleRefresh}
          ></ir-unbookable-rooms-filters>
          <ir-unbookable-rooms-data
            mode={this.mode}
            isLoading={this.isLoading}
            errorMessage={this.errorMessage}
            unbookableRooms={this.unbookableRooms}
            allowedProperties={this.allowedProperties}
            filters={this.filters}
            progressFilters={this.progressFilters}
          ></ir-unbookable-rooms-data>
        </section>
      </ir-page>
    );
  }
}
