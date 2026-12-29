import { t } from '@/services/locale/t';

/** Formats an offset in hours for display: `2` is "GMT+2", `5.5` is "GMT+5:30", `0` is "GMT". */
export function formatGmtOffset(offset: number): string {
  if (offset === 0) return 'GMT';
  const totalMinutes = Math.round(Math.abs(offset) * 60);
  const minutes = totalMinutes % 60;
  return `GMT${offset < 0 ? '-' : '+'}${Math.floor(totalMinutes / 60)}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}`;
}

/** Select value for a city that follows its country, stored as a null offset. */
export const COUNTRY_DEFAULT_OFFSET = 'default';

/** Options for picking one of `offsets`. */
export const getOffsetOptions = (offsets: number[]): { value: string; label: string }[] => offsets.map(offset => ({ value: offset.toString(), label: formatGmtOffset(offset) }));

/** Offsets a city can pick, its country's first. */
export function getCityOffsetOptions(countryOffset: number | null | undefined, offsets: number[]): { value: string; label: string }[] {
  const countryDefault =
    typeof countryOffset === 'number'
      ? t('Lcz_CountryDefaultOffset', { fallback: '%1 (country default)', params: [formatGmtOffset(countryOffset)] })
      : t('Lcz_CountryDefault', { fallback: 'Country default' });
  return [{ value: COUNTRY_DEFAULT_OFFSET, label: countryDefault }, ...getOffsetOptions(offsets)];
}
