jest.mock('../../../../services/booking-service/booking.service', () => ({
  BookingService: jest.fn().mockImplementation(() => ({})),
}));

import { newSpecPage } from '@stencil/core/testing';
import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { IrBookingHeader } from '../ir-booking-header';
import { IrEventsLogDrawer } from '../events-log/ir-events-log-drawer/ir-events-log-drawer';
import { Booking } from '../../../../models/booking.dto';

/** Spec-test double for `ir-drawer`: same public props and `drawerHide` event, without wa-drawer / MutationObserver internals mock-doc can't run. Kept inside the spec so the Stencil build never sees a second `ir-drawer`. */
@Component({ tag: 'ir-drawer', shadow: false })
class IrDrawerStub {
  @Prop() open: boolean;
  @Prop() label: string;
  @Event() drawerHide: EventEmitter<{ source: Element }>;

  render() {
    return <slot></slot>;
  }
}

const events = [
  { id: 1, date: '2026-03-04', hour: 9, minute: 5, second: 7, type: 'New booking', user: 'alice' },
  { id: 2, date: '2026-03-05', hour: 14, minute: 30, second: 0, type: 'Confirmed', user: 'bob' },
];

const booking = {
  booking_nbr: '12345',
  is_direct: true,
  is_editable: false,
  allowed_actions: [],
  ota_manipulations: [],
  origin: { Label: 'Website', Icon: '' },
  status: { code: '001', description: 'Pending' },
  events,
} as unknown as Booking;

async function renderHeader() {
  const page = await newSpecPage({
    components: [IrBookingHeader, IrEventsLogDrawer, IrDrawerStub],
    template: () => <ir-booking-header booking={booking}></ir-booking-header>,
  });
  const logsButton = Array.from(page.root.querySelectorAll('ir-custom-button')).find(b => b.textContent.trim() === 'Logs');
  const drawer = () => page.root.querySelector('ir-events-log-drawer') as HTMLIrEventsLogDrawerElement;
  return { page, logsButton, drawer };
}

describe('ir-booking-header events log', () => {
  it('opens the events log drawer with the booking events when "Logs" is clicked', async () => {
    const { page, logsButton, drawer } = await renderHeader();

    expect(logsButton).toBeDefined();
    expect(drawer()?.open).toBeFalsy();

    logsButton.dispatchEvent(new (page.win as any).CustomEvent('clickHandler', { detail: {} }));
    await page.waitForChanges();

    expect(drawer().open).toBe(true);
    expect(drawer().events).toEqual(events);
    expect(page.root.querySelector('ir-dialog ir-events-log')).toBeNull();
  });

  it('closes the events log drawer when it reports it was dismissed', async () => {
    const { page, logsButton, drawer } = await renderHeader();
    logsButton.dispatchEvent(new (page.win as any).CustomEvent('clickHandler', { detail: {} }));
    await page.waitForChanges();

    drawer().dispatchEvent(new (page.win as any).CustomEvent('eventsLogDrawerClosed', { detail: { source: drawer() } }));
    await page.waitForChanges();

    expect(drawer().open).toBe(false);
  });
});

/** Spec-test double for `wa-dropdown-item`: exposes `value` as a property, as the real Web Awesome element does. */
@Component({ tag: 'wa-dropdown-item', shadow: false })
class WaDropdownItemStub {
  @Prop() value: string;
  @Prop() variant: string;

  render() {
    return <slot></slot>;
  }
}

const cityLedgerAgent = { id: 7, name: 'Acme Travel', reference: 'ACME', payment_mode: { code: '001', description: 'Net pay later (City ledger)' } };
const agentBooking = { ...booking, agent: { id: 7, name: 'Acme Travel' } } as unknown as Booking;

async function renderPrintHeader(agent: unknown) {
  const page = await newSpecPage({
    components: [IrBookingHeader, IrEventsLogDrawer, IrDrawerStub, WaDropdownItemStub],
    template: () => <ir-booking-header booking={agent ? agentBooking : booking} agent={agent as any} hasPrint={true}></ir-booking-header>,
  });
  const printRequests: unknown[] = [];
  page.root.addEventListener('openPrintScreen', (e: CustomEvent) => printRequests.push(e.detail));
  const printOption = (label: string) => Array.from(page.root.querySelectorAll('wa-dropdown-item')).find(i => i.textContent.trim() === label);
  const choose = async (label: string) => {
    const item = printOption(label);
    item.closest('wa-dropdown').dispatchEvent(new (page.win as any).CustomEvent('wa-select', { detail: { item } }));
    await page.waitForChanges();
  };
  return { page, printRequests, printOption, choose };
}

describe('ir-booking-header print for agent-paid bookings', () => {
  it('prints the booking with prices stripped when "Print without prices" is chosen', async () => {
    const { printRequests, choose } = await renderPrintHeader(cityLedgerAgent);

    await choose('Print without prices');

    expect(printRequests).toEqual([{ mode: 'printing', payload: { strip_prices: true } }]);
  });

  it('prints the full booking when "Print full booking" is chosen', async () => {
    const { printRequests, choose } = await renderPrintHeader(cityLedgerAgent);

    await choose('Print full booking');

    expect(printRequests).toEqual([{ mode: 'printing' }]);
  });
});

describe('ir-booking-header print for guest-paid bookings', () => {
  it.each([
    ['a booking without an agent', null],
    ['an agent booking paid by the guest', { ...cityLedgerAgent, payment_mode: { code: '002', description: 'From guest' } }],
  ])('keeps the single print button for %s', async (_, agent) => {
    const { page, printOption } = await renderPrintHeader(agent);

    expect(page.root.querySelector('ir-custom-button#print')).not.toBeNull();
    expect(printOption('Print without prices')).toBeUndefined();
  });
});
