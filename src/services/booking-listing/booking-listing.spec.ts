import type { AxiosRequestConfig } from 'axios';

// The real axios, with requests captured by an adapter instead of sent. Jest can't load axios's ESM entry, hence its CJS build.
jest.mock('axios', () => jest.requireActual('axios/dist/node/axios.cjs'));

const axios = require('axios') as typeof import('axios').default;
const { BookingListingService } = require('./index') as typeof import('./index');
type ExposedBookingsParams = import('./index').ExposedBookingsParams;

const SUPER_ADMIN = 1;
const PROPERTY_ADMIN = 2;

/** The body that reached the wire for each Get_Exposed_Bookings call. */
let sentBodies: Record<string, unknown>[] = [];

beforeEach(() => {
  sentBodies = [];
  axios.defaults.adapter = async (config: AxiosRequestConfig) => {
    sentBodies.push(JSON.parse(config.data as string));
    return {
      data: { My_Result: [], My_Params_Get_Exposed_Bookings: { total_count: 0, exported_data_url: null } },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    } as any;
  };
});

function selection(overrides: Partial<ExposedBookingsParams>): ExposedBookingsParams {
  return {
    language: 'en',
    channel: '',
    property_id: 42,
    property_ids: [42, 43, 44],
    balance_filter: '0',
    filter_type: 1,
    from: null,
    to: null,
    name: null,
    book_nbr: null,
    booking_status: '',
    affiliate_id: 0,
    is_mpo_managed: false,
    is_mpo_used: false,
    is_for_mobile: false,
    is_combined_view: false,
    start_row: 0,
    end_row: 20,
    total_count: 0,
    is_to_export: false,
    ...overrides,
  };
}

async function sentBodyFor(overrides: Partial<ExposedBookingsParams>) {
  await new BookingListingService().getExposedBookings(selection(overrides), { skipStore: true });
  return sentBodies[0];
}

describe('Get_Exposed_Bookings property scope', () => {
  it('scopes a privileged user outside the combined view to the property, not their allowed properties', async () => {
    const body = await sentBodyFor({ userTypeCode: SUPER_ADMIN, is_combined_view: false });

    expect(body.property_id).toBe(42);
    expect(body.property_ids).toBeNull();
  });

  it('spans the allowed properties for a privileged user in the combined view', async () => {
    const body = await sentBodyFor({ userTypeCode: SUPER_ADMIN, is_combined_view: true, property_id: null });

    expect(body).not.toHaveProperty('property_id');
    expect(body.property_ids).toEqual([42, 43, 44]);
  });

  it('refuses a combined-view request from a non-privileged user that has no property', async () => {
    await expect(sentBodyFor({ userTypeCode: PROPERTY_ADMIN, is_combined_view: true, property_id: null })).rejects.toThrow(/property_id/);
    expect(sentBodies).toHaveLength(0);
  });
});

export {};
