import { newSpecPage } from '@stencil/core/testing';
import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { IrRateParityDrawer } from '../ir-rate-parity-drawer';
import type { RateParityAlertItem } from '@/services/system/types';
import { theoSunsetBay } from '@/components/ir-rate-parity-alert/test/fixtures';

/** Spec-test double for `ir-drawer`: same public props and `drawerHide` event, without wa-drawer internals mock-doc can't run. */
@Component({ tag: 'ir-drawer', shadow: false })
class IrDrawerStub {
  @Prop() open: boolean;
  @Prop() label: string;
  @Event() drawerHide: EventEmitter<{ source: Element }>;

  render() {
    return <slot></slot>;
  }
}

async function render(props: { open?: boolean; item?: RateParityAlertItem }) {
  const page = await newSpecPage({
    components: [IrRateParityDrawer, IrDrawerStub],
    template: () => <ir-rate-parity-drawer open={props.open} item={props.item}></ir-rate-parity-drawer>,
  });
  const drawer = page.root.querySelector('ir-drawer') as HTMLElement & { open: boolean; label: string };
  const text = (testId: string) => drawer.querySelector(`[data-testid="${testId}"]`)?.textContent.trim();
  return { page, drawer, text };
}

describe('ir-rate-parity-drawer', () => {
  it('opens a drawer for the property comparing the official website rate with the lowest reseller rate', async () => {
    const { drawer, text } = await render({ open: true, item: theoSunsetBay });

    expect(drawer.open).toBe(true);
    expect(drawer.label).toBe('Theo Sunset Bay Hotel');

    const direct = drawer.querySelector('[data-testid="rate-parity-direct"]') as HTMLElement;
    expect(direct.tagName).toBe('WA-CALLOUT');
    expect(direct.getAttribute('variant')).toBe('danger');
    expect(text('rate-parity-direct')).toContain('Your official website');
    expect(text('rate-parity-direct')).toContain('€ 90');

    const lowest = drawer.querySelector('[data-testid="rate-parity-lowest"]') as HTMLElement;
    expect(lowest.tagName).toBe('WA-CALLOUT');
    expect(lowest.getAttribute('variant')).toBe('success');
    expect(text('rate-parity-lowest')).toContain('Lowest reseller rate');
    expect(text('rate-parity-lowest')).toContain('€ 88');

    const gap = drawer.querySelector('[data-testid="rate-parity-gap"]') as HTMLElement;
    expect(gap.tagName).toBe('WA-BADGE');
    expect(gap.getAttribute('variant')).toBe('danger');
    expect(text('rate-parity-gap')).toBe('Your direct rate is 2.3% higher');
  });

  it('lists every channel in API order as a progress bar sized against the highest price, highlighting the official website', async () => {
    const { drawer, text } = await render({ open: true, item: theoSunsetBay });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]')) as HTMLElement[];
    // wa-* elements are not registered in mock-doc, so their props land as attributes.
    const bars = rows.map(r => r.querySelector('wa-progress-bar') as HTMLElement);
    expect(rows.map(r => r.querySelector('[data-testid="rate-parity-channel-name"]').textContent.trim())).toEqual([
      'Your website',
      'Expedia.com',
      'Hotels.com',
      'Agoda',
      'Booking.com',
    ]);
    expect(rows.map(r => r.querySelector('[data-testid="rate-parity-channel-price"]').textContent.trim())).toEqual(['€ 90', '€ 88', '€ 88', '€ 88', '€ 90']);
    expect(bars.map(b => Number(b.getAttribute('value')))).toEqual([100, 97.78, 97.78, 97.78, 100]);
    expect(bars.map(b => b.classList.contains('occ-bar--official'))).toEqual([true, false, false, false, false]);
    expect(text('rate-parity-note')).toBe('Rates observed on Google Hotels. Booking and cancellation conditions may vary.');
  });

  it('shows each channel as an icon with its name in a tooltip, or just the name when there is no icon', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]'));
    expect(rows.map(r => r.querySelector('img')?.getAttribute('src') ?? null)).toEqual([
      null,
      'https://testing.example/icons/expedia.png',
      'https://testing.example/icons/hotels.png',
      'https://testing.example/icons/agoda.png',
      'https://testing.example/icons/booking.png',
    ]);

    const [website, ...otas] = rows;
    expect(website.querySelector('wa-tooltip')).toBeNull();
    expect(website.querySelector('[data-testid="rate-parity-channel-name"]').textContent.trim()).toBe('Your website');

    expect(otas.map(r => r.querySelector('wa-tooltip').textContent.trim())).toEqual(['Expedia.com', 'Hotels.com', 'Agoda', 'Booking.com']);
    const logoIds = otas.map(r => r.querySelector('img').id);
    expect(otas.map(r => r.querySelector('wa-tooltip').getAttribute('for'))).toEqual(logoIds);
    expect(new Set(logoIds).size).toBe(4);
  });

  it("hides channels that cost more than the hotel's direct rate, keeping those at the same price", async () => {
    const [website, expedia, hotels, agoda, booking] = theoSunsetBay.channels;
    const pricier = { ...theoSunsetBay, channels: [website, expedia, { ...hotels, nightly_price: 90.01 }, { ...agoda, nightly_price: 180 }, booking] };
    const { drawer } = await render({ open: true, item: pricier });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]'));
    expect(rows.map(r => r.querySelector('[data-testid="rate-parity-channel-name"]').textContent.trim())).toEqual(['Your website', 'Expedia.com', 'Booking.com']);
    // The bars are sized against what is shown, not against the hidden 180.
    expect(rows.map(r => Number(r.querySelector('wa-progress-bar').getAttribute('value')))).toEqual([100, 97.78, 100]);
  });

  it('links each channel that has an offer URL to its offer, and shows no offer button for the others', async () => {
    const offers: Record<string, string> = { 'Expedia.com': 'https://testing.example/offers/expedia', 'Agoda': 'https://testing.example/offers/agoda' };
    const withOffers = { ...theoSunsetBay, channels: theoSunsetBay.channels.map(channel => ({ ...channel, offer_url: offers[channel.channel_name] ?? null })) };
    const { drawer } = await render({ open: true, item: withOffers });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]'));
    expect(rows.map(r => r.querySelector('[data-testid="rate-parity-offer"]')?.getAttribute('href') ?? null)).toEqual([
      null,
      'https://testing.example/offers/expedia',
      null,
      'https://testing.example/offers/agoda',
      null,
    ]);
  });

  it('explains how to fix the gap, with a link that opens the Discounts page in a new tab', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const section = drawer.querySelector('[data-testid="rate-parity-fix"]');
    expect(section.querySelector('h3').textContent.trim()).toBe('How to fix');

    const link = section.querySelector('[data-testid="rate-parity-fix-link"]');
    expect(link.textContent.trim()).toBe('Go to Discounts');
    expect(link.getAttribute('href')).toBe('https://x.igloorooms.com/manage/acpromodiscounts.aspx');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('emits rateParityDrawerClosed when the drawer is dismissed', async () => {
    const { page, drawer } = await render({ open: true, item: theoSunsetBay });
    const closed = jest.fn();
    page.root.addEventListener('rateParityDrawerClosed', closed);

    drawer.dispatchEvent(new (page.win as any).CustomEvent('drawerHide', { detail: { source: drawer }, bubbles: true }));
    await page.waitForChanges();

    expect(closed).toHaveBeenCalledTimes(1);
  });
});
