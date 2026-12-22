import moment from 'moment';
import type { RateParityAlertItem } from '@/services/system/types';
import { t } from '@/services/locale/t';
import { formatDate, formatDateRange } from '@/utils/date';

/** `search` matches the property's name or code; `country` is a country name, or 'all'. */
export type RateParityFilters = { search: string; country: string };

export const DEFAULT_RATE_PARITY_FILTERS: RateParityFilters = { search: '', country: 'all' };

const THURSDAY = 4;

const byCountryThenGap = (a: RateParityAlertItem, b: RateParityAlertItem) => a.country.localeCompare(b.country, undefined, { sensitivity: 'base' }) || b.pct_higher - a.pct_higher;

/** Sorted by country A→Z, then by % higher (biggest gap first). */
export function filterRateParityItems(items: RateParityAlertItem[], filters: RateParityFilters): RateParityAlertItem[] {
  const search = filters.search.trim().toLowerCase();
  const matchesSearch = (item: RateParityAlertItem) => [item.property_name, item.aname].some(text => text.toLowerCase().includes(search));
  const matchesCountry = (item: RateParityAlertItem) => !filters.country || filters.country === 'all' || item.country === filters.country;
  return items.filter(item => matchesSearch(item) && matchesCountry(item)).sort(byCountryThenGap);
}

/** Stay dates with the year written once ("Dec 22 – Dec 24, 2026"), unless the stay crosses into a new year. */
export function formatStay(checkin: string, checkout: string): string {
  if (checkin.slice(0, 4) !== checkout.slice(0, 4)) {
    return formatDateRange(checkin, checkout, 'MMM DD, YYYY');
  }
  return `${formatDate(checkin, 'MMM DD')} – ${formatDate(checkout, 'MMM DD, YYYY')}`;
}

/** Unique countries present in the items, A→Z. */
export function getRateParityCountries(items: RateParityAlertItem[]): string[] {
  return [...new Set(items.map(item => item.country))].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
}

/** The English part of a name written in both Arabic and English, as many are. Arabic-only names are kept as they are. */
export function getEnglishName(name: string): string {
  const english = name
    .replace(/\p{Script=Arabic}+/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s_–-]+|[\s_–-]+$/g, '');
  return /[a-z]{3}/i.test(english) ? english : name;
}

/** Protocol Buffers encoding, limited to what Google's `ts` parameter needs. */
function varint(value: number): number[] {
  return value < 128 ? [value] : [(value % 128) + 128, ...varint(Math.floor(value / 128))];
}
const numberField = (id: number, value: number) => [...varint(id * 8), ...varint(value)];
const messageField = (id: number, body: number[]) => [...varint(id * 8 + 2), ...varint(body.length), ...body];
const dateFields = (date: string) =>
  date
    .split('-')
    .map(Number)
    .flatMap((part, index) => numberField(index + 1, part));

/** Google Hotels' undocumented `ts` parameter: the stay dates for 2 adults, with prices in the given currency. */
function encodeGoogleStay({ checkin_date, checkout_date, los_nights, currency_iso }: RateParityAlertItem): string {
  const adult = messageField(1, numberField(1, 3));
  const guests = [...adult, ...adult, ...numberField(2, 0)];
  const dates = [...messageField(1, dateFields(checkin_date)), ...messageField(2, dateFields(checkout_date)), ...numberField(3, los_nights)];
  const stay = messageField(2, [...messageField(2, dates), ...messageField(6, numberField(2, 0))]);
  const currency = messageField(
    1,
    messageField(
      7,
      Array.from(currency_iso, letter => letter.charCodeAt(0)),
    ),
  );
  const bytes = [...numberField(1, 1), ...messageField(2, guests), ...messageField(3, stay), ...messageField(5, currency)];
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * A Google Hotels search for the property with its stay dates, 2 adults and the currency of our prices selected.
 * It searches by name, so Google may list several hotels: the API doesn't return Google's own hotel id.
 */
export function getGoogleHotelsUrl(item: RateParityAlertItem): string {
  // Google Hotels rarely matches a name in both languages.
  const query = `${getEnglishName(item.property_name)}, ${item.country}`;
  return `https://www.google.com/travel/search?q=${encodeURIComponent(query)}&ts=${encodeGoogleStay(item)}`;
}

/** Start (local midnight) of the next Thursday after `from`, when rate parity is re-fetched. On a Thursday, the one a week later. */
export function nextRateParityRun(from: Date): Date {
  const daysAhead = (THURSDAY - from.getDay() + 7) % 7 || 7;
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + daysAhead);
}

/**
 * "Rates checked on Monday, 14 December. Next check on Thursday, 17 December." for a run's `run_datetime_utc`
 * ("2026-12-14 08:26:29", UTC), in the user's time zone; the next check counts from today.
 */
export function formatRateParityCheckDates(checkedAtUtc: string): string {
  const format = 'dddd, D MMMM';
  return t('Lcz_RateParityCheckDates', {
    fallback: 'Rates checked on %1. Next check on %2.',
    params: [moment.utc(checkedAtUtc, 'YYYY-MM-DD HH:mm:ss').local().format(format), moment(nextRateParityRun(new Date())).format(format)],
  });
}
