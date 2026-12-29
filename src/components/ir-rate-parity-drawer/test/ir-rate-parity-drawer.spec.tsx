import { newSpecPage } from '@stencil/core/testing';
import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { IrRateParityDrawer } from '../ir-rate-parity-drawer';
import type { RateParityAlertItem } from '@/services/system/types';
import { sampleAlert, theoSunsetBay } from '@/components/ir-rate-parity-alert/test/fixtures';
import { freezeToday } from '@/components/ir-rate-parity-alert/test/fixed-clock';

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

async function render(props: { open?: boolean; item?: RateParityAlertItem; checkedAt?: string }) {
  const page = await newSpecPage({
    components: [IrRateParityDrawer, IrDrawerStub],
    template: () => <ir-rate-parity-drawer open={props.open} item={props.item} checkedAt={props.checkedAt}></ir-rate-parity-drawer>,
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

    const cards = Array.from(drawer.querySelectorAll('wa-card'));
    expect(cards.map(card => card.querySelector('[data-testid="rate-parity-rate-value"]').textContent.trim())).toEqual(['€ 90', '€ 88']);
    expect(cards.map(card => card.querySelector('[data-testid="rate-parity-rate-label"]').textContent.trim())).toEqual(['Your official website', 'Lowest reseller rate']);
    expect(cards[0].querySelector('img').getAttribute('src')).toBe('https://x.igloorooms.com/app-assets/images/portrait/small/avatar-s-19.png');
    expect(cards[1].querySelector('wa-icon').getAttribute('name')).toBe('tag');

    expect(text('rate-parity-gap')).toBe('Your direct rate is 2.3% higher');
  });

  it('leads with the problem, then the rates behind it, then the channels, then the fix', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const headings = Array.from(drawer.querySelectorAll('h3')).map(heading => heading.textContent.trim());
    expect(headings).toEqual(['Your direct rate is 2.3% higher', 'Nightly rate by channel', 'How to fix']);
    const firstSection = drawer.querySelector('h3').parentElement;
    expect(firstSection.textContent.trim()).toMatch(/^Your direct rate is 2\.3% higher€ 90.*€ 88/);
  });

  it('shows each channel once, as a progress bar sized against the highest price, highlighting the official website', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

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
    expect(drawer.querySelectorAll('wa-progress-bar')).toHaveLength(5);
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

  it('does not link any channel to its offer, even when the API sends an offer URL', async () => {
    const withOffers = { ...theoSunsetBay, channels: theoSunsetBay.channels.map(channel => ({ ...channel, offer_url: 'https://testing.example/offers/1' })) };
    const { drawer } = await render({ open: true, item: withOffers });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]'));
    expect(rows).toHaveLength(5);
    rows.forEach(row => expect(row.querySelector('[href]')).toBeNull());
  });

  it('warns that the rates come from Google Hotels and their conditions may vary', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const warning = drawer.querySelector('wa-callout[variant="warning"]');
    expect(warning.textContent.trim()).toBe('Rates observed on Google Hotels. Booking and cancellation conditions may vary.');
  });

  it('lists the direct rate first, then the resellers from the cheapest, each with only its price', async () => {
    const [website, expedia, hotels, agoda, booking] = theoSunsetBay.channels;
    const spread = {
      ...theoSunsetBay,
      direct_nightly: 100,
      lowest_ota_nightly: 80,
      channels: [
        { ...expedia, nightly_price: 95 },
        { ...website, nightly_price: 100 },
        { ...hotels, nightly_price: 120 },
        { ...agoda, nightly_price: 80 },
        { ...booking, nightly_price: 100 },
      ],
    };
    const { drawer } = await render({ open: true, item: spread });

    const rows = Array.from(drawer.querySelectorAll('[data-testid="rate-parity-channel"]'));
    const cell = (testId: string) => rows.map(r => r.querySelector(`[data-testid="${testId}"]`)?.textContent.trim() ?? null);
    expect(cell('rate-parity-channel-name')).toEqual(['Your website', 'Agoda', 'Expedia.com', 'Booking.com']);
    expect(cell('rate-parity-channel-price')).toEqual(['€ 100', '€ 80', '€ 95', '€ 100']);
    expect(rows.map(r => r.textContent.trim())).toEqual(['Your website€ 100', 'Agoda€ 80', 'Expedia.com€ 95', 'Booking.com€ 100']);
    expect(rows.map(r => Number(r.querySelector('wa-progress-bar').getAttribute('value')))).toEqual([100, 80, 95, 100]);
  });

  it("opens the property's Google Hotels search in a new tab from the drawer header", async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const link = drawer.querySelector('[slot="header-actions"][data-testid="rate-parity-google-hotels"]');
    const url = new URL(link.getAttribute('href'));
    expect(url.origin + url.pathname).toBe('https://www.google.com/travel/search');
    expect(url.searchParams.get('q')).toBe('Theo Sunset Bay Hotel, Cyprus');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.textContent.trim()).toBe('View on Google');
    // Announces what the arrow shows: the link leaves the page.
    expect(link.querySelector('wa-icon[label]').getAttribute('label')).toBe('Opens in a new tab');
  });

  it('explains how to fix the gap, with a link that opens the Discounts page in a new tab', async () => {
    const { drawer } = await render({ open: true, item: theoSunsetBay });

    const section = drawer.querySelector('[data-testid="rate-parity-fix"]');
    expect(section.querySelector('h3').textContent.trim()).toBe('How to fix');

    const link = section.querySelector('[data-testid="rate-parity-fix-link"]');
    expect(link.textContent.trim()).toBe('Apply your own Discounts');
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

  it('shows, next to the channel rates heading, the stay dates the rates are for', async () => {
    const { drawer } = await render({ open: true, item: { ...theoSunsetBay, checkin_date: '2026-12-28', checkout_date: '2026-12-31' } });

    const stay = drawer.querySelector('[data-testid="rate-parity-stay"]');
    expect(stay.textContent.trim().split(/\s+/).join(' ')).toBe('Dec 28 Dec 31');
    expect(stay.querySelector('wa-icon').getAttribute('name')).toBe('arrow-right');
    expect(stay.previousElementSibling.textContent.trim()).toBe('Nightly rate by channel');
  });

  describe('check dates', () => {
    let restoreToday: () => void;
    // Tuesday 15 Dec 2026, the day after the sample run (Monday 14 Dec, 08:26 UTC).
    beforeEach(() => (restoreToday = freezeToday(new Date(2026, 11, 15, 10, 0))));
    afterEach(() => restoreToday());

    it('says, under the channel rates, when they were checked and when they are checked next', async () => {
      const { drawer, text } = await render({ open: true, item: theoSunsetBay, checkedAt: sampleAlert.run_datetime_utc });

      expect(text('rate-parity-check-dates')).toBe('Rates checked on Dec 14. Next check on Dec 17.');
      const heading = drawer.querySelector('[data-testid="rate-parity-check-dates"]').previousElementSibling;
      expect(heading.querySelector('h3').textContent.trim()).toBe('Nightly rate by channel');
    });

    it('leaves the dates out when it is not told when the rates were checked', async () => {
      const { text } = await render({ open: true, item: theoSunsetBay });

      expect(text('rate-parity-check-dates')).toBeUndefined();
    });
  });
});
