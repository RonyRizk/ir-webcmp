import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import type { FetchUnBookableRoomsResult } from '@/services/property/types';
import { IrUnbookableRoomsData } from '../ir-unbookable-rooms-data';

const roomType = (room_type_id: number, room_type_name: string): FetchUnBookableRoomsResult[number] => ({
  first_night_not_bookable: '2026-12-30',
  property_id: 42,
  room_type_id,
  room_type_name,
  total_room_types_nbr: 5,
  aname: 'H42',
  country: { cities: null, code: null, currency: null, flag: null, gmt_offset: 0, id: 1, market_places: null, name: 'Lebanon', phone_prefix: null },
});

async function render(props: { mode?: 'default' | 'mpo'; unbookableRooms: FetchUnBookableRoomsResult; progressFilters: { period_to_check: number; consecutive_period: number } }) {
  const page = await newSpecPage({
    components: [IrUnbookableRoomsData],
    template: () => (
      <ir-unbookable-rooms-data mode={props.mode ?? 'default'} unbookableRooms={props.unbookableRooms} progressFilters={props.progressFilters}></ir-unbookable-rooms-data>
    ),
  });
  return page.root.querySelector('.unbookable-rooms__summary')?.textContent ?? null;
}

describe('ir-unbookable-rooms-data summary sentence', () => {
  it('states how many room types cannot be booked for the applied consecutive nights and period', async () => {
    const summary = await render({
      unbookableRooms: [roomType(1, 'Double'), roomType(2, 'Suite')],
      progressFilters: { period_to_check: 2, consecutive_period: 14 },
    });

    expect(summary).toBe('2 room types are not bookable for 14 consecutive nights within the next 2 months.');
  });

  it('uses singular wording when the room type count, nights and months are each one', async () => {
    const summary = await render({
      unbookableRooms: [roomType(1, 'Double')],
      progressFilters: { period_to_check: 1, consecutive_period: 1 },
    });

    expect(summary).toBe('1 room type is not bookable for 1 consecutive night within the next month.');
  });

  it('is not shown for multiple properties, where the metric cards already summarize the results', async () => {
    const summary = await render({
      mode: 'mpo',
      unbookableRooms: [roomType(1, 'Double'), roomType(2, 'Suite')],
      progressFilters: { period_to_check: 2, consecutive_period: 14 },
    });

    expect(summary).toBeNull();
  });
});
