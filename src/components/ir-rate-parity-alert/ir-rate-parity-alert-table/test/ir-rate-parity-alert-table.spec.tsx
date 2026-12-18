import { newSpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';
import { IrRateParityAlertTable } from '../ir-rate-parity-alert-table';
import type { RateParityAlertItem } from '@/services/system/types';
import { aegeanHorizon, cedarCrest, theoSunsetBay } from '../../test/fixtures';

async function render(items: RateParityAlertItem[]) {
  const page = await newSpecPage({
    components: [IrRateParityAlertTable],
    template: () => <ir-rate-parity-alert-table items={items}></ir-rate-parity-alert-table>,
  });
  const rows = () => Array.from(page.root.querySelectorAll('[data-testid="rate-parity-row"]')) as HTMLElement[];
  return { page, rows };
}

describe('ir-rate-parity-alert-table', () => {
  it('shows one row per property in the order given, with stay, direct rate, lowest OTA and gap', async () => {
    const { rows } = await render([cedarCrest, theoSunsetBay, aegeanHorizon]);

    expect(rows().map(r => r.querySelector('[data-testid="rate-parity-property"]').textContent.trim())).toEqual([
      'Cedar Crest Hotel',
      'Theo Sunset Bay Hotel',
      'Aegean Horizon Resort',
    ]);

    const theo = rows()[1].textContent;
    expect(theo).toContain('A235');
    expect(theo).toContain('Cyprus');
    expect(theo).toContain('Dec 20 – Dec 23, 2026');
    expect(theo).toContain('3 nights');
    expect(theo).toContain('€ 90.00');
    expect(theo).toContain('Double or Twin Room Inland View');
    expect(theo).toContain('€ 88.00');
    expect(theo).toContain('Expedia.com');
    const gap = rows()[1].querySelector('[data-testid="rate-parity-gap"]');
    expect(gap.tagName).toBe('WA-BADGE');
    expect(gap.getAttribute('variant')).toBe('danger');
    expect(gap.textContent.trim()).toBe('+2.3%');
    expect(rows()[1].querySelector('[data-testid="rate-parity-gap-amount"]').textContent.trim()).toBe('€ 2.00');
  });

  it('shows the lowest OTA as its logo with the name in a tooltip, or just the name when it has no logo of its own', async () => {
    const withIcon = (channel_icon: string) => ({ ...cedarCrest, channels: cedarCrest.channels.map(channel => ({ ...channel, channel_icon })) });
    const { rows } = await render([theoSunsetBay, withIcon(''), withIcon('https://testing.example/png/other.png')]);
    const [theo, ...noLogo] = rows().map(r => r.querySelector('[data-testid="rate-parity-lowest-ota"]'));

    const logo = theo.querySelector('img');
    expect(logo.getAttribute('src')).toBe('https://testing.example/icons/expedia.png');
    expect(logo.getAttribute('alt')).toBe('Expedia.com');
    expect(theo.querySelector('wa-tooltip').getAttribute('for')).toBe(logo.id);
    expect(theo.textContent.trim()).toBe('Expedia.com');

    noLogo.forEach(cell => {
      expect(cell.querySelector('img')).toBeNull();
      expect(cell.querySelector('wa-tooltip')).toBeNull();
      expect(cell.textContent.trim()).toBe('Booking.com');
    });
  });

  it('does not link the lowest OTA to its offer, even when the API sends an offer URL', async () => {
    const withOffers = { ...cedarCrest, channels: cedarCrest.channels.map(channel => ({ ...channel, offer_url: 'https://testing.example/offers/booking' })) };
    const { rows } = await render([withOffers]);

    const lowestOta = rows()[0].querySelector('[data-testid="rate-parity-lowest-ota"]');
    expect(lowestOta.textContent.trim()).toBe('Booking.com');
    expect(lowestOta.querySelector('[href]')).toBeNull();
  });

  it('links every row to its own Google Hotels search in a new tab', async () => {
    const { rows } = await render([cedarCrest, theoSunsetBay]);
    const links = rows().map(r => r.querySelector('[data-testid="rate-parity-google-hotels"]'));

    expect(links.map(link => new URL(link.getAttribute('href')).searchParams.get('q'))).toEqual(['Cedar Crest Hotel, Lebanon', 'Theo Sunset Bay Hotel, Cyprus']);
    links.forEach((link, i) => {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.querySelector('wa-icon').getAttribute('label')).toBe('Search on Google Hotels');
      expect(rows()[i].querySelector(`wa-tooltip[for="${link.id}"]`).textContent.trim()).toBe('Search on Google Hotels');
    });
  });

  it('shows "View more" as an icon button named by its tooltip', async () => {
    const { rows } = await render([cedarCrest, theoSunsetBay]);

    const buttons = rows().map(r => r.querySelector('[data-testid="rate-parity-view-more"]'));
    expect(new Set(buttons.map(b => b.id)).size).toBe(2);
    buttons.forEach((button, i) => {
      expect(button.textContent.trim()).toBe('');
      expect(button.querySelector('wa-icon').getAttribute('label')).toBe('View more');
      expect(rows()[i].querySelector(`wa-tooltip[for="${button.id}"]`).textContent.trim()).toBe('View more');
    });
  });

  it.each([
    ['the property name', '[data-testid="rate-parity-property"]'],
    ['"View more"', '[data-testid="rate-parity-view-more"]'],
  ])('clicking %s emits openRateParityDetails with that row', async (_label, selector) => {
    const { page, rows } = await render([cedarCrest, theoSunsetBay, aegeanHorizon]);
    const opened = jest.fn();
    page.root.addEventListener('openRateParityDetails', (e: CustomEvent) => opened(e.detail));

    // Both are theme `ir-custom-button`s; `clickHandler` is their public click event.
    rows()[1]
      .querySelector(selector)
      .dispatchEvent(new (page.win as any).CustomEvent('clickHandler', { bubbles: true }));
    await page.waitForChanges();

    expect(opened).toHaveBeenCalledTimes(1);
    expect(opened.mock.calls[0][0].ac_id).toBe(235);
  });

  it('shows the number of listed properties next to the Property header', async () => {
    const { page } = await render([cedarCrest, theoSunsetBay, aegeanHorizon]);

    expect(page.root.querySelector('th').textContent.trim()).toBe('Property (3)');
  });

  it('shows an empty state instead of an empty table when no property matches', async () => {
    const { page, rows } = await render([]);

    expect(page.root.querySelector('ir-empty-state')).not.toBeNull();
    expect(page.root.querySelector('table')).toBeNull();
    expect(rows()).toHaveLength(0);
  });
});
