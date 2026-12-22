import { h } from '@stencil/core';
import { newSpecPage, type SpecPage } from '@stencil/core/testing';
import type { FetchUnBookableRoomsResult } from '@/services/property/types';

// Services reach axios (ESM), which this jest setup can't parse, so each one is replaced by a mock.
const mockApiClient = { setApiClient: jest.fn() };
const mockPropertyService = { fetchUnBookableRooms: jest.fn(), getExposedAllowedProperties: jest.fn() };
const mockLocaleController = { language: 'en', load: jest.fn(() => Promise.resolve()), subscribe: jest.fn(() => () => {}) };

jest.mock('../../../models/ApiClient', () => ({ __esModule: true, default: jest.fn(() => mockApiClient) }));
jest.mock('../../../services/property.service', () => ({ PropertyService: jest.fn(() => mockPropertyService) }));
jest.mock('../../../services/locale/locale.controller', () => ({ LocaleController: mockLocaleController }));

import { IrUnbookableRooms } from '../ir-unbookable-rooms';
import { IrUnbookableRoomsData } from '../ir-unbookable-rooms-data/ir-unbookable-rooms-data';

const roomType = (room_type_id: number): FetchUnBookableRoomsResult[number] => ({
  first_night_not_bookable: '2026-12-30',
  property_id: 42,
  room_type_id,
  room_type_name: `Room ${room_type_id}`,
  total_room_types_nbr: 5,
  aname: 'H42',
  country: { cities: null, code: null, currency: null, flag: null, gmt_offset: 0, id: 1, market_places: null, name: 'Lebanon', phone_prefix: null },
});

const summaryOf = (page: SpecPage) => page.root.querySelector('.unbookable-rooms__summary')?.textContent ?? null;

/** Fires an event the filter sidebar emits, the way the page receives it. */
async function emitFromFilters(page: SpecPage, name: 'filtersChange' | 'filtersSave', detail?: unknown) {
  page.root.querySelector('ir-unbookable-rooms-filters').dispatchEvent(new CustomEvent(name, { detail }));
  await new Promise(resolve => setTimeout(resolve));
  await page.waitForChanges();
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPropertyService.fetchUnBookableRooms.mockResolvedValue([roomType(1), roomType(2)]);
});

describe('ir-unbookable-rooms summary sentence', () => {
  it('describes the period and consecutive nights the page was configured with', async () => {
    const page = await newSpecPage({
      components: [IrUnbookableRooms, IrUnbookableRoomsData],
      template: () => <ir-unbookable-rooms ticket="t" propertyid={42} period_to_check={3} consecutive_period={7}></ir-unbookable-rooms>,
    });
    await page.waitForChanges();

    expect(summaryOf(page)).toBe('2 room types are not bookable for 7 consecutive nights within the next 3 months.');
  });

  it('keeps describing the shown results while filters are edited, and follows them once applied', async () => {
    const page = await newSpecPage({
      components: [IrUnbookableRooms, IrUnbookableRoomsData],
      template: () => <ir-unbookable-rooms ticket="t" propertyid={42}></ir-unbookable-rooms>,
    });
    await page.waitForChanges();

    await emitFromFilters(page, 'filtersChange', { period_to_check: 1, consecutive_period: 30 });
    expect(summaryOf(page)).toBe('2 room types are not bookable for 14 consecutive nights within the next 2 months.');

    mockPropertyService.fetchUnBookableRooms.mockResolvedValue([roomType(3)]);
    await emitFromFilters(page, 'filtersSave');
    expect(summaryOf(page)).toBe('1 room type is not bookable for 30 consecutive nights within the next month.');
  });
});
