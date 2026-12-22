import { z } from 'zod';
import { DateSchema } from '../commonSchemas';

/**
 * Params for `Get_Exposed_Ota_Rate_Parity_Alert` (Superadmin / MPO only).
 * `run_date` and `checkin_date` default to `null`, letting the BLC pick the latest run and its check-in date.
 * `specific_property_id` limits the run to one property; it's left out of the request when not given.
 */
export const GetExposedOtaRateParityAlertParamsSchema = z.object({
  specific_property_id: z.number().int().positive().optional(),
  run_date: DateSchema.nullable().optional().default(null),
  checkin_date: DateSchema.nullable().optional().default(null),
  max_channels: z.number().int().positive().optional().default(5),
});

export type GetExposedOtaRateParityAlertParams = z.input<typeof GetExposedOtaRateParityAlertParamsSchema>;

export interface RateParityChannel {
  channel_name: string;
  nightly_price: number;
  channel_icon: string;
  is_official_site: boolean;
  currency_iso: string;
  /** Null when Google Hotels returned no room-level offer for this OTA (non-featured organic listing). */
  lowest_room_name: string | null;
  /** Null for the property's own website. */
  offer_url: string | null;
}

export interface RateParityAlertItem {
  ac_id: number;
  aname: string;
  property_name: string;
  country: string;
  currency_iso: string;
  currency_symbol: string;
  checkin_date: string;
  checkout_date: string;
  los_nights: number;
  direct_nightly: number;
  direct_room_name: string | null;
  lowest_ota_nightly: number;
  lowest_ota_name: string;
  lowest_ota_room_name: string | null;
  /** ((direct_nightly - lowest_ota_nightly) / lowest_ota_nightly) * 100, rounded to 1 decimal. */
  pct_higher: number;
  channels: RateParityChannel[];
}

/** Items are pre-sorted by the BLC (country ASC, then pct_higher DESC) and only include properties where direct > lowest OTA. */
export interface RateParityAlert {
  run_date: string;
  run_datetime_utc: string;
  run_date_display: string;
  checkin_date: string;
  checkout_date: string;
  los_nights: number;
  dates_display: string;
  total_undercut_properties: number;
  items: RateParityAlertItem[];
}
