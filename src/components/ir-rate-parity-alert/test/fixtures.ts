import type { RateParityAlert, RateParityAlertItem, RateParityChannel } from '@/services/system/types';

/** Placeholder icon URLs. "Your website" has none, which also covers the missing-icon case. */
const channelIcons: Record<string, string> = {
  'Agoda': 'https://testing.example/icons/agoda.png',
  'Booking.com': 'https://testing.example/icons/booking.png',
  'Expedia.com': 'https://testing.example/icons/expedia.png',
  'Hotels.com': 'https://testing.example/icons/hotels.png',
};

const channel = (channel_name: string, nightly_price: number, currency_iso: string, overrides: Partial<RateParityChannel> = {}): RateParityChannel => ({
  channel_name,
  nightly_price,
  channel_icon: channelIcons[channel_name] ?? '',
  is_official_site: false,
  currency_iso,
  lowest_room_name: null,
  offer_url: null,
  ...overrides,
});

const stay = { checkin_date: '2026-12-20', checkout_date: '2026-12-23', los_nights: 3 };

/** The four properties from the Trello #164 sample response (BLC order). */
export const mediterraneanCoral: RateParityAlertItem = {
  ac_id: 412,
  aname: 'A412',
  property_name: 'Mediterranean Coral Suites',
  country: 'Cyprus',
  currency_iso: 'EUR',
  currency_symbol: '€',
  ...stay,
  direct_nightly: 145,
  direct_room_name: 'Deluxe Suite Sea View',
  lowest_ota_nightly: 132,
  lowest_ota_name: 'Agoda',
  lowest_ota_room_name: 'Deluxe Suite, Sea View',
  pct_higher: 9.8,
  channels: [
    channel('Your website', 145, 'EUR', { is_official_site: true, lowest_room_name: 'Deluxe Suite Sea View' }),
    channel('Agoda', 132, 'EUR'),
    channel('Expedia.com', 135, 'EUR', { lowest_room_name: 'Deluxe Suite, Sea View' }),
    channel('Hotels.com', 135, 'EUR', { lowest_room_name: 'Deluxe Suite, Sea View' }),
    channel('Booking.com', 140, 'EUR', { lowest_room_name: 'Deluxe Suite - Sea View' }),
  ],
};

export const theoSunsetBay: RateParityAlertItem = {
  ac_id: 235,
  aname: 'A235',
  property_name: 'Theo Sunset Bay Hotel',
  country: 'Cyprus',
  currency_iso: 'EUR',
  currency_symbol: '€',
  ...stay,
  direct_nightly: 90,
  direct_room_name: 'Double or Twin Room Inland View',
  lowest_ota_nightly: 88,
  lowest_ota_name: 'Expedia.com',
  lowest_ota_room_name: 'Double or Twin Room',
  pct_higher: 2.3,
  channels: [
    channel('Your website', 90, 'EUR', { is_official_site: true, lowest_room_name: 'Double or Twin Room Inland View' }),
    channel('Expedia.com', 88, 'EUR', { lowest_room_name: 'Double or Twin Room' }),
    channel('Hotels.com', 88, 'EUR', { lowest_room_name: 'Double or Twin Room' }),
    channel('Agoda', 88, 'EUR'),
    channel('Booking.com', 90, 'EUR', { lowest_room_name: 'Double or Twin Room' }),
  ],
};

export const aegeanHorizon: RateParityAlertItem = {
  ac_id: 309,
  aname: 'A309',
  property_name: 'Aegean Horizon Resort',
  country: 'Greece',
  currency_iso: 'EUR',
  currency_symbol: '€',
  ...stay,
  direct_nightly: 168,
  direct_room_name: 'Classic Double Room',
  lowest_ota_nightly: 152,
  lowest_ota_name: 'Booking.com',
  lowest_ota_room_name: 'Classic Double Room - Garden View',
  pct_higher: 10.5,
  channels: [
    channel('Your website', 168, 'EUR', { is_official_site: true, lowest_room_name: 'Classic Double Room' }),
    channel('Booking.com', 152, 'EUR', { lowest_room_name: 'Classic Double Room - Garden View' }),
    channel('Expedia.com', 156, 'EUR', { lowest_room_name: 'Classic Room, 1 Queen Bed' }),
    channel('Agoda', 158, 'EUR'),
    channel('Hotels.com', 160, 'EUR', { lowest_room_name: 'Classic Room, 1 Queen Bed' }),
  ],
};

export const cedarCrest: RateParityAlertItem = {
  ac_id: 123,
  aname: 'A123',
  property_name: 'Cedar Crest Hotel',
  country: 'Lebanon',
  currency_iso: 'USD',
  currency_symbol: '$',
  ...stay,
  direct_nightly: 125,
  direct_room_name: 'Standard King Room',
  lowest_ota_nightly: 115,
  lowest_ota_name: 'Booking.com',
  lowest_ota_room_name: 'Standard King Room',
  pct_higher: 8.7,
  channels: [
    channel('Your website', 125, 'USD', { is_official_site: true, lowest_room_name: 'Standard King Room' }),
    channel('Booking.com', 115, 'USD', { lowest_room_name: 'Standard King Room' }),
    channel('Agoda', 118, 'USD'),
    channel('Expedia.com', 119, 'USD', { lowest_room_name: 'Standard Room, 1 King Bed' }),
    channel('Hotels.com', 119, 'USD', { lowest_room_name: 'Standard Room, 1 King Bed' }),
  ],
};

export const sampleAlert: RateParityAlert = {
  run_date: '2026-12-14',
  run_datetime_utc: '2026-12-14 08:26:29',
  run_date_display: '14-Dec-2026   08:26',
  ...stay,
  dates_display: '20-Dec-2026 > 23-Dec-2026  3 nights',
  total_undercut_properties: 4,
  items: [mediterraneanCoral, theoSunsetBay, aegeanHorizon, cedarCrest],
};
