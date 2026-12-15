import { filterRateParityItems, formatStay, getGoogleHotelsUrl, getRateParityCountries } from '../utils';
import { aegeanHorizon, cedarCrest, mediterraneanCoral, theoSunsetBay } from './fixtures';

const ids = (items: { ac_id: number }[]) => items.map(i => i.ac_id);

describe('filterRateParityItems', () => {
  it('sorts by country A→Z, then by % higher, biggest gap first', () => {
    const shuffled = [cedarCrest, theoSunsetBay, aegeanHorizon, mediterraneanCoral];

    const result = filterRateParityItems(shuffled, { search: '', country: 'all' });

    // Cyprus (9.8%, 2.3%), Greece, Lebanon
    expect(ids(result)).toEqual([412, 235, 309, 123]);
  });

  it('search keeps properties whose name or code contains the text, ignoring case and surrounding spaces', () => {
    const items = [mediterraneanCoral, theoSunsetBay, aegeanHorizon, cedarCrest];

    expect(ids(filterRateParityItems(items, { search: ' sunset ', country: 'all' }))).toEqual([235]);
    expect(ids(filterRateParityItems(items, { search: 'a123', country: 'all' }))).toEqual([123]);
    expect(ids(filterRateParityItems(items, { search: 'hotel', country: 'all' }))).toEqual([235, 123]);
  });

  it('country filter keeps only that country, and combines with the search', () => {
    const items = [mediterraneanCoral, theoSunsetBay, aegeanHorizon, cedarCrest];

    expect(ids(filterRateParityItems(items, { search: '', country: 'Cyprus' }))).toEqual([412, 235]);
    expect(ids(filterRateParityItems(items, { search: 'Aegean', country: 'Cyprus' }))).toEqual([]);
  });
});

describe('getRateParityCountries', () => {
  it('lists each country once, A→Z', () => {
    expect(getRateParityCountries([cedarCrest, theoSunsetBay, aegeanHorizon, mediterraneanCoral])).toEqual(['Cyprus', 'Greece', 'Lebanon']);
  });
});

describe('formatStay', () => {
  it('writes the year once, or on both dates when the stay crosses into a new year', () => {
    expect(formatStay('2026-12-22', '2026-12-24')).toBe('Dec 22 – Dec 24, 2026');
    expect(formatStay('2026-12-30', '2027-01-01')).toBe('Dec 30, 2026 – Jan 01, 2027');
  });
});

describe('getGoogleHotelsUrl', () => {
  const stay = { checkin_date: '2027-01-14', checkout_date: '2027-01-16', los_nights: 2 };
  // Opened in Chrome: Google Hotels showed Jan 14 – Jan 16, 2 travellers, and prices in each currency.
  const IN_EUR = 'CAESCgoCCAMKAggDEAAaHBIaEhQKBwjrDxABGA4SBwjrDxABGBAYAjICEAAqBwoFOgNFVVI';
  const IN_USD = 'CAESCgoCCAMKAggDEAAaHBIaEhQKBwjrDxABGA4SBwjrDxABGBAYAjICEAAqBwoFOgNVU0Q';

  it('searches for the hotel and its country, with the stay dates, 2 adults and the currency of our prices selected', () => {
    const url = new URL(getGoogleHotelsUrl({ ...theoSunsetBay, ...stay }));

    expect(url.origin + url.pathname).toBe('https://www.google.com/travel/search');
    expect(url.searchParams.get('q')).toBe('Theo Sunset Bay Hotel, Cyprus');
    expect(url.searchParams.get('ts')).toBe(IN_EUR);

    const inDollars = new URL(getGoogleHotelsUrl({ ...theoSunsetBay, ...stay, currency_iso: 'USD' }));
    expect(inDollars.searchParams.get('ts')).toBe(IN_USD);
  });

  it.each([
    ['Ertiaad Hotel- فندق ارتياد', 'Ertiaad Hotel, Saudi Arabia'],
    ['فندق جلنار - Gulanar Hotel Unayzah', 'Gulanar Hotel Unayzah, Saudi Arabia'],
    ['واحة قباء للشقق المفروشة', 'واحة قباء للشقق المفروشة, Saudi Arabia'],
  ])('searches for "%s" by its English name when it has one', (property_name, query) => {
    const url = new URL(getGoogleHotelsUrl({ ...theoSunsetBay, property_name, country: 'Saudi Arabia' }));

    expect(url.searchParams.get('q')).toBe(query);
  });
});
